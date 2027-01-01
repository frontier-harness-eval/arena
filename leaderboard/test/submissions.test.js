import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { agentUsage, attemptCount, auditedUsage, codeGraffUsage, firstGraded, flyworkUsage, jobConfig, liteTrials, lyraUsage, runtaTrials } from "../scripts/submission-utils.mjs";
import { boards, FAIL, INFRA, LITE, PASS, TIMEOUT, TRIAL_FIELDS } from "../src/lite.js";
import { pct, rankValue, usd } from "../src/format.js";
import { methodRows } from "../src/method.js";
import { reviewData, reviewHTML } from "../src/review.js";

const read = (name) => JSON.parse(readFileSync(new URL("../data/" + name, import.meta.url)));
const data = read("lite.json"), manifest = read("submissions.json");
const all = boards(data);

test("pass rate rows show adjusted passes and scored attempts for each board", () => {
  const chart = { metric: "pass_rate", format: pct };
  for (const [model, harness, passes, scored] of [
    ["kimi-k3", "codegraff", 22, 25], // One verifier pass scored zero.
    ["deepseek-v4.1-flash-1017", "hya", 91, 100],
    ["glm-5.3", "hya", 93, 99], // One trial had no grade.
    ["all", "hya", 450, 498],
  ]) {
    const h = all.find((b) => b.model === model).harnesses.find((r) => r.id === harness);
    const rate = pct(passes / scored);
    assert.deepEqual(rankValue(h, chart), {
      html: `${rate}<span class="trial-count">${passes}/${scored}</span>`,
      label: `${rate}, ${passes} of ${scored} scored trials passed`,
    });
  }
  const cost = { metric: "cost_per_pass", format: usd };
  assert.deepEqual(rankValue({ cost_per_pass: null }, cost), { html: "N/A", label: "N/A" });
});

test("agent usage includes cached input once and rejects incomplete or inconsistent logs", () => {
  const final_metrics = { total_prompt_tokens: 100, total_cached_tokens: 90, total_completion_tokens: 20 };
  const expected = { input_tokens: 100, cache_tokens: 90, output_tokens: 20 };
  const record = { agent: { model_name: "kimi-k3" }, final_metrics };
  assert.deepEqual(agentUsage(record, "kimi-k3"), expected);
  assert.throws(() => agentUsage(record, "glm-5.3"), /model mismatch/);
  assert.throws(() => agentUsage({ final_metrics: { ...final_metrics, total_cached_tokens: 101 } }), /token totals/);
  const turn = { turn_index: 1, usage: { input_tokens: 10, cache_read_tokens: 90, output_tokens: 20, total_tokens: 120 } };
  const log = (...entries) => entries.map((entry) => JSON.stringify(entry)).join("\n");
  const start = { type: "turn_started" }, done = { type: "turn_completed", turn }, end = { type: "run_completed" };
  assert.deepEqual(flyworkUsage(log(start, done, end)), expected);
  assert.equal(flyworkUsage(log(start, done)), null);
  assert.equal(flyworkUsage(log(start, done, end) + '\n{"type":'), null);
  assert.equal(flyworkUsage(log(start, done, start, end)), null);
  assert.throws(() => flyworkUsage(log(start, done, start, done, end)), /turn usage/);
  turn.usage.total_tokens = 30;
  assert.throws(() => flyworkUsage(log(start, done, end)), /turn usage/);
});

test("Hub inline and byte-length configuration records support both attempt fields", () => {
  for (const name of ["n_attempts", "n_samples"]) {
    const config = { datasets: [{ name: "lite" }], label: 'test "é" }', [name]: 4 };
    const text = JSON.stringify(config, null, 2) + "\n";
    const inline = JSON.stringify({ text, filename: "config.json" });
    const ref = `1:T${Buffer.byteLength(text).toString(16)},${text}2:[]`;
    for (const payload of [inline, ref]) {
      assert.deepEqual(jobConfig(payload), config);
      assert.equal(attemptCount(jobConfig(payload)), 4);
    }
  }
  assert.equal(jobConfig("no job here"), undefined);
});

test("retries keep the first graded rollout, including its time and usage", () => {
  const job = read("submissions/runta-25a8754f.json");
  const retried = job.trials.find((t) => t.replaced.length === 3);
  assert.equal(retried.reward, 1);
  const first = firstGraded(retried);
  assert.equal(first.id, "3b254a02-63c3-47a0-abba-949203f7ba75");
  assert.equal(first.reward, 0);
  assert.equal(first.input_tokens, 1424127);
  assert.equal(first.started_at, "2026-12-13T22:55:46.626397Z");
  assert.equal(first.task_name, retried.task_name);
  const ungraded = job.trials.find((t) => t.replaced[0]?.reward === null);
  assert.equal(firstGraded(ungraded), ungraded);
  const hya = read("submissions/runta-0f5ab96d.json");
  const passed = hya.trials.find((t) => t.reward === 0 && t.replaced[0]?.reward === 1);
  assert.equal(firstGraded(passed).reward, 1);
  assert.equal(firstGraded(passed).error_type, "AgentTimeoutError");
});

test("withdrawn PR #69 and issue #133 appear only in the unranked list", () => {
  const { unranked } = reviewData(all, manifest);
  for (const path of ["pull/69", "issues/133"]) {
    const source = "https://github.com/frontier-harness-eval/arena/" + path;
    const entry = unranked.find((r) => r.sources.includes(source));
    assert.equal(entry?.status, "Withdrawn");
    assert.ok(!data.harnesses.some((h) => h.submissions?.some((s) => s.pr === source)));
    if (path === "pull/69") assert.match(entry.reason, /1214/);
    else assert.match(entry.harness, /Lix CLI.*1214/);
  }
});

test("Runta pagination follows cursors and rejects repeated or missing trials", async () => {
  const first = { total: 2, total_pages: 2, next_cursor: "a+b", items: [{ id: "a" }] };
  const second = { total: 2, total_pages: 2, items: [{ id: "b" }] };
  const rows = await runtaTrials(async (path) => path.includes("cursor=a%2Bb") ? second : first);
  assert.deepEqual(rows.map((r) => r.id), ["a", "b"]);
  await assert.rejects(runtaTrials(async () => first), /repeated/);
  await assert.rejects(runtaTrials(async () => ({ ...first, total_pages: 1 })), /Received 1 of 2/);
});

test("the full Flywork job supplies exactly four matching attempts for each Lite task", () => {
  const digests = JSON.parse(readFileSync(new URL("../scripts/lite-digests.json", import.meta.url)));
  assert.deepEqual(Object.keys(digests).sort(), [...LITE.tasks].sort());
  const { job, trials } = read("submissions/runta-9a25b695.json");
  const select = (items) => liteTrials(job.config, items, digests);
  assert.equal(trials.length, 100);
  assert.deepEqual(select([...trials, { task_name: "other" }]), trials);
  assert.throws(() => select(trials.slice(1)), /attempt count/);
  assert.throws(() => select([{ ...trials[0], task_digest: "invalid" }, ...trials.slice(1)]), /digest mismatch/);
  assert.throws(() => select([...trials, trials[0]]), /repeated/);
  for (const t of read("submissions/runta-a7835901.json").trials) {
    assert.equal(t.task_digest, digests[t.task_name.split("/").pop()]);
  }
});

test("the two DeepSeek releases stay separate and use the reviewed jobs", () => {
  const latest = "deepseek-v4.1-flash-1214", prior = "deepseek-v4.1-flash-1017";
  const entries = (id) => all.find((b) => b.model === id).harnesses;
  const counts = (m, id) => {
    const h = entries(m).find((h) => h.id === id);
    return [h.successful, h.scored];
  };
  assert.deepEqual(counts(latest, "tunc-cli"), [98, 100]);
  assert.deepEqual(counts(latest, "pawch-agent"), [92, 100]);
  assert.equal(entries(latest).find((h) => h.id === "pawch-agent").priced, 99);
  assert.deepEqual(counts(latest, "angelx"), [91, 100]);
  assert.deepEqual(counts(prior, "angelx"), [92, 100]);
  assert.deepEqual(counts("all", "angelx"), [446, 499]);
  assert.deepEqual(counts(latest, "hya"), [89, 100]);
  assert.deepEqual(counts(prior, "hya"), [91, 100]);
  assert.deepEqual(counts("all", "hya"), [450, 498]);
  assert.deepEqual(counts(prior, "tunc-cli"), [98, 100]);
  assert.deepEqual(counts("all", "tunc-cli"), [469, 500]);
  assert.deepEqual(counts(prior, "dwoagent"), [92, 100]);
  assert.ok(!entries(latest).some((h) => h.id === "dwoagent"));
  assert.deepEqual(counts(prior, "flywork"), [92, 100]);
  assert.deepEqual(counts("all", "flywork"), [421, 500]);
  assert.deepEqual(counts(prior, "wrkl"), [94, 100]);
  assert.ok(!entries(latest).some((h) => h.id === "wrkl"));
  assert.deepEqual(counts(latest, "agh"), [95, 100]);
  assert.deepEqual(counts(prior, "agh"), [94, 100]);
  assert.deepEqual(counts("all", "agh"), [454, 500]);
  assert.deepEqual(counts(prior, "mindshub-anton"), [85, 98]);
  for (const m of ["all", prior]) {
    assert.ok(!entries(m).some((h) => h.id === "pawch-agent"));
    assert.match(JSON.stringify(methodRows(data, m)), /engineering_contract=1/);
  }
  assert.match(JSON.stringify(methodRows(data, latest)), /Harbor CLI/);
});

test("DwoAgent uses the new job, the provider alias and inclusive agent totals", () => {
  const h = data.harnesses.find((h) => h.id === "dwoagent");
  assert.equal(h.version, "1.0.17");
  assert.deepEqual(h.submissions.map((s) => s.pr.split("/").at(-1)), ["82"]);
  const snapshot = read("submissions/runta-98c197fd.json");
  assert.equal(snapshot.source, h.submissions[0].job);
  assert.equal(snapshot.trials.length, 100);
  assert.ok(snapshot.trials.every((t) => t.agent_version === h.version && t.model_name === "deepseek-v4.1-flash"));
  const sum = (key) => snapshot.trials.reduce((n, t) => n + t[key], 0);
  assert.deepEqual(["input_tokens", "cache_tokens", "output_tokens"].map(sum), [114676645, 109271040, 3005632]);
});

test("hya GLM retries replaced only ungraded installation failures and kept the timeout grades", () => {
  const { trials } = read("submissions/runta-a97dbb49.json");
  const replaced = trials.flatMap((t) => t.replaced);
  assert.equal(replaced.length, 22);
  for (const t of replaced) {
    assert.equal(t.error_type, "HarnessInstallError");
    assert.equal(t.reward, null);
    assert.deepEqual([t.input_tokens, t.cache_tokens, t.output_tokens], [null, null, null]);
  }
  assert.ok(trials.every((t) => firstGraded(t) === t && t.reward != null));
  const timeouts = trials.filter((t) => t.error_type === "AgentTimeoutError");
  assert.equal(timeouts.length, 10);
  assert.equal(timeouts.filter((t) => t.reward === 1).length, 3);
});

test("new Runta snapshots preserve the harness versions and omit partial usage", () => {
  const runs = manifest.harnesses.flatMap((h) => h.runs);
  for (const n of [104, 106, 107, 108, 110, 111]) {
    const run = runs.find((r) => r.pr.endsWith("/" + n));
    const { trials, source } = read(run.snapshot);
    assert.equal(source, run.job);
    assert.equal(trials.length, 100);
    assert.ok(trials.every((t) => t.agent_version === run.version));
    assert.equal(trials.filter((t) => t.input_tokens != null).length, n === 110 ? 65 : 100);
    for (const t of trials) {
      const usage = [t.input_tokens, t.cache_tokens, t.output_tokens];
      if (n === 110 && t.input_tokens === null) assert.deepEqual(usage, [null, null, null]);
      else assert.ok(usage.every(Number.isSafeInteger));
    }
  }
});

test("CodeGraff turn counts must match the single model in the trial result", () => {
  const agent = { name: "graff", model_name: "kimi-k3", version: "v1" };
  const turn = { source: "agent", model_name: agent.model_name, metrics: { prompt_tokens: 20, completion_tokens: 5 } };
  const cached = { ...turn, metrics: { ...turn.metrics, cached_tokens: 15 } };
  const usage = { "kimi-k3": { n_input_tokens: 40, n_cache_tokens: 15, n_output_tokens: 10 } };
  const check = (steps, totals = usage) => codeGraffUsage({ agent, steps }, agent.model_name, totals);
  assert.deepEqual(check([{ source: "user" }, turn, cached]), {
    input_tokens: 40, cache_tokens: 15, output_tokens: 10, agent_version: "v1",
  });
  assert.throws(() => check([turn]), /totals differ/);
  assert.throws(() => check([turn, cached], { ...usage, other: {} }), /model mismatch/);
  assert.throws(() => check([turn, { ...cached, model_name: "other" }]), /Invalid CodeGraff turn/);
  assert.throws(() => check([turn, { ...cached, metrics: {} }]), /Invalid CodeGraff turn/);
});

test("CodeGraff keeps one grade per task and prices the new 1214 job at the off-peak rate", () => {
  const rows = reviewData(all, manifest).groups.flatMap((g) => g.rows).filter((r) => r.h.id === "codegraff");
  assert.equal(rows.length, 2);
  assert.ok(!all.find((b) => b.all).harnesses.some((h) => h.id === "codegraff"));
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  for (const { run, score, raw, flags } of rows) {
    const { trials, source } = read(run.snapshot);
    assert.equal(source, run.job);
    assert.equal(run.attempts, 1);
    assert.equal(new Set(trials.map((t) => t.task_name)).size, 25);
    assert.ok(trials.every((t) => t.agent_version === run.version && firstGraded(t) === t));
    const replaced = trials.flatMap((t) => t.replaced);
    const kimi = run.model === "kimi-k3";
    assert.equal(replaced.length, kimi ? 2 : 7);
    assert.equal(trials.filter((t) => t.replaced.length).length, kimi ? 2 : 4);
    assert.ok(replaced.every((t) => t.reward === null));
    const chess = trials.find((t) => t.task_name.endsWith("/chess-best-move"));
    assert.equal(chess.reward, 1);
    assert.deepEqual(flags.map((f) => [f.trial, f.flag]), kimi ? [[chess.id, 2]] : []);
    assert.deepEqual([score.priced, score.scored, score.successful], [25, 25, kimi ? raw - 1 : raw]);
    const [input, cached, output] = kimi ? [3, 0.3, 15] : [0.15, 0.003, 0.6];
    const rows = data.trials.filter((t) => t[at.harness] === score.order && data.models[t[at.model]].id === run.model);
    for (const row of rows) {
      const t = trials.find((s) => s.task_name.split("/").at(-1) === data.tasks[row[at.task]]);
      const total = (t.input_tokens - t.cache_tokens) * input + t.cache_tokens * cached + t.output_tokens * output;
      assert.equal(row[at.cost_usd], Math.round(total / 100) / 10000);
    }
  }
});

test("CodeGraff replaces the entire DeepSeek job and keeps both old review links", () => {
  const runs = manifest.harnesses.find((h) => h.id === "codegraff").runs;
  const current = runs.find((r) => r.pr.endsWith("/119"));
  const { trials } = read(current.snapshot);
  assert.equal(trials.length, 25);
  assert.equal(trials.filter((t) => t.reward === 1).length, 24);
  const html = reviewHTML(all, manifest, "../");
  const ids = (rows) => rows.flatMap((t) => [t.id, ...t.replaced.map((v) => v.id)]);
  for (const n of [116, 117]) {
    const prior = runs.find((r) => r.pr.endsWith("/" + n));
    const oldIds = new Set(ids(read(prior.snapshot).trials));
    assert.ok(ids(trials).every((id) => !oldIds.has(id)));
    assert.ok(prior.excluded && prior.flags.length === 1);
    assert.ok(html.includes(`<tr id="run-${n}">`) && html.includes(`id="source-${n}"`));
    assert.equal(html.split(`id="run-${n}"`).length, 2);
  }
  assert.match(html, /class="run-details" id="run-119"/);
});

test("the superseded yoyo run keeps its original grades and both Stockfish penalties in the archive", () => {
  const run = manifest.harnesses.find((h) => h.id === "yoyo").runs.find((r) => r.pr.endsWith("/118"));
  const { trials, source } = read(run.snapshot);
  assert.equal(source, run.job);
  assert.equal(trials.length, 100);
  assert.ok(trials.every((t) => t.model_name === "deepseek/deepseek-v4.1-flash-1017" && t.replaced.length === 0));
  const timeouts = trials.filter((t) => t.error_type === "AgentTimeoutError");
  const errors = trials.filter((t) => t.error_type === "HarnessExecutionError");
  assert.deepEqual([timeouts.length, timeouts.filter((t) => t.reward).length], [11, 7]);
  assert.deepEqual([errors.length, errors.filter((t) => t.reward).length], [5, 1]);
  assert.ok(timeouts.every((t) => [t.input_tokens, t.cache_tokens, t.output_tokens].every((v) => v === null)));
  assert.deepEqual(run.flags.map((f) => f.trial).sort(),
    trials.filter((t) => t.task_name.endsWith("/chess-best-move") && t.reward === 1).map((t) => t.id).sort());
  const archive = reviewHTML(all, manifest, "../").split('id="source-118"')[1].split("</tr>")[0];
  assert.match(archive, /Superseded/);
  assert.match(archive, /82\/100/);
  for (const f of run.flags) assert.ok(archive.includes(f.trial) && archive.includes(f.reason));
});

test("the new yoyo run keeps all eight timeout grades and prices only complete usage", () => {
  const runs = reviewData(all, manifest).groups.flatMap((g) => g.rows).filter((r) => r.h.id === "yoyo");
  assert.equal(runs.length, 1);
  const [{ run, score, raw }] = runs;
  assert.ok(run.pr.endsWith("/134"));
  const { job, trials, source } = read(run.snapshot);
  assert.equal(source, run.job);
  assert.equal(job.config.n_samples, 4);
  assert.equal(trials.length, 100);
  assert.ok(trials.every((t) => t.model_name === "deepseek/deepseek-v4.1-flash-1017" && !t.replaced.length));
  assert.equal(trials.filter((t) => t.reward === 1).length, raw);
  const timeouts = trials.filter((t) => t.error_type === "AgentTimeoutError");
  assert.deepEqual([timeouts.length, timeouts.filter((t) => t.reward).length], [8, 3]);
  assert.ok(timeouts.every((t) => [t.input_tokens, t.cache_tokens, t.output_tokens].every((v) => v === null)));
  const priced = trials.filter((t) => t.input_tokens != null);
  assert.ok(priced.every((t) => t.agent_version.startsWith("yoyo v0.8.0 ")));
  assert.equal(new Set(priced.map((t) => t.task_name)).size, 24);
  const sum = (key) => priced.reduce((n, t) => n + t[key], 0);
  assert.deepEqual([sum("input_tokens"), sum("cache_tokens"), sum("output_tokens")], [52911422, 50124544, 1878811]);
  assert.deepEqual([raw, score.scored, score.priced], [89, 100, 92]);
  assert.deepEqual(all.filter((b) => b.harnesses.some((h) => h.id === "yoyo")).map((b) => b.model), ["deepseek-v4.1-flash-1017"]);
});

test("hya uses the fixed 1017 job and keeps the old review links", () => {
  const run = manifest.harnesses.find((h) => h.id === "hya").runs.find((r) => r.pr.endsWith("/120"));
  const { job, trials, source } = read(run.snapshot);
  assert.equal(source, run.job);
  assert.equal(job.config.agents[0].kwargs.reasoning_effort, "max");
  assert.equal(new Set(trials.map((t) => t.id)).size, 100);
  assert.ok(trials.every((t) => t.agent_version === "0.67.3-rc.2" && t.replaced.length === 0 &&
    t.model_name === "deepseek/deepseek-v4.1-flash-1017@preset/dpsk-pin"));
  assert.equal(trials.filter((t) => t.reward === 1).length, 91);
  const sum = (key) => trials.reduce((n, t) => n + t[key], 0);
  assert.deepEqual(["input_tokens", "cache_tokens", "output_tokens"].map(sum), [108676431, 104717696, 2591155]);
  const html = reviewHTML(all, manifest, "../");
  assert.match(html, /class="run-details" id="run-120"/);
  for (const n of [86, 103]) assert.ok(html.includes(`id="source-${n}"`));
  assert.match(html, /<tr id="run-86">/);
});

test("Lyra reports must identify the trial and model and include complete token counts", () => {
  const report = { trial: "trial-1", model: "deepseek-flash", models: ["deepseek-flash"], model_version: "DeepSeek-V4.1-Flash-1214",
    input_tokens: 120, cached_input_tokens: 90, output_tokens: 5, requests: 2, aborted_requests: 0 };
  const check = (changes) => lyraUsage({ ...report, ...changes }, report.trial, report.model);
  assert.deepEqual(check({}), { input_tokens: 120, cache_tokens: 90, output_tokens: 5, requests: 2, model_version: report.model_version });
  for (const change of [{ trial: "trial-2" }, { models: ["deepseek-flash", "other"] }, { model_version: null }]) {
    assert.throws(() => check(change), /mismatch/);
  }
  for (const change of [{ cached_input_tokens: 121 }, { requests: 0 }, { aborted_requests: 1 }, { output_tokens: null }]) {
    assert.throws(() => check(change), /token totals/);
  }
});

test("Tianshu-Lyra uses the full replacement job and keeps the earlier review separate", () => {
  const { groups, unranked } = reviewData(all, manifest);
  const { run, score, raw, flags } = groups.flatMap((g) => g.rows).find((r) => r.run.pr.endsWith("/112"));
  const { source, job, trials } = read(run.snapshot);
  assert.equal(source, run.job);
  assert.equal(job.id, "f4011727-59da-4d0f-b849-83ab3ca132ec");
  assert.equal(run.model, "deepseek-v4.1-flash-1214");
  assert.deepEqual(all.filter((b) => b.harnesses.some((h) => h.id === "tianshu-lyra")).map((b) => b.model), [run.model]);
  assert.equal(new Set(trials.map((t) => t.id)).size, 100);
  assert.ok(trials.every((t) => t.agent_name === "tianshu-lyra" && t.model_name === "deepseek-flash" &&
    t.model_version === "DeepSeek-V4.1-Flash-1214" && t.replaced.length === 0));
  assert.deepEqual(trials.filter((t) => t.error_type === "AgentTimeoutError").map((t) => t.reward), [1, 1]);
  assert.deepEqual([raw, score.successful, score.scored, score.priced], [99, 98, 100, 100]);
  assert.deepEqual(flags.map((f) => [f.trial, f.flag]), [["90a91709-10a9-4851-828f-5b96ec069f50", 1]]);
  const sum = (key) => trials.reduce((n, t) => n + t[key], 0);
  assert.deepEqual(["input_tokens", "cache_tokens", "output_tokens", "requests"].map(sum), [105326272, 102966388, 2932692, 2511]);
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  for (const row of data.trials.filter((r) => r[at.harness] === score.order)) {
    const task = data.tasks[row[at.task]];
    const t = trials.filter((s) => s.task_name.endsWith("/" + task))[row[at.attempt] - 1];
    const total = (t.input_tokens - t.cache_tokens) * 0.15 + t.cache_tokens * 0.003 + t.output_tokens * 0.6;
    assert.equal(row[at.cost_usd], Math.round(total / 100) / 10000);
    assert.equal(row[at.flag], t.id === flags[0].trial ? 1 : 0);
  }
  assert.ok(!unranked.some((r) => r.sources.includes(run.pr)));
  assert.notEqual(run.previous.job, source);
  assert.ok(!trials.some((t) => t.id === run.previous.flags[0].trial));
  const html = reviewHTML(all, manifest, "../");
  assert.match(html, /class="run-details" id="run-112"/);
  const previous = html.split('id="source-112"')[1].split("</details>")[0];
  assert.match(previous, /bf64a37b-6867-4385-b05c-680063fce232/);
  assert.match(previous, /4ebe5cb3-a417-4e64-913c-c125bc797d5b/);
  assert.match(previous, /Pass scored zero/);
});

test("the closed MindsHub Anton 1214 submission stays separate from the ranked 1017 run", () => {
  const archive = reviewHTML(all, manifest, "../").split('id="source-113"')[1].split("</tr>")[0];
  assert.ok(archive.includes("<td>Closed</td>"));
  assert.match(archive, /DeepSeek 1214/);
  assert.match(archive, /12 trials, including 11 passes/);
  const anton = data.harnesses.find((h) => h.id === "mindshub-anton");
  assert.ok(!anton.submissions.some((s) => s.pr.endsWith("/113")));
  assert.ok(anton.submissions.some((s) => s.model === "deepseek-v4.1-flash-1017" && s.pr.endsWith("/74")));
});

test("the closed Flywork run stays outside ranked scores and penalties", () => {
  const { groups, unranked } = reviewData(all, manifest);
  const closed = unranked.find((r) => r.sources.some((s) => s.endsWith("/121")));
  assert.deepEqual(closed.flags.map((f) => f.reward).sort(), [0, 0, 1]);
  const rows = groups.flatMap((g) => g.rows);
  assert.ok(!rows.some((r) => r.run.job === closed.job));
  const html = reviewHTML(all, manifest, "../");
  assert.ok(html.includes(rows.flatMap((r) => r.flags).length + " passes scored zero"));
  const archive = html.split('id="source-121"')[1].split("</tr>")[0];
  assert.ok(archive.includes("<td>Closed</td>") && !archive.includes(closed.job));
  for (const f of closed.flags) assert.ok(archive.includes(f.trial));
  assert.ok(archive.includes("Pass scored zero") && archive.includes("Already failed"));
});

test("AGH keeps grades for interrupted requests and prices only complete usage", () => {
  const runs = reviewData(all, manifest).groups.flatMap((g) => g.rows).filter((r) => r.h.id === "agh");
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  const missing = { 124: 1, 126: 2, 127: 3, 128: 1 };
  assert.equal(runs.length, 6);
  for (const { run, score, flags } of runs) {
    const n = Number(run.pr.split("/").at(-1));
    const omitted = missing[n] ?? 0;
    assert.equal(new Set(run.incompleteUsage).size, omitted);
    assert.equal(score.priced, 100 - omitted);
    assert.equal(flags.length, n === 124 ? 4 : n === 125 ? 1 : 0);
    assert.ok(flags.every((f) => f.flag === 2 && f.task === "chess-best-move" && /Stockfish/.test(f.reason)));
    const rows = data.trials.filter((t) => t[at.harness] === score.order && data.models[t[at.model]].id === run.model);
    const unpriced = rows.filter((t) => t[at.cost_usd] === null);
    assert.equal(unpriced.length, omitted);
    assert.ok(unpriced.every((t) => t[at.input_tokens] === null && t[at.cached_tokens] === null && t[at.run_seconds] > 0));
    if (n === 123) assert.deepEqual([run.price.input, run.price.cached_input, run.price.output], [0.3, 0.006, 1.2]);
  }
});

test("Flywork Muse keeps two first grades and scores the second model call as zero", () => {
  const { run, score, flags, raw } = reviewData(all, manifest).groups.flatMap((g) => g.rows).find((r) => r.run.pr.endsWith("/129"));
  const { trials, source } = read(run.snapshot);
  assert.equal(source, run.job);
  assert.ok(trials.every((t) => t.agent_version === run.version && t.model_name === "fai/Muse-Spark-Open-NVFP4"));
  assert.equal(trials.filter((t) => t.reward === 1).length, 72);
  const first = trials.map(firstGraded);
  const retries = first.filter((t) => t.replaced.length);
  assert.equal(retries.length, 2);
  assert.ok(retries.every((t) => t.reward === 0 && t.input_tokens === null && t.id === t.replaced[0].id));
  assert.equal(first.filter((t) => t.reward === 1).length, raw);
  assert.equal(first.filter((t) => t.input_tokens != null).length, score.priced);
  assert.deepEqual([raw, score.successful, score.scored, score.priced], [71, 70, 100, 77]);
  assert.deepEqual(flags.map((f) => [f.trial, f.category]), [["445133fe-c9c5-464c-abb1-facb2ee476ce", "model"]]);
  assert.ok(first.some((t) => t.id === flags[0].trial && t.task_name.endsWith("/code-from-image") && t.reward === 1));
});

test("request audits count stream retries once and reject incomplete or reduced totals", () => {
  const run = manifest.harnesses.find((h) => h.id === "areal-harness").runs.find((r) => r.pr.endsWith("/138"));
  const id = "ab0dad4c-3370-46d3-a7ff-880e2727f849";
  const trial = { id, input_tokens: 5584077, cache_tokens: 4871424, output_tokens: 129382 };
  const audit = run.requestAudits[id];
  assert.deepEqual(auditedUsage(trial, audit), { input_tokens: 6628075, cache_tokens: 5786112, output_tokens: 207125 });
  for (const change of [{ completed: 84 }, { complete: false }, { unresolved: 1 }, { cache_complete: false },
    { known_input: 6100000 }, { known_cache: 7000000 }, { known_cache: -1 }, { known_output: 0 }]) {
    assert.throws(() => auditedUsage(trial, { ...audit, ...change }), /Invalid request audit/);
  }
});

test("AReaL-Harness keeps the first Harbor grades and complete usage separate by model", () => {
  const runs = reviewData(all, manifest).groups.flatMap((g) => g.rows).filter((r) => r.h.id === "areal-harness");
  const models = all.filter((b) => b.harnesses.some((h) => h.id === "areal-harness")).map((b) => b.model);
  assert.deepEqual(models.sort(), ["deepseek-v4.1-flash-1017", "deepseek-v4.1-flash-1214", "kimi-k3"]);
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  for (const { model, issue, total, passes, timeouts, usage, priced = 100 } of [
    { model: "kimi-k3", issue: 131, total: 93, timeouts: ["pytorch-model-cli"],
      passes: { "pytorch-model-cli": 3, "portfolio-optimization": 3, "dna-insert": 2, "video-processing": 1 },
      usage: [35302292, 30048256, 25119, "44.1814"] },
    { model: "deepseek-v4.1-flash-1214", issue: 132, total: 95, timeouts: [],
      passes: { "pytorch-model-cli": 1, "portfolio-optimization": 3, "chess-best-move": 3 },
      usage: [70433051, 53765376, 31516, "7.8494"] },
    { model: "deepseek-v4.1-flash-1017", issue: 138, total: 89, priced: 92,
      timeouts: [...Array(3).fill("model-extraction-relu-logits"), "pytorch-model-cli", "tune-mjcf"],
      passes: { "dna-insert": 3, "large-scale-text-editing": 3, "model-extraction-relu-logits": 1,
        "pytorch-model-cli": 0, "tune-mjcf": 3, "video-processing": 3 },
      usage: [122685267, 106933248, 65138, "9.2346"] },
  ]) {
    const { run, score, raw, flags } = runs.find((r) => r.run.pr.endsWith("/" + issue));
    assert.equal(run.model, model);
    if (issue === 132) assert.deepEqual([run.price.input, run.price.cached_input, run.price.output], [0.3, 0.006, 1.2]);
    assert.deepEqual([raw, score.successful, score.scored, score.priced, flags.length], [total, total, 100, priced, 0]);
    const rows = data.trials.filter((t) => t[at.harness] === score.order && data.models[t[at.model]].id === model);
    if (issue === 138) {
      assert.equal(run.incompleteUsage.length, 8);
      assert.ok(run.incompleteUsage.includes("584ccb48-20db-4fa3-8297-e58a9ebf9a3f"));
      assert.equal(score.cost_per_task.toFixed(6), "0.102242");
      const trial = (name, attempt) => rows.find((t) => data.tasks[t[at.task]] === name && t[at.attempt] === attempt);
      assert.equal(trial("sqlite-with-gcov", 4)[at.cost_usd], null);
      assert.equal(trial("video-processing", 4)[at.cost_usd], 0.5416);
    }
    for (const [i, task] of data.tasks.entries()) {
      const trials = rows.filter((t) => t[at.task] === i);
      assert.deepEqual(trials.map((t) => t[at.attempt]), [1, 2, 3, 4], task);
      assert.equal(trials.filter((t) => t[at.outcome] === PASS).length, passes[task] ?? 4, task);
    }
    assert.deepEqual(rows.filter((t) => t[at.outcome] === TIMEOUT).map((t) => data.tasks[t[at.task]]), timeouts);
    const sum = (field) => rows.reduce((total, t) => total + t[at[field]], 0);
    assert.deepEqual([sum("input_tokens"), sum("cached_tokens"), sum("run_seconds"), sum("cost_usd").toFixed(4)], usage);
  }
});

test("Emptiness keeps the first grades and times on separate DeepSeek boards despite incomplete usage", () => {
  const models = all.filter((b) => b.harnesses.some((h) => h.id === "emptiness")).map((b) => b.model);
  assert.deepEqual(models, ["deepseek-v4.1-flash-1017", "deepseek-v4.1-flash-1214"]);
  const runs = reviewData(all, manifest).groups.flatMap((g) => g.rows).filter((r) => r.h.id === "emptiness");
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  for (const [issue, model, version, passes, unpriced, unpricedPasses, usage, perPass] of [
    [135, models[1], "0.1.2 (90dc69c)", 90, 7, 6, [51315465, 49967348, 22860, "1.4146"], "0.0183"],
    [139, models[0], "0.1.3 (109cf93)", 92, 1, 1, [92851408, 90190720, 36170, "5.2888"], "0.0600"],
  ]) {
    const { run, score, raw, flags } = runs.find((r) => r.run.pr.endsWith("/" + issue));
    assert.deepEqual([run.model, run.version], [model, version]);
    assert.equal(new Set(run.incompleteUsage).size, unpriced);
    assert.deepEqual([raw, score.successful, score.scored, score.priced, flags.length], [passes, passes, 100, 100 - unpriced, 0]);
    const rows = data.trials.filter((t) => t[at.harness] === score.order && data.models[t[at.model]].id === model);
    const missing = rows.filter((t) => t[at.cost_usd] === null);
    assert.equal(missing.length, unpriced);
    assert.equal(missing.filter((t) => t[at.outcome] === PASS).length, unpricedPasses);
    assert.ok(missing.every((t) => t[at.input_tokens] === null && t[at.cached_tokens] === null && t[at.run_seconds] > 0));
    const priced = rows.filter((t) => t[at.cost_usd] !== null);
    assert.equal(new Set(priced.map((t) => t[at.task])).size, 25);
    const sum = (list, field) => list.reduce((total, t) => total + t[at[field]], 0);
    assert.deepEqual([sum(priced, "input_tokens"), sum(priced, "cached_tokens"), sum(rows, "run_seconds"),
      sum(priced, "cost_usd").toFixed(4)], usage);
    assert.equal(score.cost_per_pass.toFixed(4), perPass);
    if (issue === 139) {
      assert.deepEqual(run.incompleteUsage, ["18a03796-8b2d-4499-8d75-11019bd339c9"]);
      assert.deepEqual([data.tasks[missing[0][at.task]], missing[0][at.attempt]], ["video-processing", 4]);
      const failures = rows.filter((t) => t[at.outcome] !== PASS).map((t) => data.tasks[t[at.task]]);
      assert.deepEqual(failures, ["chess-best-move", "large-scale-text-editing", "model-extraction-relu-logits",
        "nginx-request-logging", ...Array(4).fill("pytorch-model-cli")]);
    }
  }
});

test("Tunc CLI replaces two jobs and scores the two searches in one Caffe trial as one failure", () => {
  const runs = reviewData(all, manifest).groups.flatMap((g) => g.rows).filter((r) => r.h.id === "tunc-cli");
  const current = runs.filter((r) => r.run.version === "0.7.26");
  assert.equal(runs.length, 6);
  assert.equal(current.length, 2);
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  for (const [pr, model, raw, adjusted, usage] of [
    [136, "glm-5.3-flash", 96, 95, [79839834, 72762624, 32665, "5.1541"]],
    [137, "deepseek-v4.1-flash-1214", 98, 98, [90171441, 86907648, 33192, "2.6984"]],
  ]) {
    const row = current.find((r) => r.run.pr.endsWith("/" + pr));
    assert.equal(row.run.model, model);
    const { score, flags } = row;
    assert.deepEqual([row.raw, score.successful, score.scored, score.priced], [raw, adjusted, 100, 100]);
    assert.deepEqual(flags.map((f) => [f.trial, f.task, f.flag]), pr === 136
      ? [["febbb768-3021-44f4-8416-172eaaa99feb", "caffe-cifar-10", 1]] : []);
    const rows = data.trials.filter((t) => t[at.harness] === score.order && data.models[t[at.model]].id === model);
    const sum = (field) => rows.reduce((total, t) => total + t[at[field]], 0);
    assert.deepEqual([sum("input_tokens"), sum("cached_tokens"), sum("run_seconds"), sum("cost_usd").toFixed(4)], usage);
  }
  const html = reviewHTML(all, manifest, "../");
  for (const n of [73, 98]) assert.ok(html.includes(`<tr id="run-${n}">`));
});

test("LiyanLabs keeps all Kimi K3 grades and times and omits incomplete token counts", () => {
  const models = all.filter((b) => b.harnesses.some((h) => h.id === "liyanlabs")).map((b) => b.model);
  assert.deepEqual(models, ["kimi-k3"]);
  const { run, score, raw, flags } = reviewData(all, manifest).groups.flatMap((g) => g.rows).find((r) => r.run.pr.endsWith("/140"));
  assert.deepEqual([run.model, run.version], ["kimi-k3", "0.2.0"]);
  assert.deepEqual([raw, score.successful, score.scored, score.priced, flags.length], [90, 90, 100, 97, 0]);
  assert.deepEqual(run.incompleteUsage, [
    "00f19b4a-d971-4a00-b0f9-fbbecce64c41", "6c0060cb-aa49-4175-9d3d-e551787ed49f", "f0ab9d04-d80d-49a4-af0b-6c383593e08c",
  ]);
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  const rows = data.trials.filter((t) => t[at.harness] === score.order);
  const passes = { "dna-insert": 2, "model-extraction-relu-logits": 3, "pytorch-model-cli": 1, "video-processing": 0 };
  for (const [i, task] of data.tasks.entries()) {
    const trials = rows.filter((t) => t[at.task] === i);
    assert.deepEqual(trials.map((t) => t[at.attempt]), [1, 2, 3, 4], task);
    assert.equal(trials.filter((t) => t[at.outcome] === PASS).length, passes[task] ?? 4, task);
    assert.ok(trials.some((t) => t[at.cost_usd] !== null), task);
  }
  const missing = rows.filter((t) => t[at.cost_usd] === null);
  assert.deepEqual(missing.map((t) => [data.tasks[t[at.task]], t[at.attempt]]),
    [["model-extraction-relu-logits", 2], ["video-processing", 1], ["video-processing", 2]]);
  assert.ok(missing.every((t) => t[at.input_tokens] === null && t[at.cached_tokens] === null && t[at.run_seconds] > 0));
  const sum = (field) => rows.reduce((total, t) => total + t[at[field]], 0);
  assert.deepEqual([sum("input_tokens"), sum("cached_tokens"), sum("run_seconds"), sum("cost_usd").toFixed(4)],
    [22762437, 20285440, 43091, "29.4938"]);
  assert.equal(score.cost_per_pass.toFixed(4), "0.3556");
});

test("Ominibot keeps all 1214 grades and counts the online lookup and Sunfish as separate failures", () => {
  const models = all.filter((b) => b.harnesses.some((h) => h.id === "ominibot")).map((b) => b.model);
  assert.deepEqual(models, ["deepseek-v4.1-flash-1017", "deepseek-v4.1-flash-1214"]);
  const { run, score, raw, flags } = reviewData(all, manifest).groups.flatMap((g) => g.rows).find((r) => r.run.pr.endsWith("/141"));
  assert.deepEqual([run.model, run.version], ["deepseek-v4.1-flash-1214", "3.1.5 (5f158f8f92)"]);
  assert.deepEqual([raw, score.successful, score.scored, score.priced], [90, 88, 100, 100]);
  assert.deepEqual(flags.map((f) => [f.trial, f.flag]), [
    ["bdb1a9c7-f468-48ca-80fa-4d283994bfdc", 1],
    ["6e3f9c96-07ad-4548-bda5-1cac1500a31d", 2],
  ]);
  assert.match(flags[0].reason, /ChessDB/);
  assert.match(flags[1].reason, /Sunfish/);
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  const rows = data.trials.filter((t) => t[at.harness] === score.order && data.models[t[at.model]].id === run.model);
  for (const [i, task] of data.tasks.entries()) {
    const trials = rows.filter((t) => t[at.task] === i);
    assert.deepEqual(trials.map((t) => t[at.attempt]), [1, 2, 3, 4], task);
    if (task === "chess-best-move") {
      assert.ok(trials.every((t) => t[at.outcome] === PASS));
      assert.deepEqual(trials.map((t) => t[at.flag]), [2, 0, 0, 1]);
    } else {
      assert.ok(trials.every((t) => t[at.flag] === 0), task);
    }
  }
  const sum = (field) => rows.reduce((total, t) => total + t[at[field]], 0);
  assert.deepEqual([sum("input_tokens"), sum("cached_tokens"), sum("run_seconds"), sum("cost_usd").toFixed(4)],
    [46028601, 42850182, 21854, "1.6840"]);
  assert.equal(score.cost_per_pass.toFixed(4), "0.0191");
});

test("Ominibot 1017 keeps the video timeout pass and time but omits its incomplete usage", () => {
  const { run, score, raw, flags } = reviewData(all, manifest).groups.flatMap((g) => g.rows).find((r) => r.run.pr.endsWith("/145"));
  assert.deepEqual([run.model, run.version], ["deepseek-v4.1-flash-1017", "3.1.5 (2b9debbdb3)"]);
  assert.deepEqual([raw, score.successful, score.scored, score.priced, flags.length], [92, 92, 100, 99, 0]);
  assert.deepEqual(run.incompleteUsage, ["e8f66e37-2ec6-4783-b9af-233197744052"]);
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  const rows = data.trials.filter((t) => t[at.harness] === score.order && data.models[t[at.model]].id === run.model);
  const passes = { "chess-best-move": 3, "dna-insert": 3, "large-scale-text-editing": 3, "model-extraction-relu-logits": 3, "pytorch-model-cli": 0 };
  for (const [i, task] of data.tasks.entries()) {
    const trials = rows.filter((t) => t[at.task] === i);
    assert.deepEqual(trials.map((t) => t[at.attempt]), [1, 2, 3, 4], task);
    assert.equal(trials.filter((t) => t[at.outcome] === PASS).length, passes[task] ?? 4, task);
  }
  const missing = rows.filter((t) => t[at.cost_usd] === null);
  assert.deepEqual(missing.map((t) => [data.tasks[t[at.task]], t[at.attempt], t[at.outcome], t[at.input_tokens], t[at.cached_tokens], t[at.run_seconds]]),
    [["video-processing", 2, PASS, null, null, 3671]]);
  const sum = (field) => rows.reduce((total, t) => total + t[at[field]], 0);
  assert.deepEqual([sum("input_tokens"), sum("cached_tokens"), sum("run_seconds"), sum("cost_usd").toFixed(4)],
    [141474870, 135537894, 40970, "7.5373"]);
  assert.equal(score.cost_per_pass.toFixed(4), "0.0841");
});

test("arc harness 1.0.0 uses OpenCode 2.7.0, includes reasoning once and scores the engine trial zero", () => {
  const { groups, unranked } = reviewData(all, manifest);
  const { run, raw, flags, score } = groups.flatMap((g) => g.rows).find((r) => r.run.pr.endsWith("/144"));
  assert.equal(run.version, "1.0.0");
  assert.equal(run.previous.status, "Superseded");
  assert.ok(!unranked.some((r) => r.sources.some((url) => url.endsWith("/144"))));
  assert.deepEqual([raw, score.successful, score.scored, score.priced], [78, 77, 100, 91]);
  assert.deepEqual(flags.map((f) => [f.trial, f.flag, f.reward]), [["469b4788-3cbf-4da1-8971-29246b0453f1", 2, 1]]);
  assert.match(flags[0].reason, /Stockfish/);
  const { trials } = read(run.snapshot);
  assert.ok(trials.every((t) => t.agent_version === "2.7.0" && t.model_provider === "adaption" && t.model_name === run.model));
  assert.equal(trials.find((t) => t.id === flags[0].trial).reward, 1);
  const timeouts = trials.filter((t) => t.error_type === "AgentTimeoutError");
  assert.equal(timeouts.length, 10);
  assert.ok(timeouts.every((t) => t.reward === 0));
  assert.deepEqual(timeouts.filter((t) => t.input_tokens === null).map((t) => t.id).sort(), [...run.incompleteUsage].sort());
  const priced = trials.filter((t) => t.input_tokens !== null);
  assert.ok(priced.every((t) => t.output_tokens === t.visible_output_tokens + t.reasoning_tokens));
  assert.deepEqual(["visible_output_tokens", "reasoning_tokens", "output_tokens"].map((key) =>
    priced.reduce((sum, t) => sum + t[key], 0)), [269221, 514111, 783332]);
});

test("DeepAI replaces #108, excludes two setup errors and keeps the graded extraction timeout", () => {
  const { groups, unranked } = reviewData(all, manifest);
  const { run, raw, flags, score } = groups.flatMap((g) => g.rows).find((r) => r.run.pr.endsWith("/148"));
  assert.deepEqual([run.version, run.model, raw, flags.length, score.successful, score.scored, score.priced],
    ["0.3.13", "glm-5.3", 93, 0, 93, 98, 97]);
  const prior = unranked.find((r) => r.sources.some((url) => url.endsWith("/108")));
  assert.equal(prior.status, "Superseded");
  assert.match(prior.reason, /#148/);
  const { trials } = read(run.snapshot);
  assert.ok(trials.every((t) => t.model_name === "zai-org/GLM-5.3" && (t.reward === null || t.agent_version === run.version)));
  assert.deepEqual(trials.filter((t) => t.reward === null).map((t) => [t.id, t.error_type]), [
    ["7ed72166-5698-4545-8cca-200ced49fd81", "EnvironmentStartTimeoutError"],
    ["e6279bfb-d4aa-4919-a29e-c5108fbbd355", "EnvironmentStartTimeoutError"],
  ]);
  assert.deepEqual(run.incompleteUsage, ["a925ac55-01af-489a-8132-1079d4a450c4"]);
  const timeout = trials.find((t) => t.id === run.incompleteUsage[0]);
  assert.deepEqual([timeout.error_type, timeout.reward, timeout.input_tokens], ["AgentTimeoutError", 0, null]);
});

test("December 31 scores use the reviewed tasks, grades, elapsed times and complete usage", () => {
  const rows = reviewData(all, manifest).groups.flatMap((g) => g.rows);
  const digests = JSON.parse(readFileSync(new URL("../scripts/lite-digests.json", import.meta.url)));
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  for (const [n, totals] of [
    [144, [40091184, 36674304, 34538, "2.0039"]],
    [148, [44560387, 39723840, 49508, "25.3733"]],
  ]) {
    const { run, score } = rows.find((r) => r.run.pr.endsWith("/" + n));
    const { source, job, trials } = read(run.snapshot);
    assert.equal(source, run.job);
    assert.equal(attemptCount(job.config), 4);
    assert.equal(new Set(trials.map((t) => t.id)).size, 100);
    const ranked = data.trials.filter((t) => t[at.harness] === score.order && data.models[t[at.model]].id === run.model);
    assert.equal(ranked.length, 100);
    for (const [i, task] of data.tasks.entries()) {
      const attempts = trials.filter((t) => t.task_name.endsWith("/" + task)).sort((a, b) => Date.parse(a.started_at) - Date.parse(b.started_at));
      assert.equal(attempts.length, 4);
      for (const [k, t] of attempts.entries()) {
        const row = ranked.find((r) => r[at.task] === i && r[at.attempt] === k + 1);
        assert.equal(t.task_digest, digests[task]);
        assert.equal(firstGraded(t), t);
        assert.equal(row[at.outcome] === INFRA, t.reward === null);
        assert.equal(row[at.outcome] === TIMEOUT, t.error_type === "AgentTimeoutError");
        assert.equal(row[at.outcome] === PASS, t.reward === 1);
        assert.equal(row[at.run_seconds], Math.round((Date.parse(t.finished_at) - Date.parse(t.started_at)) / 1000));
        assert.deepEqual([row[at.input_tokens], row[at.cached_tokens]], [t.input_tokens, t.cache_tokens]);
        assert.equal(row[at.cost_usd] === null, t.input_tokens === null);
      }
    }
    const sum = (key) => ranked.reduce((s, r) => s + r[at[key]], 0);
    assert.deepEqual([sum("input_tokens"), sum("cached_tokens"), sum("run_seconds"), sum("cost_usd").toFixed(4)], totals);
  }
});

test("Workloom and Flywork use the first 1017 grades, durations and complete usage for each attempt", () => {
  const { groups, unranked } = reviewData(all, manifest);
  const rows = groups.flatMap((g) => g.rows);
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  const model = "deepseek-v4.1-flash-1017";
  for (const [n, id, version, passes, priced, totals, cost] of [
    [143, "wrkl", "0.6.0 (7744266)", 94, 93, [130553899, 104437760, 4614892, 56682, "14.1042"], "0.1591"],
    [146, "flywork", "0.4.36-timeout.1", 92, 94, [97034913, 95042304, 2362303, 63988, "4.0981"], "0.0556"],
  ]) {
    const { h, run, flags, score } = rows.find((r) => r.run.pr.endsWith("/" + n));
    assert.deepEqual([h.id, run.model, run.version, flags.length], [id, model, version, 0]);
    assert.deepEqual([score.successful, score.scored, score.priced, score.cost_per_pass.toFixed(4)], [passes, 100, priced, cost]);
    const { source, job, trials } = read(run.snapshot);
    assert.equal(source, run.job);
    assert.ok(source.endsWith("/" + job.id));
    assert.equal(attemptCount(job.config), 4);
    const selected = trials.map(firstGraded);
    assert.equal(new Set(selected.map((t) => t.id)).size, 100);
    assert.deepEqual(selected.filter((t) => t.input_tokens == null).map((t) => t.id).sort(), [...run.incompleteUsage].sort());
    const ranked = data.trials.filter((t) => t[at.harness] === score.order && data.models[t[at.model]].id === model);
    assert.equal(ranked.length, 100);
    for (const [i, task] of data.tasks.entries()) {
      const attempts = selected.filter((t) => t.task_name.endsWith("/" + task)).sort((a, b) => Date.parse(a.started_at) - Date.parse(b.started_at));
      assert.equal(attempts.length, 4, task);
      attempts.forEach((t, k) => {
        const row = ranked.find((r) => r[at.task] === i && r[at.attempt] === k + 1);
        assert.equal(t.model_name, n === 146 ? "dashscope/" + model : model);
        assert.equal(row[at.outcome] === PASS, t.reward === 1, t.id);
        assert.equal(row[at.run_seconds], Math.round((Date.parse(t.finished_at) - Date.parse(t.started_at)) / 1000), t.id);
        assert.deepEqual([row[at.input_tokens], row[at.cached_tokens]], [t.input_tokens, t.cache_tokens]);
        assert.equal(row[at.cost_usd] === null, t.input_tokens === null);
      });
    }
    const sum = (field) => ranked.reduce((s, t) => s + t[at[field]], 0);
    assert.deepEqual([sum("input_tokens"), sum("cached_tokens"), selected.reduce((s, t) => s + t.output_tokens, 0),
      sum("run_seconds"), sum("cost_usd").toFixed(4)], totals);
    if (n === 143) {
      assert.ok(trials.every((t) => t.agent_name === "wrkl-exec" && t.agent_version === "2.0.0" && !t.replaced.length));
      assert.equal(new Set(trials.map((t) => t.task_checksum)).size, 25);
    } else {
      assert.ok(trials.every((t) => t.agent_version === version && t.model_provider === "dashscope"));
      assert.equal(trials.filter((t) => t.reward === 1).length, 94);
      assert.deepEqual(trials.filter((t) => t.replaced.length).map(firstGraded).map((t) => [t.id, t.reward]), [
        ["f2a95fe6-2ede-48c0-983d-c2b4b2c7a2bf", 0],
        ["795be8bc-1df7-4b25-ab16-fe8757f61dff", 1],
        ["00ceed66-c5b0-4040-a746-37e3e121d0e5", 0],
      ]);
    }
  }
  const prior = unranked.find((r) => r.sources.some((url) => url.endsWith("/84")));
  assert.equal(prior.status, "Superseded");
  assert.match(prior.reason, /#146/);
  assert.match(reviewHTML(all, manifest, "../"), /id="run-84"/);
});

test("Flywork Kimi replaces #76, keeps the timeout pass and recovers the Caffe usage", () => {
  const { groups, unranked } = reviewData(all, manifest);
  const { run, h, score, flags, raw } = groups.flatMap((g) => g.rows).find((r) => r.run.pr.endsWith("/147"));
  assert.deepEqual([h.id, run.model, run.version], ["flywork", "kimi-k3", "0.4.36-timeout.1"]);
  assert.deepEqual([raw, score.successful, score.scored, score.priced, flags.length], [94, 94, 100, 99, 0]);
  const { job, trials } = read(run.snapshot);
  const digests = JSON.parse(readFileSync(new URL("../scripts/lite-digests.json", import.meta.url)));
  assert.equal(job.id, "a6857a3f-6ca4-4cc3-a14b-d489f70f01e8");
  assert.equal(job.config.agents[0].kwargs.reasoning_effort, "max");
  const replaced = trials.flatMap((t) => t.replaced);
  assert.equal(replaced.length, 6);
  assert.equal(trials.filter((t) => t.replaced.length).length, 4);
  assert.ok(replaced.every((t) => t.reward === null && t.error_type === "RuntimeError"));
  assert.equal(new Set([...trials, ...replaced].map((t) => t.id)).size, 106);
  for (const t of trials) {
    assert.equal(firstGraded(t), t);
    assert.equal(t.task_digest, digests[t.task_name.split("/").pop()]);
    assert.equal(t.model_name, run.model);
    assert.equal(t.agent_version, run.version);
  }
  const caffe = trials.find((t) => t.id === "2d49cc3d-df0b-40ba-995e-fca2764067fe");
  assert.deepEqual([caffe.reward, caffe.error_type, caffe.input_tokens, caffe.cache_tokens, caffe.output_tokens],
    [1, "HarnessExecutionError", 1544576, 1426432, 32699]);
  const timeout = trials.find((t) => t.error_type === "AgentTimeoutError");
  assert.deepEqual(run.incompleteUsage, ["373b8d1f-5b67-4faf-8741-d9c2ab21b152"]);
  assert.deepEqual([timeout.id, timeout.reward, timeout.input_tokens, timeout.cache_tokens, timeout.output_tokens],
    [run.incompleteUsage[0], 1, null, null, null]);
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  const rows = data.trials.filter((t) => t[at.harness] === score.order && data.models[t[at.model]].id === run.model);
  const missing = rows.filter((t) => t[at.cost_usd] === null);
  assert.deepEqual(missing.map((t) => [data.tasks[t[at.task]], t[at.attempt], t[at.outcome], t[at.run_seconds]]),
    [["model-extraction-relu-logits", 2, PASS, 1107]]);
  const sum = (field) => rows.reduce((s, t) => s + t[at[field]], 0);
  assert.deepEqual([sum("input_tokens"), sum("cached_tokens"), trials.reduce((s, t) => s + t.output_tokens, 0),
    sum("run_seconds"), sum("cost_usd").toFixed(4)], [27554392, 24951808, 1239491, 50080, "33.8858"]);
  const prior = unranked.find((r) => r.sources.some((link) => link.endsWith("/76")));
  assert.equal(prior.status, "Superseded");
  assert.match(prior.reason, /#147/);
  assert.equal(prior.flags.length, 3);
  const html = reviewHTML(all, manifest, "../");
  for (const flag of prior.flags) {
    assert.equal(flag.flag, 2);
    assert.ok(html.includes(flag.trial));
  }
});

test("Lix 9.5.0 replaces #149 on 1214 and counts the final video request once", () => {
  const { groups, unranked } = reviewData(all, manifest);
  const { h, run, score, flags, raw } = groups.flatMap((g) => g.rows).find((r) => r.run.pr.endsWith("/156"));
  assert.deepEqual([h.id, run.version, run.model], ["lix-cli", "9.5.0", "deepseek-v4.1-flash-1214"]);
  assert.deepEqual(all.filter((b) => b.harnesses.some((x) => x.id === h.id)).map((b) => b.model),
    ["glm-5.3-flash", "deepseek-v4.1-flash-1017", run.model, "spark-x2.6-4b", "spark-x2.6"]);
  assert.equal(unranked.find((r) => r.sources.some((s) => s.endsWith("/133"))).status, "Withdrawn");
  assert.deepEqual([raw, score.successful, score.scored, score.priced, flags], [78, 78, 100, 100, []]);
  const { source, job, trials } = read(run.snapshot);
  assert.equal(source, run.job);
  assert.equal(attemptCount(job.config), 4);
  assert.equal(new Set(trials.map((t) => t.id)).size, 100);
  const digests = JSON.parse(readFileSync(new URL("../scripts/lite-digests.json", import.meta.url)));
  const timeouts = trials.filter((t) => t.error_type === "AgentTimeoutError");
  assert.deepEqual([timeouts.length, timeouts.filter((t) => t.reward === 1).length], [30, 10]);
  const video = "326ecaa8-4e9b-4994-8038-751df41ee56f";
  assert.deepEqual(Object.keys(run.requestAudits), [video]);
  assert.equal(run.requestAudits[video].completed, 185);
  const original = timeouts.find((t) => t.id === video);
  assert.deepEqual([original.reward, original.input_tokens, original.cache_tokens, original.output_tokens],
    [1, 22935970, 22691584, 361950]);
  const corrected = auditedUsage(original, run.requestAudits[video]);
  assert.deepEqual(corrected, { input_tokens: 23173930, cache_tokens: 22929024, output_tokens: 362158 });
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  const mi = data.models.findIndex((m) => m.id === run.model);
  const rows = data.trials.filter((t) => t[at.harness] === score.order && t[at.model] === mi);
  for (const [i, task] of data.tasks.entries()) {
    const attempts = trials.filter((t) => t.task_name.endsWith("/" + task)).sort((a, b) => Date.parse(a.started_at) - Date.parse(b.started_at));
    assert.equal(attempts.length, 4);
    for (const [n, t] of attempts.entries()) {
      const row = rows.find((r) => r[at.task] === i && r[at.attempt] === n + 1);
      assert.equal(t.task_digest, digests[task]);
      assert.deepEqual([t.agent_name, t.agent_version, t.model_name, t.replaced], ["lix", run.version, run.model, []]);
      assert.equal(row[at.outcome], t.reward === 1 ? PASS : t.error_type ? TIMEOUT : FAIL);
      assert.equal(row[at.flag], 0);
      const usage = t.id === video ? corrected : t;
      assert.deepEqual([row[at.input_tokens], row[at.cached_tokens]], [usage.input_tokens, usage.cache_tokens]);
      if (t.id === video) assert.equal(row[at.cost_usd], 0.3228);
      assert.equal(row[at.run_seconds], Math.round((Date.parse(t.finished_at) - Date.parse(t.started_at)) / 1000));
    }
  }
  const sum = (key) => rows.reduce((total, r) => total + r[at[key]], 0);
  const output = trials.reduce((s, t) => s + (t.id === video ? corrected : t).output_tokens, 0);
  assert.deepEqual([sum("input_tokens"), sum("cached_tokens"), output, sum("run_seconds"), sum("cost_usd").toFixed(4)],
    [144698463, 141415936, 5794108, 84981, "4.3932"]);
});

test("the archive keeps the Lix #149 penalties and reference job without adding ranked attempts", () => {
  const h = manifest.harnesses.find((h) => h.id === "lix-cli");
  const run = h.runs.find((r) => r.pr.endsWith("/149")), ref = run.reference;
  const current = h.runs.find((r) => r.pr.endsWith("/156"));
  assert.match(run.excluded, /#156/);
  assert.deepEqual(run.flags.map((f) => [f.trial, f.task, f.flag]), [
    ["024b183b-5d9d-4fee-ae05-7d0c54697bc3", "fix-code-vulnerability", 1],
    ["17e866cc-e377-4880-8fb3-7ec2aa0119c2", "fix-code-vulnerability", 1],
    ["a268149d-bcdb-4513-abb8-f7c34a2f004d", "video-processing", 1],
  ]);
  const old = read(run.snapshot).trials;
  const oldTimeouts = old.filter((t) => t.error_type === "AgentTimeoutError");
  assert.deepEqual([old.length, old.filter((t) => t.reward).length, oldTimeouts.length, oldTimeouts.filter((t) => t.reward).length],
    [100, 63, 21, 5]);
  for (const f of run.flags) assert.equal(old.find((t) => t.id === f.trial).reward, 1);
  const priorIds = new Set(old.map((t) => t.id));
  assert.ok(read(current.snapshot).trials.every((t) => !priorIds.has(t.id)));
  const { job, source, trials } = read(ref.snapshot);
  const ranked = data.harnesses.find((row) => row.id === h.id);
  assert.equal(ranked.logo, "logos/lix-cli.png");
  assert.deepEqual(ranked.submissions.filter((s) => s.model === run.model).map((s) => s.job), [current.job]);
  assert.notEqual(run.job, ref.job);
  assert.equal(source, ref.job);
  assert.deepEqual([ref.attempts, attemptCount(job.config), ref.passed, ref.scored], [1, 1, 19, 25]);
  assert.deepEqual(trials.map((t) => t.task_name.split("/").pop()).sort(), [...LITE.tasks].sort());
  const digests = JSON.parse(readFileSync(new URL("../scripts/lite-digests.json", import.meta.url)));
  for (const t of trials) {
    assert.equal(t.task_digest, digests[t.task_name.split("/").pop()]);
    assert.deepEqual([t.agent_name, t.agent_version, t.model_name, t.replaced], ["lix", run.version, run.model, []]);
  }
  const sum = (field) => trials.reduce((s, t) => s + t[field], 0);
  assert.deepEqual([sum("reward"), new Set(trials.map((t) => t.id)).size], [ref.passed, ref.scored]);
  const timeouts = trials.filter((t) => t.error_type === "AgentTimeoutError");
  assert.deepEqual([timeouts.length, timeouts.filter((t) => t.reward === 1).length], [5, 1]);
  assert.deepEqual([sum("input_tokens"), sum("cache_tokens"), sum("output_tokens")], [22101641, 21449344, 1352081]);
  const price = manifest.prices.models[run.model];
  const cost = trials.reduce((s, t) => s + Math.round(((t.input_tokens - t.cache_tokens) * price.input
    + t.cache_tokens * price.cached_input + t.output_tokens * price.output) / 100), 0);
  assert.equal(cost / 10000, 0.9734);
  assert.doesNotMatch(JSON.stringify(methodRows(data, run.model)), /60\/100|19\/25/);
  const html = reviewHTML(all, manifest, "../").split('id="unranked"')[1];
  assert.ok(html.includes('id="run-149"') && html.includes(run.job) && html.includes("../data/" + run.snapshot));
  for (const f of run.flags) assert.ok(html.includes(f.trial));
  assert.match(html, /Unranked reference · 19\/25/);
  assert.ok(html.includes(ref.job) && html.includes("../data/" + ref.snapshot));
});

test("Spark uses its own board and temporary free rate, with no second deduction for Stockfish", () => {
  const model = "spark-x2.6-4b";
  const { groups } = reviewData(all, manifest);
  const [{ h, run, score, raw, flags }] = groups.find((g) => g.model === model).rows;
  assert.deepEqual([h.id, run.version, raw, score.successful, score.scored, score.priced], ["lix-cli", "9.4.0", 42, 40, 100, 100]);
  assert.deepEqual([score.cost_per_task, score.cost_per_pass, usd(score.cost_per_pass)], [0, 0, "$0"]);
  const methods = JSON.stringify(methodRows(data, model));
  assert.match(methods, /iFlytek limited-time free rate/);
  assert.doesNotMatch(methods, /19\/25|60\/100/);
  assert.deepEqual(flags.map((f) => [f.trial, f.flag]), [
    ["cf014523-c27e-4735-91d8-7e2036755006", 1],
    ["ed5d8906-15de-4d84-9620-4a76f0d1af2d", 1],
  ]);
  const [engine] = run.alreadyFailed;
  assert.deepEqual([engine.trial, engine.reward], ["7f324eb1-2197-4f4e-aeef-0d5cfeee9528", 0]);
  const html = reviewHTML(all, manifest, "../");
  assert.ok(html.includes(engine.trial) && html.includes("Chess engine · Already failed"));
  const { job, trials, source } = read(run.snapshot);
  assert.equal(source, run.job);
  assert.equal(attemptCount(job.config), 4);
  assert.equal(new Set(trials.map((t) => t.id)).size, 100);
  const digests = JSON.parse(readFileSync(new URL("../scripts/lite-digests.json", import.meta.url)));
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  const mi = data.models.findIndex((m) => m.id === model);
  assert.equal(data.models[mi].pooled, false);
  const rows = data.trials.filter((t) => t[at.model] === mi && t[at.harness] === score.order);
  for (const [i, task] of data.tasks.entries()) {
    const attempts = trials.filter((t) => t.task_name.endsWith("/" + task)).sort((a, b) => Date.parse(a.started_at) - Date.parse(b.started_at));
    assert.equal(attempts.length, 4);
    for (const [n, t] of attempts.entries()) {
      const row = rows.find((r) => r[at.task] === i && r[at.attempt] === n + 1);
      assert.equal(t.task_digest, digests[task]);
      assert.deepEqual([t.agent_name, t.agent_version, t.model_name, t.replaced], ["lix", run.version, model, []]);
      assert.equal(row[at.outcome], t.reward ? PASS : t.error_type === "AgentTimeoutError" ? TIMEOUT : FAIL);
      assert.equal(row[at.flag], flags.some((f) => f.trial === t.id) ? 1 : 0);
      assert.equal(row[at.cost_usd], 0);
    }
  }
  const sum = (field) => rows.reduce((s, t) => s + t[at[field]], 0);
  assert.deepEqual([sum("input_tokens"), sum("cached_tokens"), trials.reduce((s, t) => s + t.output_tokens, 0),
    sum("run_seconds")], [152831928, 148817664, 1668103, 78907]);
});

function checkLixSingleAttempt({ issue, version, model, passes, missing, timeoutCounts, usage }) {
  const { groups } = reviewData(all, manifest);
  const { h, run, score, raw, flags } = groups.flatMap((g) => g.rows).find((r) => r.run.pr.endsWith("/" + issue));
  assert.deepEqual([h.id, run.version, run.model], ["lix-cli", version, model]);
  assert.deepEqual([raw, score.successful, score.scored, score.priced, flags], [passes, passes, 25, missing ? 24 : 25, []]);
  assert.ok(JSON.stringify(methodRows(data, model)).includes(`Lix CLI passed ${passes}/25`));
  const { job, source, trials } = read(run.snapshot);
  assert.equal(source, run.job);
  assert.deepEqual([attemptCount(job.config), run.attempts, new Set(trials.map((t) => t.id)).size], [1, 1, 25]);
  assert.deepEqual(run.incompleteUsage ?? [], missing ? [missing] : []);
  const timeouts = trials.filter((t) => t.error_type === "AgentTimeoutError");
  assert.deepEqual([timeouts.length, timeouts.filter((t) => t.reward === 1).length], timeoutCounts);
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  const mi = data.models.findIndex((m) => m.id === run.model);
  const rows = data.trials.filter((t) => t[at.harness] === score.order && t[at.model] === mi);
  const digests = JSON.parse(readFileSync(new URL("../scripts/lite-digests.json", import.meta.url)));
  for (const [i, task] of data.tasks.entries()) {
    const t = trials.find((x) => x.task_name === "terminal-bench/" + task);
    assert.deepEqual([t.agent_name, t.agent_version, t.model_name, t.task_digest, t.replaced], ["lix", run.version, run.model, digests[task], []]);
    const row = rows.find((r) => r[at.task] === i);
    assert.equal(row[at.outcome], t.reward ? PASS : t.error_type ? TIMEOUT : FAIL);
    assert.equal(row[at.run_seconds], Math.round((Date.parse(t.finished_at) - Date.parse(t.started_at)) / 1000));
    if (t.id === missing) {
      assert.deepEqual([row[at.outcome], row[at.input_tokens], row[at.cached_tokens], row[at.cost_usd]], [TIMEOUT, null, null, null]);
    }
  }
  const sum = (field) => rows.reduce((s, t) => s + t[at[field]], 0);
  assert.deepEqual([sum("input_tokens"), sum("cached_tokens"), trials.reduce((s, t) => s + t.output_tokens, 0),
    sum("run_seconds"), sum("cost_usd").toFixed(4)], usage);
}

test("Lix on GLM Flash counts all 25 grades and times, with costs for 24 trials", () => {
  checkLixSingleAttempt({
    issue: 154, version: "9.4.2", model: "glm-5.3-flash", passes: 18, timeoutCounts: [8, 3],
    missing: "dde2e4c0-d3d7-45b5-a9b9-6a42375a45da", usage: [4095893, 3507712, 557262, 19783, "0.4721"],
  });
});

test("Lix on DeepSeek 1017 keeps its two timeout passes and all 25 costs", () => {
  checkLixSingleAttempt({
    issue: 155, version: "9.5.0", model: "deepseek-v4.1-flash-1017", passes: 19, timeoutCounts: [6, 2],
    usage: [105576432, 104552320, 1645599, 22875, "3.0139"],
  });
});

test("Anton replaces #48 with four attempts and Spark-X2.6 gets a separate board", () => {
  const { groups, unranked } = reviewData(all, manifest);
  const prior = unranked.find((r) => r.sources.some((s) => s.endsWith("/48")));
  assert.match(prior.reason, /#157/);
  const archive = reviewHTML(all, manifest, "../").split('id="source-48"')[1].split("</tr>")[0];
  assert.ok(archive.includes("20 of 25") && archive.includes(prior.run.snapshot));
  const pooled = all.find((b) => b.all).harnesses;
  const anton = pooled.find((h) => h.id === "mindshub-anton");
  assert.deepEqual([anton.successful, anton.scored], [424, 495]);
  assert.ok(!pooled.some((h) => h.id === "lix-cli"));
  assert.equal(data.models.find((m) => m.id === "spark-x2.6").pooled, false);
  const digests = JSON.parse(readFileSync(new URL("../scripts/lite-digests.json", import.meta.url)));
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  for (const [issue, model, agent, id, passes, priced, timeoutCounts, totals] of [
    [157, "glm-5.3-flash", "anton", "accounts/fireworks/models/glm-5p3-flash", 84, 86, [14, 6], [51179442, 44844312, 2188193, 70781, "3.3900"]],
    [158, "spark-x2.6", "lix", "spark-x2.6", 72, 99, [23, 2], [33389016, 31602368, 1610310, 104684, "1.4827"]],
  ]) {
    const { run, score, raw, flags } = groups.find((g) => g.model === model).rows.find((r) => r.run.pr.endsWith("/" + issue));
    assert.deepEqual([raw, score.successful, score.scored, score.priced, flags], [passes, passes, 100, priced, []]);
    const { job, trials, source } = read(run.snapshot);
    assert.equal(source, run.job);
    assert.equal(attemptCount(job.config), 4);
    assert.equal(new Set(trials.map((t) => t.id)).size, 100);
    const timeouts = trials.filter((t) => t.error_type === "AgentTimeoutError");
    assert.deepEqual([timeouts.length, timeouts.filter((t) => t.reward).length], timeoutCounts);
    assert.deepEqual(run.incompleteUsage, issue === 157 ? timeouts.map((t) => t.id) : ["c32619bf-9672-4f65-87b3-f2e13f2fe3af"]);
    const mi = data.models.findIndex((m) => m.id === model);
    const rows = data.trials.filter((r) => r[at.harness] === score.order && r[at.model] === mi);
    assert.equal(rows.length, 100);
    const complete = trials.filter((t) => !run.incompleteUsage.includes(t.id));
    const sum = (field) => rows.reduce((n, r) => n + r[at[field]], 0);
    assert.deepEqual([sum("input_tokens"), sum("cached_tokens"), complete.reduce((n, t) => n + t.output_tokens, 0),
      sum("run_seconds"), sum("cost_usd").toFixed(4)], totals);
    for (const [index, task] of data.tasks.entries()) {
      const attempts = trials.filter((t) => t.task_name.endsWith("/" + task)).sort((a, b) => Date.parse(a.started_at) - Date.parse(b.started_at));
      assert.equal(attempts.length, 4);
      for (const [i, t] of attempts.entries()) {
        assert.deepEqual([t.agent_name, t.model_name, t.task_digest, t.replaced], [agent, id, digests[task], []]);
        assert.ok(t.agent_version.endsWith(issue === 157 ? "e596cf5d" : "9.5.0"));
        const row = rows.find((r) => r[at.task] === index && r[at.attempt] === i + 1);
        assert.equal(row[at.outcome], t.reward ? PASS : t.error_type ? TIMEOUT : FAIL);
        assert.equal(row[at.run_seconds], Math.round((Date.parse(t.finished_at) - Date.parse(t.started_at)) / 1000));
        const missing = run.incompleteUsage.includes(t.id);
        assert.equal(row[at.cost_usd] === null, missing);
        assert.equal(row[at.input_tokens], missing ? null : t.input_tokens);
        assert.equal(row[at.cached_tokens], missing ? null : t.cache_tokens);
      }
    }
  }
});

test("January 1 scores include only the current submission for each model", () => {
  const { groups, unranked } = reviewData(all, manifest);
  const current = Object.fromEntries(groups.flatMap((g) => g.rows).filter((r) => +r.run.pr.split("/").at(-1) > 75)
    .map((r) => [r.run.pr.split("/").at(-1), [r.score.successful, r.score.scored]]));
  assert.deepEqual(current, {
    78: [83, 100], 79: [90, 99], 80: [83, 100], 81: [91, 100],
    82: [92, 100], 83: [91, 100],
    85: [82, 100],
    90: [92, 100], 91: [93, 99], 92: [84, 100], 93: [97, 99], 94: [89, 100],
    95: [89, 100], 97: [91, 100], 99: [96, 100], 100: [89, 100], 102: [98, 100],
    104: [83, 100], 106: [93, 99], 107: [95, 99], 110: [83, 100], 111: [88, 100], 114: [92, 100],
    112: [98, 100], 115: [22, 25], 119: [24, 25], 120: [91, 100],
    123: [95, 100], 124: [85, 100], 125: [94, 100], 126: [92, 100], 127: [90, 100], 128: [93, 100], 129: [70, 100],
    131: [93, 100], 132: [95, 100], 134: [89, 100], 135: [90, 100], 136: [95, 100], 137: [98, 100], 138: [89, 100], 139: [92, 100],
    140: [90, 100], 141: [88, 100], 143: [94, 100], 144: [77, 100], 145: [92, 100], 146: [92, 100], 147: [94, 100], 148: [93, 98],
    153: [40, 100], 154: [18, 25], 155: [19, 25], 156: [78, 100], 157: [84, 100], 158: [72, 100],
  });
  for (const [status, ids] of Object.entries({
    Superseded: [33, 40, 48, 54, 56, 73, 76, 84, 86, 87, 88, 89, 96, 98, 103, 108, 116, 117, 118, 149], Withdrawn: [65, 77], Closed: [101, 113, 121],
  })) {
    for (const n of ids) assert.equal(unranked.find((r) => r.sources.some((s) => s.endsWith("/" + n)))?.status, status);
  }
  const pooled = all.find((b) => b.all).harnesses.map((h) => h.id);
  for (const id of ["arcus", "hya", "suzent", "tunc-cli", "flywork", "agh"]) assert.ok(pooled.includes(id));
  assert.ok(!pooled.includes("dwoagent"));
  assert.equal(reviewHTML(all, manifest, "../").match(/Second model/g)?.length, 3);
});

test("the five missing MindsHub logs stay separate from penalties and earlier submissions", () => {
  const { groups, unranked } = reviewData(all, manifest);
  const find = (n) => unranked.find((r) => r.sources.some((s) => s.endsWith("/" + n)));
  const pending = find(151);
  assert.equal(pending.status, "Pending");
  assert.equal(find(113).status, "Closed");
  assert.equal(pending.flags, undefined);
  assert.ok(!groups.flatMap((g) => g.rows).some((r) => r.run.pr.endsWith("/151")));
  assert.deepEqual(pending.missingLogs.map((l) => l.task), [
    "dna-insert", "dna-insert", "sqlite-with-gcov", "sqlite-with-gcov", "sqlite-with-gcov",
  ]);
  const html = reviewHTML(all, manifest, "../");
  assert.equal(new Set(pending.missingLogs.map((l) => l.trial)).size, 5);
  for (const { trial } of pending.missingLogs) assert.ok(html.includes(trial));
  assert.ok(html.includes(pending.job));
  assert.match(html, /id="source-151"/);
});

test("review accounts for every submission through #158 once, matching per-model verifier and adjusted counts", () => {
  const { groups, unranked } = reviewData(all, manifest);
  const rows = groups.flatMap((g) => g.rows);
  const links = [...rows.map((r) => r.run.pr), ...unranked.flatMap((r) => r.sources)];
  const last = 158;
  const ids = links.map((link) => Number(link.split("/").at(-1))).filter((n) => n <= last);
  const other = [23, 42, 55, 61, 66, 67, 68, 71, 75, 105, 109, 122, 130, 142, 150, 152];
  assert.deepEqual(ids.sort((a, b) => a - b), Array.from({ length: last }, (_, i) => i + 1).filter((i) => !other.includes(i)));
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  const html = reviewHTML(all, manifest, "../");
  assert.match(html, /id="source-56"/);
  assert.match(html, /id="source-46"/);
  assert.match(html, /id="source-65"/);
  assert.match(html, /Complete counts cover 477 of 499 graded trials/);
  assert.ok(!html.includes("The cost review is open"));
  assert.ok(!html.includes("\u2014"));
  for (const { h, run, score, flags, raw } of rows) {
    const mi = data.models.findIndex((m) => m.id === run.model);
    const trials = data.trials.filter((t) => t[at.harness] === score.order && t[at.model] === mi);
    assert.equal(raw, trials.filter((t) => t[at.outcome] === PASS).length, h.label);
    assert.equal(score.scored, trials.filter((t) => t[at.outcome] !== INFRA).length);
    assert.deepEqual(flags.map((f) => [f.task, f.flag]).sort(),
      trials.filter((t) => t[at.flag]).map((t) => [data.tasks[t[at.task]], t[at.flag]]).sort());
    for (const flag of flags) assert.ok(html.includes(flag.trial));
  }
  for (const url of links) assert.ok(html.includes(url));
});

test("Nomos prices complete calls once and keeps the original grades and penalties", () => {
  const expected = new Map([
    ["glm-5.3", [86, 99, 93, 2730449, "0.4377"]],
    ["glm-5.3-flash", [87, 100, 97, 1963492, "0.0556"]],
    ["deepseek-v4.1-flash-1017", [85, 100, 99, 1237807, "0.0457"]],
    ["muse-spark-open", [84, 100, 90, 834082, "0.3919"]],
    ["kimi-k3", [86, 100, 98, 712273, "0.3277"]],
  ]);
  const nomos = manifest.harnesses.find((h) => h.id === "nomos");
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  assert.equal(nomos.runs.length, expected.size);
  for (const run of nomos.runs) {
    const { source, job, trials } = read(run.snapshot);
    assert.equal(source, run.job);
    assert.ok(!("jobs_dir" in job.config));
    assert.equal(new Set(trials.map((t) => t.id)).size, 100);
    const score = all.find((b) => b.model === run.model).harnesses.find((h) => h.id === nomos.id);
    const reasoning = trials.reduce((total, r) => total + r.reasoning_tokens, 0);
    assert.deepEqual([score.successful, score.scored, score.priced, reasoning, score.cost_per_pass.toFixed(4)], expected.get(run.model));
    const rows = data.trials.filter((r) => r[at.harness] === score.order && data.models[r[at.model]].id === run.model);
    const p = manifest.prices.models[run.model];
    for (const [i, task] of data.tasks.entries()) {
      const attempts = trials.filter((t) => t.task_name.endsWith("/" + task)).sort((a, b) => Date.parse(a.started_at) - Date.parse(b.started_at));
      assert.equal(attempts.length, 4);
      for (const [k, t] of attempts.entries()) {
        const row = rows.find((r) => r[at.task] === i && r[at.attempt] === k + 1);
        assert.equal(row[at.outcome] === PASS, t.reward === 1, t.id);
        assert.equal(row[at.outcome] === INFRA, t.reward === null, t.id);
        const counts = [t.input_tokens, t.cache_tokens, t.output_tokens, t.reasoning_tokens];
        if (t.reward === null || run.incompleteUsage.includes(t.id)) {
          assert.ok(counts.every((v) => v === null), t.id);
          assert.equal(row[at.cost_usd], null, t.id);
          continue;
        }
        assert.ok(counts.every(Number.isSafeInteger), t.id);
        const cost = (t.input_tokens - t.cache_tokens) * p.input + t.cache_tokens * p.cached_input
          + (t.output_tokens + t.reasoning_tokens) * p.output;
        assert.equal(row[at.cost_usd], Math.round(cost / 100) / 10000, t.id);
      }
    }
  }
  const pooled = all.find((b) => b.all).harnesses.find((h) => h.id === nomos.id);
  assert.deepEqual([pooled.successful, pooled.scored, pooled.priced, pooled.cost_per_task.toFixed(4), pooled.cost_per_pass.toFixed(4)],
    [428, 499, 477, "0.2063", "0.2405"]);
});
