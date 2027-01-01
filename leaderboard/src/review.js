import { esc, int, pct, usd } from "./format.js";

/* Reuse the scored model boards. A submitted job only appears once, even
   when both a PR and an issue linked to it. */
export function reviewData(boards, manifest) {
  const groups = boards.filter((b) => !b.all).map(({ model, label }) => ({ model, label, rows: [] }));
  const unranked = [...(manifest.unranked || [])];
  for (const h of manifest.harnesses) {
    for (const run of h.runs) {
      if (run.excluded) {
        unranked.push({ sources: [run.pr], harness: h.label, status: "Superseded", reason: run.excluded, flags: run.flags, run });
        continue;
      }
      const board = boards.find((b) => b.model === run.model);
      const score = board?.harnesses.find((s) => s.id === h.id);
      if (!score) throw new Error(`Missing score for ${h.label} on ${run.model}`);
      const flags = run.flags || [];
      const group = groups.find((g) => g.model === run.model);
      group.rows.push({ h, run, flags, score, raw: score.successful + flags.length });
    }
  }
  for (const g of groups) g.rows.sort((a, b) => b.score.pass_rate - a.score.pass_rate || a.h.label.localeCompare(b.h.label));
  groups.sort((a, b) => b.rows.length - a.rows.length);
  return { groups, unranked };
}

const source = (href, label = "#" + href.split("/").at(-1)) =>
  `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;

const penalty = (f) => f.flag === 1 ? "Online lookup" : f.category === "model" ? "Second model" : "Chess engine";
const trialList = (flags) => `<ol>${flags.map((f) => {
  const grade = f.reward === 0 ? " · Already failed" : f.reward === 1 ? " · Pass scored zero" : "";
  return `<li><strong>${esc(f.task)}</strong> · ${penalty(f)}${grade} · <code>${esc(f.trial)}</code><br>${esc(f.reason)}</li>`;
}).join("")}</ol>`;

const jobLinks = (run, root) => source(run.job, "Public job")
  + (run.snapshot ? " · " + source(root + "data/" + run.snapshot, "Saved snapshot") : "");

const referenceHTML = (ref, root) => ref
  ? `<p><strong>Unranked reference · ${int(ref.passed)}/${int(ref.scored)}</strong> · ${jobLinks(ref, root)}<br>${esc(ref.note)}</p>`
  : "";

function runHTML({ h, run, score, raw, flags }, root) {
  const number = run.pr.split("/").at(-1);
  const id = "run-" + number;
  const mark = h.logo ? `<img alt="" src="${root}static/${esc(h.logo)}">` : `<b style="background:${esc(h.color)}">${esc(h.label[0].toUpperCase())}</b>`;
  return `<tr>
    <th scope="row"><button aria-expanded="false" aria-controls="${id}"><span class="review-mark" aria-hidden="true">${mark}</span><span>${esc(h.label)}<small>${esc(run.version)}</small></span></button></th>
    <td>${raw}/${score.scored}</td><td>${flags.length ? `<strong class="deduction">−${flags.length}</strong>` : "0"}</td>
    <td>${score.successful}/${score.scored}</td><td><strong>${pct(score.pass_rate)}</strong></td>
    <td>${usd(score.cost_per_pass)}</td><td>${source(run.pr)}</td></tr>
    <tr class="run-details" id="${id}" hidden><td colspan="7">
      <p class="review-mobile">${raw}/${score.scored} verifier passes · ${usd(score.cost_per_pass)} per pass · ${source(run.pr)}</p>
      <p>${jobLinks(run, root)} · ${int(score.priced)} of ${int(score.scored)} attempts priced</p>
      ${run.boardNote || h.note ? `<p>${esc(run.boardNote || h.note)}</p>` : ""}
      ${run.note ? `<p>${esc(run.note)}</p>` : ""}
      ${flags.length ? trialList(flags) : "<p>No passes received a penalty.</p>"}
      ${run.alreadyFailed?.length ? trialList(run.alreadyFailed) : ""}
      ${referenceHTML(run.reference, root)}
      ${run.previous ? `<details id="source-${esc(number)}"><summary>Earlier job (unranked)</summary>
        <p>${esc(run.previous.reason)}</p>${trialList(run.previous.flags || [])}</details>` : ""}
    </td></tr>`;
}

export function reviewHTML(boards, manifest, root) {
  const { groups, unranked } = reviewData(boards, manifest);
  const rows = groups.flatMap((g) => g.rows), flags = rows.flatMap((r) => r.flags);
  const lookups = flags.filter((f) => f.flag === 1).length;
  const models = flags.filter((f) => f.category === "model").length;
  const total = rows.reduce((n, r) => n + r.score.scored, 0);
  const excluded = unranked.reduce((n, r) => n + r.sources.length, 0);
  return `<div class="review">
    <div class="page-head"><h1>Submission review</h1><a href="#unranked">Unranked submissions ↓</a></div>
    <section class="card review-intro">
      <p><strong>${rows.length} runs</strong> · ${manifest.harnesses.length} harnesses · ${int(total)} scored attempts</p>
      <p><strong>${flags.length} passes scored zero</strong> · ${lookups} online lookups · ${flags.length - lookups - models} engine uses · ${models} trials with a second model</p>
      <details><summary>How scoring works</summary>
        <p>An online search for the exact task, hidden tests or answers scores zero. This rule applies even if the search finds nothing. The rule excludes general documentation, package downloads and searches that the system blocks locally.</p>
        <p>Using an external chess engine such as Stockfish or Sunfish on the supplied position scores zero. This includes checking an answer. A check for an installed engine has no penalty.</p>
        <p>Each run measures one model. A trial scores zero if a second model performs part of the task, such as reading the code in the supplied image.</p>
        <p>We use the first grade for each attempt. We exclude system errors without a grade. We keep previous decisions when logs are missing.</p>
      </details>
    </section>
    <div class="review-filters"><select aria-label="Filter by model"><option value="">All models</option>${groups.map((g) => `<option value="${esc(g.model)}">${esc(g.label)}</option>`).join("")}</select>
    <label><input type="checkbox"> Penalties only</label><span>Select a harness for trial IDs and reasons.</span></div>
    <div class="review-groups">${groups.map((g) => `<section data-model="${esc(g.model)}">
      <h2><a href="${root}${encodeURIComponent(g.model)}/#quality">${esc(g.label)} ↗</a></h2>
      <div class="card review-table"><table><thead><tr><th>Harness</th><th>Verifier</th><th>Penalty</th><th>Adjusted</th><th>Pass rate</th><th>Cost / pass</th><th>GitHub</th></tr></thead>
      ${g.rows.map((r) => `<tbody data-penalty="${r.flags.length}">${runHTML(r, root)}</tbody>`).join("")}</table></div>
    </section>`).join("")}</div>
    <p class="empty-state" hidden>No matching submissions.</p>
    <section id="unranked"><h2>Unranked submissions · ${excluded} issues and PRs</h2>
    <div class="card review-table"><table class="archive"><thead><tr><th>Harness</th><th>GitHub</th><th>Status</th><th>Reason</th></tr></thead>
    <tbody>${unranked.map((r) => {
      // Keep links from earlier releases and issue replies working after a run moves to the archive.
      const anchor = r.status === "Superseded" ? ` id="run-${esc(r.sources[0].split("/").at(-1))}"` : "";
      const evidence = r.flags?.length ? `<details><summary>Trial IDs and reasons</summary>${trialList(r.flags)}</details>` : "";
      const history = r.run?.snapshot || r.run?.reference
        ? `<p>${jobLinks(r.run, root)}</p>${referenceHTML(r.run.reference, root)}` : "";
      const missing = r.missingLogs?.length ? `<details><summary>Missing action logs</summary>
        <ol>${r.missingLogs.map(({ task, trial }) => `<li>${esc(task)} · <code>${esc(trial)}</code></li>`).join("")}</ol>
        ${source(r.job, "Original job")}</details>` : "";
      return `<tr${anchor}><th scope="row">${esc(r.harness)}</th><td>${r.sources.map((url) => `<span id="source-${esc(url.split("/").at(-1))}">${source(url)}</span>`).join(" ")}</td><td>${esc(r.status)}</td><td>${esc(r.reason)}${evidence}${history}${missing}</td></tr>`;
    }).join("")}</tbody></table></div></section>
  </div>`;
}

export function mountReview(root, boards, manifest, prefix) {
  root.innerHTML = reviewHTML(boards, manifest, prefix);
  const groups = root.querySelector(".review-groups");
  groups.addEventListener("click", (event) => {
    const button = event.target.closest("button[aria-controls]");
    if (!button) return;
    const details = document.getElementById(button.getAttribute("aria-controls"));
    details.hidden = !details.hidden;
    button.setAttribute("aria-expanded", String(!details.hidden));
  });
  root.querySelector(".review-filters").addEventListener("change", () => {
    const model = root.querySelector("select").value, penalties = root.querySelector("input").checked;
    for (const group of groups.children) {
      for (const row of group.querySelectorAll("tbody")) row.hidden = penalties && row.dataset.penalty === "0";
      group.hidden = (model && group.dataset.model !== model) || !group.querySelector("tbody:not([hidden])");
    }
    root.querySelector(".empty-state").hidden = !!groups.querySelector("section:not([hidden])");
  });
  // The review loads after the browser tries to open the link target.
  const target = document.getElementById(location.hash.slice(1));
  if (target && root.contains(target)) {
    const details = target.closest(".run-details");
    if (details) {
      details.previousElementSibling.querySelector("button").click();
      // A new job can replace an unranked job in the same issue.
      if (target.matches("details")) target.open = true;
      details.previousElementSibling.scrollIntoView({ block: "center" });
    } else if (target.closest(".archive")) {
      target.closest("tr").scrollIntoView({ block: "center" });
    } else if (target.id === "unranked") target.scrollIntoView();
  }
}
