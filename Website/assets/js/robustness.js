/* =============================================================================
   robustness.js - Section 5: "Does the link survive tough tests?"

   A "coefficient plot": every row is one regression, the dot is the estimate
   and the line is its 95% interval (estimate ± 1.96 x standard error).
   If the line does not cross zero, the estimate is significant at 5%.
   Numbers: Replication/code/07_website_data.R (robustness.js in data/).
   ============================================================================= */

function initRobustness() {
  const el = id => document.getElementById(id);
  const chart = el("rob-chart");
  const specs = DATA.robustness.specs;

  const GROUPS = [
    { id: "paper", title: "Paper data (BIS), years t = 1964–2009", short: "Paper data (BIS)" },
    { id: "imf", title: "Our update: IMF data, years t = 1979–2022", short: "Our update (IMF)" },
    { id: "iv", title: "Natural experiments (IV), countries in 2002–2010", short: "Natural experiments (IV)" }
  ];

  let show = "hh";   // "hh", "firm" or "both"

  // Give every row a position on the y-axis, top to bottom, with a header per group
  const rows = [];     // {y, spec} for data rows
  const ticks = [];    // {y, text, short} for the axis labels
  let y = 0;
  for (const g of GROUPS) {
    ticks.push({ y: y, text: `<b>${g.title}</b>`, short: `<b>${g.short}</b>` });
    y -= 1;
    for (const s of specs.filter(s => s.group === g.id)) {
      rows.push({ y: y, spec: s });
      ticks.push({ y: y, text: s.label });
      y -= 1;
    }
    y -= 0.5;   // small gap between groups
  }

  function hoverText(s, b, se) {
    return `<b>${s.label}</b><br>${s.detail}<br>` +
           `Estimate: ${fmt(b, 3)} (SE ${fmt(se, 3)})<br>` +
           `95% interval: ${fmtRange(b - 1.96 * se, b + 1.96 * se, 2)}<br>` +
           `Observations: ${s.n}` + (s.group === "iv" ? " countries" : `, countries: ${s.countries}`) +
           (s.first_stage_F ? `<br>First-stage F: ${s.first_stage_F}` : "");
  }

  // One trace per debt type
  function series(which, offset) {
    const b = which === "hh" ? "b_hh" : "b_f";
    const se = which === "hh" ? "se_hh" : "se_f";
    const usable = rows.filter(r => r.spec[b] !== null);
    return {
      type: "scatter", mode: "markers",
      name: which === "hh" ? "Household debt" : "Firm debt",
      x: usable.map(r => r.spec[b]),
      y: usable.map(r => r.y + offset),
      error_x: { type: "data", array: usable.map(r => 1.96 * r.spec[se]), color: color(which === "hh" ? "--household" : "--firm"), thickness: 2, width: 0 },
      marker: { size: 10, color: color(which === "hh" ? "--household" : "--firm"), line: { color: color("--surface"), width: 2 } },
      text: usable.map(r => hoverText(r.spec, r.spec[b], r.spec[se])),
      hovertemplate: "%{text}<extra></extra>"
    };
  }

  function draw() {
    const traces = [];
    if (show !== "firm") traces.push(series("hh", show === "both" ? 0.17 : 0));
    if (show !== "hh") traces.push(series("firm", show === "both" ? -0.17 : 0));

    const main = specs[0].b_hh;   // the main result, first in the list
    const narrow = isNarrow(chart);
    Plotly.react(chart, traces, baseLayout({
      showlegend: show === "both",
      legend: { orientation: "h", x: 0, y: 1.04 },
      margin: { l: narrow ? 160 : 300, r: 16, t: 30, b: 56 },
      hovermode: "closest",
      xaxis: { title: { text: narrow ? "Coefficient, 95% interval" : "Estimated coefficient on the debt change, with 95% interval" },
               zeroline: true, zerolinewidth: 1.5 },
      yaxis: { tickvals: ticks.map(t => t.y), ticktext: ticks.map(t => (narrow && t.short ? t.short : t.text)), range: [y + 0.2, 0.8],
               showgrid: false, zeroline: false, tickfont: { size: narrow ? 10.5 : 12.5, color: color("--text") } },
      shapes: [{ type: "line", xref: "x", yref: "paper", x0: main, x1: main, y0: 0, y1: 1,
                 line: { color: color("--household"), width: 1 }, opacity: 0.6 }],
      annotations: [{ xref: "x", yref: "paper", x: main, y: 1, yanchor: "bottom", showarrow: false,
                      text: "main result", font: { size: 11, color: color("--household") } }]
    }), PLOT_CONFIG);
  }

  // Table view of the same numbers (for screen readers and for copying)
  function buildTable() {
    const cell = (b, se) => (b === null ? "" : `${fmt(b, 3)}${stars(b, se)} (${fmt(se, 3)})`);
    let html = '<table class="data"><thead><tr><th>Test</th><th>Household debt</th><th>Firm debt</th><th>Observations</th><th>Countries</th></tr></thead><tbody>';
    for (const g of GROUPS) {
      html += `<tr><th colspan="5" style="text-align:left;padding-top:10px">${g.title}</th></tr>`;
      for (const s of specs.filter(s => s.group === g.id)) {
        html += `<tr><td>${s.label}</td><td>${cell(s.b_hh, s.se_hh)}</td><td>${cell(s.b_f, s.se_f)}</td><td>${s.n}</td><td>${s.countries}</td></tr>`;
      }
    }
    html += "</tbody></table>";
    el("rob-table").innerHTML = html;
  }

  setupSegmented(el("rob-var"), v => { show = v; draw(); });
  buildTable();
  draw();
  return draw;
}
