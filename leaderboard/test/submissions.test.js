import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { agentUsage, attemptCount, codeGraffUsage, firstGraded, flyworkUsage, jobConfig, liteTrials, lyraUsage, runtaTrials } from "../scripts/submission-utils.mjs";
import { boards, INFRA, LITE, PASS, TIMEOUT, TRIAL_FIELDS } from "../src/lite.js";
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

test("withdrawn PR #69 appears only in the unranked list", () => {
  const pr = "https://github.com/frontier-harness-eval/arena/pull/69";
  const entry = reviewData(all, manifest).unranked.find((r) => r.sources.includes(pr));
  assert.equal(entry?.status, "Withdrawn");
  assert.match(entry.reason, /1214/);
  assert.ok(!data.harnesses.some((h) => h.submissions?.some((s) => s.pr === pr)));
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
  assert.deepEqual(counts(latest, "tunc-cli"), [96, 99]);
  assert.deepEqual(counts(latest, "pawch-agent"), [92, 100]);
  assert.equal(entries(latest).find((h) => h.id === "pawch-agent").priced, 99);
  assert.deepEqual(counts(latest, "angelx"), [91, 100]);
  assert.deepEqual(counts(prior, "angelx"), [92, 100]);
  assert.deepEqual(counts("all", "angelx"), [446, 499]);
  assert.deepEqual(counts(latest, "hya"), [89, 100]);
  assert.deepEqual(counts(prior, "hya"), [91, 100]);
  assert.deepEqual(counts("all", "hya"), [450, 498]);
  assert.deepEqual(counts(prior, "tunc-cli"), [98, 100]);
  assert.deepEqual(counts("all", "tunc-cli"), [465, 499]);
  assert.deepEqual(counts(prior, "dwoagent"), [92, 100]);
  assert.ok(!entries(latest).some((h) => h.id === "dwoagent"));
  assert.deepEqual(counts(prior, "flywork"), [90, 100]);
  assert.deepEqual(counts("all", "flywork"), [415, 500]);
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

test("yoyo keeps all graded errors, prices complete records and counts the two passing Stockfish trials once", () => {
  const run = manifest.harnesses.find((h) => h.id === "yoyo").runs[0];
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
  const entries = all.flatMap((b) => b.harnesses.filter((h) => h.id === "yoyo").map((h) => [b.model, h.priced, h.successful, h.scored]));
  assert.deepEqual(entries, [["deepseek-v4.1-flash-1017", 89, 82, 100]]);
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

test("AReaL-Harness keeps the first Harbor grades and complete usage separate by model", () => {
  const runs = reviewData(all, manifest).groups.flatMap((g) => g.rows).filter((r) => r.h.id === "areal-harness");
  const models = all.filter((b) => b.harnesses.some((h) => h.id === "areal-harness")).map((b) => b.model);
  assert.deepEqual(models.sort(), ["deepseek-v4.1-flash-1214", "kimi-k3"]);
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  for (const { model, issue, total, passes, timeouts, usage } of [
    { model: "kimi-k3", issue: 131, total: 93, timeouts: ["pytorch-model-cli"],
      passes: { "pytorch-model-cli": 3, "portfolio-optimization": 3, "dna-insert": 2, "video-processing": 1 },
      usage: [35302292, 30048256, 25119, "44.1814"] },
    { model: "deepseek-v4.1-flash-1214", issue: 132, total: 95, timeouts: [],
      passes: { "pytorch-model-cli": 1, "portfolio-optimization": 3, "chess-best-move": 3 },
      usage: [70433051, 53765376, 31516, "7.8494"] },
  ]) {
    const { run, score, raw, flags } = runs.find((r) => r.run.pr.endsWith("/" + issue));
    assert.equal(run.model, model);
    if (issue === 132) assert.deepEqual([run.price.input, run.price.cached_input, run.price.output], [0.3, 0.006, 1.2]);
    assert.deepEqual([raw, score.successful, score.scored, score.priced, flags.length], [total, total, 100, 100, 0]);
    const rows = data.trials.filter((t) => t[at.harness] === score.order && data.models[t[at.model]].id === model);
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

test("December 25 scores include only the current submission for each model", () => {
  const { groups, unranked } = reviewData(all, manifest);
  const current = Object.fromEntries(groups.flatMap((g) => g.rows).filter((r) => +r.run.pr.split("/").at(-1) > 75)
    .map((r) => [r.run.pr.split("/").at(-1), [r.score.successful, r.score.scored]]));
  assert.deepEqual(current, {
    76: [90, 100], 78: [83, 100], 79: [90, 99], 80: [83, 100], 81: [91, 100],
    82: [92, 100], 83: [91, 100],
    84: [90, 100], 85: [82, 100],
    90: [92, 100], 91: [93, 99], 92: [84, 100], 93: [97, 99], 94: [89, 100],
    95: [89, 100], 97: [91, 100], 98: [91, 99], 99: [96, 100], 100: [89, 100], 102: [98, 100],
    104: [83, 100], 106: [93, 99], 107: [95, 99], 108: [93, 100], 110: [83, 100], 111: [88, 100], 114: [92, 100],
    112: [98, 100], 115: [22, 25], 118: [82, 100], 119: [24, 25], 120: [91, 100],
    123: [95, 100], 124: [85, 100], 125: [94, 100], 126: [92, 100], 127: [90, 100], 128: [93, 100], 129: [70, 100],
    131: [93, 100], 132: [95, 100],
  });
  for (const [status, ids] of Object.entries({
    Superseded: [33, 40, 54, 56, 86, 87, 88, 89, 96, 103, 116, 117], Withdrawn: [65, 77], Closed: [101, 113, 121],
  })) {
    for (const n of ids) assert.equal(unranked.find((r) => r.sources.some((s) => s.endsWith("/" + n)))?.status, status);
  }
  const pooled = all.find((b) => b.all).harnesses.map((h) => h.id);
  for (const id of ["arcus", "hya", "suzent", "tunc-cli", "flywork", "agh"]) assert.ok(pooled.includes(id));
  assert.ok(!pooled.includes("dwoagent"));
  assert.equal(reviewHTML(all, manifest, "../").match(/Second model/g)?.length, 3);
});

test("review accounts for every submission through #132 once, matching per-model verifier and adjusted counts", () => {
  const { groups, unranked } = reviewData(all, manifest);
  const rows = groups.flatMap((g) => g.rows);
  const links = [...rows.map((r) => r.run.pr), ...unranked.flatMap((r) => r.sources)];
  const last = 132;
  const ids = links.map((link) => Number(link.split("/").at(-1))).filter((n) => n <= last);
  const other = [23, 42, 55, 61, 66, 67, 68, 71, 75, 105, 109, 122, 130];
  assert.deepEqual(ids.sort((a, b) => a - b), Array.from({ length: last }, (_, i) => i + 1).filter((i) => !other.includes(i)));
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  const html = reviewHTML(all, manifest, "../");
  assert.match(html, /id="source-56"/);
  assert.match(html, /id="source-46"/);
  assert.match(html, /id="source-65"/);
  assert.match(html, /separate counts for reasoning tokens/);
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
