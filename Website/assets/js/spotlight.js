/* =============================================================================
   spotlight.js - Section 4: "Country stories"

   Top panel   : household and firm debt to GDP (%) over time
   Bottom panel: real GDP growth (%) in each year
   For a chosen year t, the orange area marks the debt build-up from t-4 to t-1
   and the dark bars mark the three years of growth that follow (t to t+3).
   Those two numbers are exactly one dot of the scatter plot in Section 1.
   ============================================================================= */

function initSpotlight() {
  const el = id => document.getElementById(id);
  const chart = el("spot-chart");

  const state = { country: "ESP", source: "paper", year: null };

  // The country's dots (years with both numbers) in the chosen data source
  function dots() {
    return DATA.countries[state.country][state.source].dots;
  }

  // Default year: the country's largest household-debt build-up
  function defaultYear() {
    const d = dots();
    let best = 0;
    d.d_hh.forEach((v, i) => { if (v > d.d_hh[best]) best = i; });
    return d.year[best];
  }

  function setSlider() {
    const d = dots();
    const slider = el("spot-year");
    slider.disabled = d.year.length === 0;
    if (d.year.length === 0) { state.year = null; return; }
    slider.min = d.year[0];
    slider.max = d.year[d.year.length - 1];
    if (state.year === null || !d.year.includes(state.year)) state.year = defaultYear();
    slider.value = state.year;
  }

  function draw() {
    const c = DATA.countries[state.country];
    const s = c[state.source];
    const t = state.year;
    const d = dots();
    const i = d.year.indexOf(t);

    // Bars inside the "next three years" window (t+1, t+2, t+3) are dark
    const inWindow = yr => t !== null && yr >= t + 1 && yr <= t + 3;
    const barColors = s.year.map(yr => (inWindow(yr) ? color("--text-2") : color("--grid")));
    const barLine = s.year.map(yr => (inWindow(yr) ? color("--text-2") : color("--neutral")));

    const traces = [
      { type: "scatter", mode: "lines", name: "Household debt", x: s.year, y: s.hh,
        line: { color: color("--household"), width: 2.5 }, xaxis: "x", yaxis: "y",
        hovertemplate: "Household debt: %{y:.1f}% of GDP<extra></extra>", connectgaps: false },
      { type: "scatter", mode: "lines", name: "Firm debt", x: s.year, y: s.firm,
        line: { color: color("--firm"), width: 2 }, xaxis: "x", yaxis: "y",
        hovertemplate: "Firm debt: %{y:.1f}% of GDP<extra></extra>", connectgaps: false },
      { type: "bar", name: "GDP growth", x: s.year, y: s.growth, xaxis: "x2", yaxis: "y2",
        marker: { color: barColors, line: { color: barLine, width: 1 } },
        hovertemplate: "GDP growth: %{y:.1f}%<extra></extra>" }
    ];

    // Mark the debt level at t-4 and t-1 with dots on the household line
    const shapes = [], annotations = [];
    if (t !== null) {
      const at = yr => s.hh[s.year.indexOf(yr)];
      traces.push({ type: "scatter", mode: "markers", x: [t - 4, t - 1], y: [at(t - 4), at(t - 1)],
        marker: { size: 9, color: color("--household"), line: { color: color("--surface"), width: 2 } },
        xaxis: "x", yaxis: "y", hoverinfo: "skip", showlegend: false });
      shapes.push(
        { type: "rect", xref: "x", yref: "y domain", x0: t - 4, x1: t - 1, y0: 0, y1: 1,
          fillcolor: color("--household-soft"), line: { width: 0 }, layer: "below" },
        { type: "rect", xref: "x2", yref: "y2 domain", x0: t + 0.5, x1: t + 3.5, y0: 0, y1: 1,
          fillcolor: color("--surface-2"), line: { width: 0 }, layer: "below" }
      );
      annotations.push(
        { xref: "x", yref: "y domain", x: (2 * t - 5) / 2, y: 1.0, yanchor: "bottom", showarrow: false,
          text: "debt build-up", font: { size: 12, color: color("--household") } },
        { xref: "x2", yref: "y2 domain", x: t + 2, y: 1.0, yanchor: "bottom", showarrow: false,
          text: "next 3 years", font: { size: 12, color: color("--text-2") } }
      );
    }

    const xRange = [1959.5, state.source === "paper" ? 2012.5 : 2025.5];
    Plotly.react(chart, traces, baseLayout({
      showlegend: true,
      legend: { orientation: "h", x: 0, y: 1.12, font: { size: 13 } },
      margin: { l: 64, r: 20, t: 40, b: 40 },
      hovermode: "x unified",
      xaxis: { anchor: "y", range: xRange, showticklabels: false },
      xaxis2: { anchor: "y2", range: xRange, matches: "x" },
      yaxis: { domain: [0.5, 1], title: { text: "Debt, % of GDP" }, rangemode: "tozero" },
      yaxis2: { domain: [0, 0.38], title: { text: "GDP growth, %" } },
      shapes: shapes, annotations: annotations, bargap: 0.25
    }), PLOT_CONFIG);

    // Read-out in words
    el("spot-year-out").textContent = t === null ? "–" : t;
    if (i < 0) {
      el("spot-readout").textContent = `No complete year for ${c.name} in this data source.`;
      return;
    }
    el("spot-readout").innerHTML =
      `<strong>${c.name}, t = ${t}:</strong> household debt <strong>${fmtSigned(d.d_hh[i])} points</strong> (${t - 4}–${t - 1}) → ` +
      `growth <strong>${fmtSigned(d.y[i])}%</strong> (${t}–${t + 3}). ` +
      `<span class="note">This is one dot of Section 1.</span>`;
  }

  // ---- Controls ----------------------------------------------------------------
  const codes = Object.keys(DATA.countries).sort((a, b) => DATA.countries[a].name.localeCompare(DATA.countries[b].name));
  fillSelect(el("spot-country"), codes.map(code => ({ value: code, label: DATA.countries[code].name })), state.country);
  el("spot-country").addEventListener("change", e => { state.country = e.target.value; state.year = null; setSlider(); draw(); });
  setupSegmented(el("spot-source"), v => { state.source = v; setSlider(); draw(); });
  el("spot-year").addEventListener("input", e => {
    // Jump to the nearest year that has data (a few countries have gaps)
    const wanted = Number(e.target.value);
    state.year = dots().year.reduce((best, yr) => (Math.abs(yr - wanted) < Math.abs(best - wanted) ? yr : best));
    draw();
  });
  el("spot-max").addEventListener("click", () => { state.year = defaultYear(); setSlider(); draw(); });

  setSlider();
  draw();
  return draw;
}
