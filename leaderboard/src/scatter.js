const COST_TICKS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100];
const FINE_COST_TICKS = [0.01, 0.1, 1, 10].flatMap((d) => [1, 1.5, 2, 3, 4, 5, 6, 7, 8].map((k) => +(d * k).toPrecision(2)));
/* Cost ticks kept inside the plot; a range between two 1-2-5 ticks takes finer steps. */
function costTicks(xMin, xMax) {
  const at = (x) => 8 + (Math.log(x / xMin) / Math.log(xMax / xMin)) * 84, inside = (x) => at(x) >= 0 && at(x) <= 100;
  const ticks = COST_TICKS.filter((x) => x >= xMin * 0.9 && x <= xMax * 1.1 && inside(x));
  return ticks.length ? ticks : FINE_COST_TICKS.filter(inside);
}
export const AXES = { cost: { key: "cost_per_task", label: "Average cost per task" }, time: { key: "time_per_task", label: "Average time per task" } };
export function scatterModel(harnesses, metric) {
  const rows = harnesses.filter((h) => metric === "cost" ? h.cost_per_task != null : h.time_per_task > 0);
  const x = (h) => h[AXES[metric].key], y = (h) => h.pass_rate;
  const xs = rows.map(x), ys = rows.map(y);
  let xMin = Math.min(...xs), xMax = Math.max(...xs), yMin = Math.min(...ys), yMax = Math.max(...ys);
  /* A board of one harness (or of equal values) still gets axes to read its point against. */
  if (xMin === xMax) [xMin, xMax] = metric === "cost" ? [xMin / 2, xMax * 2] : [xMin / 2, xMax * 1.5];
  if (yMin === yMax) [yMin, yMax] = [Math.max(0, yMin - 0.1), Math.min(1, yMax + 0.1)];
  const norm = (val, lo, hi) => (hi === lo ? 50 : 8 + ((val - lo) / (hi - lo)) * 84);
  // A free model needs a linear scale. A log scale cannot include zero.
  const logCost = metric === "cost" && xMin > 0;
  const xPos = (val) => (logCost ? 8 + (Math.log(val / xMin) / Math.log(xMax / xMin)) * 84 : norm(val, xMin, xMax));
  const frontier = rows.filter((h) => !rows.some((c) => x(c) <= x(h) && y(c) >= y(h) && (x(c) < x(h) || y(c) > y(h)))).sort((a, b) => x(a) - x(b));
  const yTicks = Array.from({ length: 4 }, (_, i) => yMin + ((yMax - yMin) * i) / 3);
  const xTicks = xMin === xMax ? [xMin] : logCost ? costTicks(xMin, xMax) : Array.from({ length: 4 }, (_, i) => xMin + ((xMax - xMin) * i) / 3);
  return { rows, x, y, xPos, yPos: (h) => norm(y(h), yMin, yMax), yTickPos: (t) => norm(t, yMin, yMax), frontier, xTicks, yTicks };
}
