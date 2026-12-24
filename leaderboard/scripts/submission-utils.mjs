/* Hub renders larger configuration files as length-prefixed text and shorter
   files inline in the download control. Both encode the same job config. */
export function jobConfig(payload) {
  const inline = /"text":("(?:[^"\\]|\\.)*"),"filename":"config\.json"/g;
  for (const [, value] of payload.matchAll(inline)) {
    const text = JSON.parse(value);
    if (text.startsWith("{")) return JSON.parse(text);
  }
  for (const m of payload.matchAll(/:T([0-9a-f]+),(?=\{\n)/g)) {
    const at = m.index + m[0].length, bytes = parseInt(m[1], 16);
    const text = Buffer.from(payload.slice(at, at + bytes)).subarray(0, bytes).toString();
    const config = JSON.parse(text);
    if (config.datasets && attemptCount(config)) return config;
  }
}

export const attemptCount = (config) => config.n_attempts ?? config.n_samples;

/* Some Runta adapters leave all three usage fields empty in result.json.
   ATIF includes cache reads in prompt tokens. Flywork's event log separates them. */
export function agentUsage(trajectory, model) {
  if (trajectory?.agent?.model_name != null && trajectory.agent.model_name !== model) throw new Error("Trajectory model mismatch");
  const m = trajectory.final_metrics;
  const counts = [m?.total_prompt_tokens, m?.total_cached_tokens, m?.total_completion_tokens];
  if (!counts.every((n) => Number.isSafeInteger(n) && n >= 0) || counts[1] > counts[0]) {
    throw new Error("Invalid agent token totals");
  }
  const [input_tokens, cache_tokens, output_tokens] = counts;
  return { input_tokens, cache_tokens, output_tokens };
}

/* CodeGraff records usage by model in result.json and by turn in the trajectory. */
export function codeGraffUsage(trajectory, model, usage) {
  const { agent, steps } = trajectory;
  if (agent?.name !== "graff" || !agent.version || agent.model_name !== model ||
      !usage?.[model] || Object.keys(usage).length !== 1) {
    throw new Error("CodeGraff agent or model mismatch");
  }
  const turns = steps.filter((s) => s.source === "agent");
  let input = 0, cached = 0, output = 0;
  for (const { model_name, metrics: m } of turns) {
    const counts = [m?.prompt_tokens, m?.cached_tokens ?? 0, m?.completion_tokens];
    if (model_name !== model || !counts.every((n) => Number.isSafeInteger(n) && n >= 0) || counts[1] > counts[0]) {
      throw new Error("Invalid CodeGraff turn");
    }
    input += m.prompt_tokens;
    cached += m.cached_tokens ?? 0;
    output += m.completion_tokens;
  }
  const reported = usage[model];
  if (!turns.length || input !== reported.n_input_tokens || cached !== reported.n_cache_tokens || output !== reported.n_output_tokens) {
    throw new Error("CodeGraff token totals differ");
  }
  return { input_tokens: input, cache_tokens: cached, output_tokens: output, agent_version: agent.version };
}

/* Lyra publishes token_usage.json inside each reviewed agent archive.
   Its input total already includes cache hits. */
export function lyraUsage(report, trial, model) {
  if (!report || report.trial !== trial || report.model !== model || !Array.isArray(report.models) ||
      report.models.length !== 1 || report.models[0] !== model || typeof report.model_version !== "string" || !report.model_version.trim()) {
    throw new Error("Lyra trial or model mismatch");
  }
  const { input_tokens, cached_input_tokens: cache_tokens, output_tokens, requests, model_version } = report;
  if (![input_tokens, cache_tokens, output_tokens, requests].every((n) => Number.isSafeInteger(n) && n >= 0) ||
      !requests || !input_tokens || cache_tokens > input_tokens || report.aborted_requests !== 0) {
    throw new Error("Invalid or incomplete Lyra token totals");
  }
  return { input_tokens, cache_tokens, output_tokens, requests, model_version };
}

export function flyworkUsage(log) {
  const turns = new Set();
  let started = 0, last;
  let input_tokens = 0, cache_tokens = 0, output_tokens = 0;
  for (const line of log.split("\n")) {
    if (!line.trim()) continue;
    let event;
    try {
      event = JSON.parse(line);
    } catch {
      // A truncated event stream cannot establish the total cost.
      return null;
    }
    if (typeof event?.type !== "string") return null;
    const { type, turn } = event;
    last = type;
    if (type === "turn_started") started++;
    if (type !== "turn_completed") continue;
    const u = turn.usage;
    if (turn.turn_index == null || turns.has(turn.turn_index) ||
        ![u?.input_tokens, u?.cache_read_tokens, u?.output_tokens].every((n) => Number.isSafeInteger(n) && n >= 0) ||
        u.cache_creation_tokens || u.input_tokens + u.cache_read_tokens + u.output_tokens !== u.total_tokens) {
      throw new Error("Invalid Flywork turn usage");
    }
    turns.add(turn.turn_index);
    input_tokens += u.input_tokens + u.cache_read_tokens;
    cache_tokens += u.cache_read_tokens;
    output_tokens += u.output_tokens;
  }
  if (!turns.size || started !== turns.size || last !== "run_completed") return null;
  return { input_tokens, cache_tokens, output_tokens };
}

/* Newer Runta dashboards return the first slice again if the cursor is omitted. */
export async function runtaTrials(get) {
  const trials = [], ids = new Set();
  let cursor = "", total;
  for (let page = 1; ; page++) {
    const d = await get(`/trials?page=${page}&page_size=100${cursor}`);
    total ??= d.total;
    for (const t of d.items) {
      if (!t.id || ids.has(t.id)) throw new Error(`Invalid or repeated trial ID on page ${page}`);
      ids.add(t.id);
      trials.push(t);
    }
    if (page >= d.total_pages) break;
    cursor = d.next_cursor == null ? "" : "&cursor=" + encodeURIComponent(d.next_cursor);
  }
  if (trials.length !== total) throw new Error(`Received ${trials.length} of ${total} trials`);
  return trials;
}

/* Full benchmark jobs can supply Lite trials only when the task content matches. */
export function liteTrials(config, trials, digests) {
  const names = (config.datasets || []).map((d) => d.name);
  if (names.length === 1 && names[0]?.split("/").pop() === "frontier-harness-eval-lite") return trials;
  if (names.length !== 1 || names[0] !== "frontier-harness-eval/frontier-harness-eval") {
    throw new Error("Expected the Arena Lite or full dataset");
  }
  const selected = trials.filter((t) => {
    const task = t.task_name.split("/").pop();
    if (!Object.hasOwn(digests, task)) return false;
    if (t.task_digest !== digests[task]) throw new Error(`Lite task digest mismatch for ${task}`);
    return true;
  });
  const ids = new Set(selected.map((t) => t.id));
  if (ids.size !== selected.length || ids.has(undefined)) throw new Error("Invalid or repeated Lite trial ID");
  for (const task of Object.keys(digests)) {
    const count = selected.filter((t) => t.task_name.split("/").pop() === task).length;
    if (count !== attemptCount(config)) throw new Error(`Unexpected attempt count for ${task}`);
  }
  return selected;
}

/* A retry can replace an ungraded infrastructure error. Once the verifier
   returned a grade, use that rollout's ID, grade, usage and time together. */
export function firstGraded(trial) {
  const original = [trial, ...(trial.replaced || [])]
    .filter((r) => r.reward != null)
    .sort((a, b) => Date.parse(a.started_at) - Date.parse(b.started_at))[0];
  if (!original || original === trial) return trial;
  for (const field of ["input_tokens", "output_tokens", "cache_tokens"]) {
    if (!(field in original)) throw new Error(`${original.id}: re-snapshot to recover original usage`);
  }
  return { ...trial, ...original };
}
