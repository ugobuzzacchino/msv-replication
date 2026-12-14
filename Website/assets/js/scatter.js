/* =============================================================================
   scatter.js - Section 1: "Borrow today, grow less tomorrow"

   One dot = one country in one year t.
     x = change in household (or firm) debt to GDP from t-4 to t-1
     y = real GDP growth from t to t+3
   The straight line is an OLS fit through the dots that are shown.
   "Within each country" subtracts each country's average from x and y, which
   is exactly what country fixed effects do (Frisch-Waugh-Lovell theorem).
   ============================================================================= */

function initScatter() {
  const el = id => document.getElementById(id);
  const chart = el("scatter-chart");

  // Years t available in each data source
  const YEARS = { paper: [1964, 2009], imf: [1979, 2022] };

  // Everything the reader can change
  const state = { debt: "hh", view: "raw", source: "paper", region: "all",
                  from: 1964, to: 2009, highlight: "none" };

  // Turn the compact rows [country, year, d_hh, d_f, y] into objects once
  const points = {};
  for (const source of ["paper", "imf"]) {
    points[source] = DATA.scatter[source].map(r => ({ country: r[0], year: r[1], d_hh: r[2], d_f: r[3], y: r[4] }));
  }

  // The dots that pass the filters
  function currentSample() {
    return points[state.source].filter(p =>
      p.year >= state.from && p.year <= state.to &&
      (state.region === "all" || (DATA.scatter.emerging[p.country] === 1) === (state.region === "emerging"))
    );
  }

  function draw() {
    const sample = currentSample();
    const nCountries = new Set(sample.map(p => p.country)).size;
    if (sample.length < 10 || nCountries < 2) {
      Plotly.purge(chart);
      chart.innerHTML = '<p class="chart-fallback">Too few dots for this selection. Widen the years or choose more countries.</p>';
      el("scatter-readout").textContent = "";
      return;
    }
    if (chart.querySelector(".chart-fallback")) chart.innerHTML = "";

    const within = state.view === "within";
    const isHH = state.debt === "hh";
    const debtWord = isHH ? "household" : "firm";
    const groups = sample.map(p => p.country);

    // x and y, raw or relative to each country's own average
    let x = sample.map(p => (isHH ? p.d_hh : p.d_f));
    let y = sample.map(p => p.y);
    if (within) {
      x = demeanByGroup(x, groups);
      y = demeanByGroup(y, groups);
    }
    const line = olsLine(x, y);
    const xMin = Math.min(...x), xMax = Math.max(...x);

    // Text shown when the mouse is on a dot
    const hover = sample.map((p, i) =>
      `<b>${countryName(p.country)}, t = ${p.year}</b><br>` +
      `${isHH ? "Household" : "Firm"} debt ${p.year - 4}–${p.year - 1}: ${fmtSigned(isHH ? p.d_hh : p.d_f)} pp of GDP<br>` +
      `GDP growth ${p.year}–${p.year + 3}: ${fmtSigned(p.y)}%` +
      (within ? `<br><i>Relative to ${countryName(p.country)}'s average:</i><br>debt ${fmtSigned(x[i])}, growth ${fmtSigned(y[i])}` : "")
    );

    const debtColor = color(isHH ? "--household" : "--firm");
    const highlighted = sample.map((p, i) => i).filter(i => sample[i].country === state.highlight);

    const traces = [
      { // all dots
        type: "scatter", mode: "markers", x: x, y: y, text: hover,
        hovertemplate: "%{text}<extra></extra>",
        marker: { size: 7, color: debtColor, opacity: state.highlight === "none" ? 0.55 : 0.22 }
      },
      { // the fitted line
        type: "scatter", mode: "lines",
        x: [xMin, xMax], y: [line.intercept + line.slope * xMin, line.intercept + line.slope * xMax],
        line: { color: color("--text"), width: 2.5 }, hoverinfo: "skip"
      }
    ];
    if (highlighted.length > 0) {
      traces.push({ // the highlighted country, labelled with its years
        type: "scatter", mode: "markers+text",
        x: highlighted.map(i => x[i]), y: highlighted.map(i => y[i]),
        text: highlighted.map(i => String(sample[i].year)),
        hovertext: highlighted.map(i => hover[i]),
        hovertemplate: "%{hovertext}<extra></extra>",
        textposition: "top center", textfont: { size: 11, color: color("--text") },
        marker: { size: 10, color: debtColor, line: { color: color("--highlight"), width: 2 } }
      });
    }

    const narrow = isNarrow(chart);
    const xTitle = narrow
      ? `${isHH ? "Household" : "Firm"} debt change${within ? " vs average" : ""} (pp of GDP)`
      : within
        ? `Change in ${debtWord} debt, t−4 to t−1, minus the country's average (pp of GDP)`
        : `Change in ${debtWord} debt to GDP, t−4 to t−1 (pp of GDP)`;
    const yTitle = narrow
      ? `Growth t to t+3${within ? " vs average" : ""} (%)`
      : within ? "GDP growth t to t+3, minus the country's average (%)" : "GDP growth, t to t+3 (%)";

    Plotly.react(chart, traces, baseLayout({
      xaxis: { title: { text: xTitle } },
      yaxis: { title: { text: yTitle } },
      hovermode: "closest"
    }), PLOT_CONFIG);

    // Read-out under the chart
    const effect = line.slope * 10;
    const direction = effect < 0 ? "lower" : "higher";
    const years = `${Math.min(...sample.map(p => p.year))}–${Math.max(...sample.map(p => p.year))}`;
    el("scatter-readout").innerHTML =
      `Slope <strong>${fmt(line.slope, 3)}</strong>: 10 points more ${debtWord} debt → ` +
      `<strong>${fmt(Math.abs(effect), 1)} points ${direction}</strong> growth over the next three years` +
      (within ? " (each country against its own average). " : ". ") +
      `<span class="note">${sample.length} dots, ${nCountries} countries, t = ${years}.</span>`;
  }

  // ---- Wire the controls -------------------------------------------------------
  setupSegmented(el("scatter-debt"), v => { state.debt = v; draw(); });
  setupSegmented(el("scatter-view"), v => { state.view = v; draw(); });
  setupSegmented(el("scatter-source"), v => {
    state.source = v;
    [state.from, state.to] = YEARS[v];
    setYearSliders();
    draw();
  });
  el("scatter-region").addEventListener("change", e => { state.region = e.target.value; draw(); });
  el("scatter-highlight").addEventListener("change", e => { state.highlight = e.target.value; draw(); });

  // Two sliders for the first and last year; they cannot cross
  function setYearSliders() {
    const [lo, hi] = YEARS[state.source];
    for (const id of ["scatter-from", "scatter-to"]) { el(id).min = lo; el(id).max = hi; }
    el("scatter-from").value = state.from;
    el("scatter-to").value = state.to;
    el("scatter-from-out").textContent = state.from;
    el("scatter-to-out").textContent = state.to;
  }
  el("scatter-from").addEventListener("input", e => {
    state.from = Math.min(Number(e.target.value), state.to);
    setYearSliders(); draw();
  });
  el("scatter-to").addEventListener("input", e => {
    state.to = Math.max(Number(e.target.value), state.from);
    setYearSliders(); draw();
  });

  // Country menu, sorted by name
  const codes = Object.keys(DATA.scatter.names).sort((a, b) => countryName(a).localeCompare(countryName(b)));
  fillSelect(el("scatter-highlight"), [{ value: "none", label: "None" }].concat(codes.map(c => ({ value: c, label: countryName(c) }))), "none");

  setYearSliders();
  draw();
  return draw;   // returned so main.js can redraw when the colour theme changes
}
