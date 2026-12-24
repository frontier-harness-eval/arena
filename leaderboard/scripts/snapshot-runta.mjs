/* Saves a Runta public dashboard job as a file scripts/build-submissions.mjs can read in place of a Harbor Hub job
   page. A Runta public link only lasts as long as the submitter's runtime, so the job's config and trials are kept in
   the repository: each trial in the Harbor Hub page's shape, with its tokens from the trial's own result.json (the
   dashboard's trial list counts only uncached input), and the rollouts that Runta's retries replaced, so a reviewer
   can see what each retry discarded.

   node scripts/snapshot-runta.mjs https://<port>-<runtime>.runta.dev/jobs/<job id> data/submissions/<file>.json [--agent-usage | --lyra-usage <file>] */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { agentUsage, codeGraffUsage, flyworkUsage, liteTrials, lyraUsage, runtaTrials } from "./submission-utils.mjs";

const [link, out] = process.argv.slice(2);
const m = /^(https:\/\/[^/]+\.runta\.dev)\/jobs\/([0-9a-f-]{36})$/.exec(link || "");
const lyraIndex = process.argv.indexOf("--lyra-usage");
const useLyraReports = lyraIndex !== -1;
if (!m || !out || (useLyraReports && (!process.argv[lyraIndex + 1] || process.argv.includes("--agent-usage")))) {
  throw new Error("usage: snapshot-runta.mjs <link> <out.json> [--agent-usage | --lyra-usage <file>]");
}
const reports = useLyraReports ? JSON.parse(readFileSync(process.argv[lyraIndex + 1], "utf8")) : null;
const [, origin, id] = m;
async function get(p, text = false, optional = false) {
  for (let tries = 1; ; tries++) {
    const res = await fetch(`${origin}/api/jobs/${id}${p}`);
    if (res.ok) return text ? res.text() : res.json();
    if (optional && res.status === 404) return null;
    if (tries === 4) throw new Error(`${res.status} ${origin}/api/jobs/${id}${p}`);
    await new Promise((r) => setTimeout(r, 2000 * tries));
  }
}
const pool = async (items, n, f) => {
  const out = [];
  for (let i = 0; i < items.length; i += n) out.push(...(await Promise.all(items.slice(i, i + n).map(f))));
  return out;
};

const job = await get(""), config = await get("/config");
const digests = JSON.parse(readFileSync(new URL("./lite-digests.json", import.meta.url)));
const list = liteTrials(config, await runtaTrials(get), digests);
const result = (rid) => get(`/trials/${rid}/files/result.json`);
const reward = (r) => r.verifier_result?.rewards?.reward ?? null;
async function usage(r, id, t) {
  const a = r.agent_result || {};
  const counts = { input_tokens: a.n_input_tokens ?? null, cache_tokens: a.n_cache_tokens ?? null, output_tokens: a.n_output_tokens ?? null };
  if (useLyraReports) {
    if (r.id !== id || r.agent_info?.name !== "tianshu-lyra" || !r.trial_name || r.agent_info.model_info?.name !== t.model_name) {
      throw new Error(`${id}: unexpected Lyra trial`);
    }
    const usage = lyraUsage(reports?.[id], r.trial_name, t.model_name);
    if (Object.entries(counts).some(([key, value]) => value != null && value !== usage[key])) {
      throw new Error(`${id}: Lyra token totals differ from result.json`);
    }
    return usage;
  }
  if (!process.argv.includes("--agent-usage") || Object.values(counts).some((v) => v != null)) return counts;
  // A failed setup can leave no agent execution or trajectory.
  if (reward(r) == null && (r.exception_info?.exception_type === "HarnessInstallError" ||
      (r.exception_info && r.agent_execution === null && r.agent_result === null))) return counts;
  const files = `/trials/${id}/files/agent`;
  let trajectory;
  const flywork = t.agent_name?.startsWith("flywork-go-");
  try {
    // yoyo writes its usage summary only after the final agent event.
    const yoyoTimeout = t.agent_name === "yoyo" && r.exception_info?.exception_type === "AgentTimeoutError";
    trajectory = await get(files + "/trajectory.json", false, yoyoTimeout);
    if (yoyoTimeout && trajectory === null) return counts;
  } catch (error) {
    if (!flywork) throw error;
  }
  if (t.agent_name === "codegraff") return codeGraffUsage(trajectory, t.model_name, a.model_usage);
  // Flywork can report partial totals even when it marks usage as incomplete.
  const needEvents = flywork && (trajectory?.extra?.usage_complete === false || trajectory?.final_metrics?.total_prompt_tokens == null);
  const verified = needEvents ? flyworkUsage(await get(files + "/events.jsonl", true)) ?? counts : agentUsage(trajectory, t.model_name);
  const adapter = t.agent_name?.toLowerCase();
  const name = trajectory?.agent?.name?.toLowerCase().replaceAll(" ", "-");
  const version = trajectory?.agent?.version;
  const matches = adapter === name || (adapter === "hya-benchmark-rc1" && name === "hya") ||
    (name === "flywork-go" && adapter === name + "-" + version);
  if ((!r.agent_info?.version || r.agent_info.version === "unknown") && name && matches && version) {
    verified.agent_version = version;
  }
  return verified;
}
const trials = await pool(list, 8, async (t) => {
  const r = await result(t.id);
  if (reward(r) !== t.reward) throw new Error(`${t.name}: result.json reward ${reward(r)}, list ${t.reward}`);
  const replaced = await pool(t.retry_ids.filter((x) => x !== t.id), 4, async (rid) => {
    const o = await result(rid);
    return { id: rid, reward: reward(o), error_type: o.exception_info?.exception_type ?? null, started_at: o.started_at, finished_at: o.finished_at,
      ...await usage(o, rid, t) };
  });
  return { id: t.id, name: t.name, task_name: t.task_name, task_digest: t.task_digest, agent_name: r.agent_info?.name ?? t.agent_name,
    agent_version: r.agent_info?.version ?? null, model_provider: t.model_provider, model_name: t.model_name, reward: t.reward,
    error_type: t.error_type, started_at: t.started_at, finished_at: t.finished_at, ...await usage(r, t.id, t), replaced };
});
trials.sort((a, b) => a.task_name.localeCompare(b.task_name) || a.started_at.localeCompare(b.started_at));
mkdirSync(path.dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify({ source: link, saved_at: new Date().toISOString(),
  job: { id: job.id, name: job.name, started_at: job.started_at, finished_at: job.finished_at, config }, trials }, null, 1)}\n`);
console.log(`${out}: ${trials.length} trials, ${trials.reduce((n, t) => n + t.replaced.length, 0)} replaced rollouts`);
