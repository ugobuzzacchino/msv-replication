/* =============================================================================
   whatif.js - Section 3: "What would a borrowing boom mean?"

   Prediction = coefficient x size of the debt rise.
   95% interval = (coefficient ± 1.96 x standard error) x size of the debt rise.
   With country fixed effects, the prediction is a gap to the country's normal
   growth, not a forecast of the growth level.
   ============================================================================= */

function initWhatIf() {
  const el = id => document.getElementById(id);
  const chart = el("whatif-chart");
  const lenses = DATA.whatif.lenses;          // three estimates, main first
  const episodes = DATA.whatif.episodes;      // real debt booms for the buttons
  const SLIDER_MAX = 40;

  let rise = 10;            // debt rise in percentage points of GDP
  let episode = null;       // the episode button that is active, if any

  // Fixed axis, so the bars visibly grow when the slider moves
  const xMin = Math.min(...lenses.map(l => (l.b - 1.96 * l.se) * SLIDER_MAX)) * 1.05;

  function draw() {
    const predicted = lenses.map(l => l.b * rise);
    const margin = lenses.map(l => 1.96 * l.se * rise);
    const narrow = isNarrow(chart);
    const labels = lenses.map(l => (narrow ? `<b>${l.label}</b>` : `<b>${l.label}</b><br><span style="font-size:11px">${l.detail}</span>`));

    // Bars from top to bottom in the order of `lenses`, so reverse for Plotly
    const rev = a => a.slice().reverse();
    Plotly.react(chart, [{
      type: "bar", orientation: "h",
      x: rev(predicted), y: rev(labels),
      error_x: { type: "data", array: rev(margin), color: color("--text-2"), thickness: 1.5, width: 6 },
      marker: { color: rev(lenses.map((l, i) => (i === 0 ? color("--household") : color("--neutral")))) },
      hoverlabel: { align: "left" },
      customdata: rev(lenses.map((l, i) => [fmt(l.b, 3), fmt(l.se, 3), fmtRange(predicted[i] - margin[i], predicted[i] + margin[i], 1), l.n])),
      hovertemplate: "Coefficient %{customdata[0]} (SE %{customdata[1]})<br>" +
                     "Predicted gap: %{x:.1f} points<br>95% interval: %{customdata[2]}<br>" +
                     "Observations: %{customdata[3]}<extra></extra>"
    }], baseLayout({
      margin: { l: narrow ? 120 : 210, r: 16, t: 10, b: 56 },
      xaxis: { title: { text: narrow ? "Gap to normal growth (pp)" : "Growth over the next 3 years compared with normal (percentage points)" },
               range: [xMin, 1], zeroline: true },
      yaxis: { tickfont: { size: 13, color: color("--text") }, gridcolor: "rgba(0,0,0,0)" },
      bargap: 0.5,
      // The value of each bar, written just beyond the end of its interval line
      annotations: lenses.map((l, i) => ({
        x: predicted[i] - margin[i], y: labels[i], xanchor: "right", xshift: -6,
        text: fmt(predicted[i], 1), showarrow: false, font: { size: 13, color: color("--text") }
      }))
    }), PLOT_CONFIG);

    // Read-out in words, for the main estimate
    const main = lenses[0];
    const lo = (main.b - 1.96 * main.se) * rise, hi = (main.b + 1.96 * main.se) * rise;
    el("whatif-value").textContent = fmt(rise, 1);
    el("whatif-readout").innerHTML =
      `Main estimate: growth <strong>${fmt(Math.abs(main.b * rise), 1)} points below normal</strong> over three years ` +
      `(95% interval: ${fmt(Math.abs(hi), 1)} to ${fmt(Math.abs(lo), 1)}), about ${fmt(Math.abs(main.b * rise) / 3, 1)} per year. ` +
      `<span class="note">Average three-year growth in the data: ${fmt(DATA.whatif.mean_y, 1)}%.</span>`;

    // What really happened in the chosen episode
    if (episode) {
      const t = episode.year;
      el("whatif-episode").innerHTML =
        `<strong>${episode.name}:</strong> debt ${fmtSigned(episode.d_hh)} points (${t - 4}–${t - 1}) → ` +
        `actual growth ${t}–${t + 3}: <strong>${fmtSigned(episode.y)}%</strong>.`;
    } else {
      el("whatif-episode").textContent = "";
    }
  }

  // Slider: moving it by hand ends the episode view
  el("whatif-slider").max = SLIDER_MAX;
  el("whatif-slider").value = rise;
  el("whatif-slider").addEventListener("input", e => {
    rise = Number(e.target.value);
    episode = null;
    buttons.forEach(b => b.setAttribute("aria-pressed", "false"));
    draw();
  });

  // One button per real episode
  const box = el("whatif-episodes");
  const buttons = episodes.map(ep => {
    const b = document.createElement("button");
    b.className = "btn";
    b.type = "button";
    b.setAttribute("aria-pressed", "false");
    b.textContent = `${ep.name} ${ep.year - 4}–${String(ep.year - 1).slice(2)}: ${fmtSigned(ep.d_hh)}`;
    b.addEventListener("click", () => {
      episode = ep;
      rise = Math.min(ep.d_hh, SLIDER_MAX);
      el("whatif-slider").value = rise;
      buttons.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      draw();
    });
    box.appendChild(b);
    return b;
  });

  draw();
  return draw;
}
