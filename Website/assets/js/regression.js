/* =============================================================================
   regression.js - Section 2: "Build your own regression"

   Nothing is estimated here. Replication/code/07_website_data.R estimated every
   combination of choices in advance; this file only looks up the result.
   The key of a result is:   source|period|region|drop|fe|firm|hp
   (the same order as in the R script). If a key is missing, R found the
   sample too small (fewer than 30 observations or 4 countries).
   ============================================================================= */

function initRegression() {
  const el = id => document.getElementById(id);

  const MAIN_KEY = "paper|all|all|none|country|1|0";   // Table 3, column 4
  const COLS = DATA.regressions.columns;                  // names of the numbers in each result

  // Year windows offered for each data source (keys used in the R script)
  const PERIODS = {
    paper: [
      { value: "all", label: "1964–2009 (all years)" },
      { value: "pre2000", label: "1964–1999" },
      { value: "from2000", label: "2000–2009" }
    ],
    imf: [
      { value: "upto2009", label: "1979–2009 (the paper's years)" },
      { value: "from2010", label: "2010–2022 (after the paper)" },
      { value: "from2010nocovid", label: "2010–2022 without COVID years" },
      { value: "all", label: "1979–2022 (all years)" }
    ]
  };

  const DEFAULT = { source: "paper", period: "all", region: "all", drop: "none",
                    feCountry: true, feYear: false, firm: true, hp: "0" };
  let state = Object.assign({}, DEFAULT);

  // Look up one result and give its numbers names: r.b_hh, r.se_hh, ...
  function lookup(key) {
    const row = DATA.regressions.results[key];
    if (!row) return null;
    const r = {};
    COLS.forEach((name, i) => { r[name] = row[i]; });
    return r;
  }

  function currentKey() {
    const fe = state.feCountry && state.feYear ? "both" : state.feCountry ? "country" : state.feYear ? "year" : "none";
    return [state.source, state.period, state.region, state.drop, fe, state.firm ? 1 : 0, state.hp].join("|");
  }

  // The cells of one column of the table, as text
  function column(r, spec) {
    const coef = (b, se) => (b === null ? "" : fmt(b, 3) + stars(b, se));
    const sePart = (b, se) => (b === null ? "" : "(" + fmt(se, 3) + ")");
    return {
      b_hh: coef(r.b_hh, r.se_hh), se_hh: sePart(r.b_hh, r.se_hh),
      b_f: coef(r.b_f, r.se_f), se_f: sePart(r.b_f, r.se_f),
      b_hp: coef(r.b_hp, r.se_hp), se_hp: sePart(r.b_hp, r.se_hp),
      ci: fmtRange(r.b_hh - 1.96 * r.se_hh, r.b_hh + 1.96 * r.se_hh, 2),
      feCountry: spec.feCountry ? "Yes" : "No",
      feYear: spec.feYear ? "Yes" : "No",
      data: spec.source === "paper" ? "Paper (BIS)" : "IMF update",
      years: r.year_min + "–" + r.year_max,
      countries: String(r.countries),
      n: String(r.n)
    };
  }

  // Rows of the table: [label, field, css class]
  const ROWS = [
    ["Household debt", "b_hh", "est"], ["", "se_hh", "se"],
    ["Firm debt", "b_f", "est"], ["", "se_f", "se"],
    ["House prices", "b_hp", "est"], ["", "se_hp", "se section-end"],
    ["95% interval (household)", "ci", "section-end"],
    ["Country fixed effects", "feCountry", ""],
    ["Year fixed effects", "feYear", ""],
    ["Data", "data", ""],
    ["Years t", "years", ""],
    ["Countries", "countries", ""],
    ["Observations", "n", ""]
  ];

  function draw() {
    const main = column(lookup(MAIN_KEY), DEFAULT);
    const result = lookup(currentKey());
    const box = el("reg-table");

    if (!result) {
      box.innerHTML = '<p class="table-message">Not enough data for this combination (R needs at least 30 observations from 4 countries). Try fewer restrictions.</p>';
      el("reg-sentence").textContent = "";
      return;
    }
    const yours = column(result, state);

    // Build the table. All text comes from our own data files and is formatted above.
    let html = '<table class="reg"><thead><tr><th></th>' +
               '<th>Paper\'s main result <span class="note">(our replication)</span></th>' +
               '<th class="col-yours">Your specification</th></tr></thead><tbody>';
    for (const [label, field, cls] of ROWS) {
      if ((field === "b_hp" || field === "se_hp") && result.b_hp === null) continue;  // only when house prices are a control
      const classes = cls.split(" ");                       // e.g. ["se", "section-end"]
      const isSE = classes.includes("se");
      const changed = !isSE && yours[field] !== main[field];  // shade cells that differ from the paper
      html += `<tr class="${classes.includes("est") ? "est" : ""} ${classes.includes("section-end") ? "section-end" : ""}">` +
              `<td>${label}</td>` +
              `<td class="${isSE ? "se" : ""}">${main[field]}</td>` +
              `<td class="col-yours ${isSE ? "se" : ""} ${changed ? "changed" : ""}">${yours[field]}</td></tr>`;
    }
    html += "</tbody></table>";
    box.innerHTML = html;

    // One sentence in plain words
    const lo = (result.b_hh - 1.96 * result.se_hh) * 10;
    const hi = (result.b_hh + 1.96 * result.se_hh) * 10;
    const significant = pValue(result.b_hh, result.se_hh) < 0.05;
    const direction = result.b_hh < 0 ? "lower" : "higher";
    el("reg-sentence").innerHTML =
      `<strong>Your version:</strong> 10 points more household debt → ` +
      `<strong>${fmt(Math.abs(result.b_hh * 10), 1)} points ${direction}</strong> growth over the next three years ` +
      `(95% interval: ${fmtRange(lo, hi, 1)}). ` +
      (significant ? "Significant at 5%." : "<strong>Not</strong> significant at 5%.");
  }

  // ---- Controls ----------------------------------------------------------------

  // The menus depend on the data source and on the region
  function refreshMenus() {
    fillSelect(el("reg-period"), PERIODS[state.source], state.period);

    // Only countries that are in the chosen region can be left out
    const codes = Object.keys(DATA.scatter.names)
      .filter(c => state.region === "all" || (DATA.scatter.emerging[c] === 1) === (state.region === "emerging"))
      .sort((a, b) => countryName(a).localeCompare(countryName(b)));
    if (state.drop !== "none" && !codes.includes(state.drop)) state.drop = "none";
    fillSelect(el("reg-drop"), [{ value: "none", label: "Keep all countries" }]
      .concat(codes.map(c => ({ value: c, label: "Without " + countryName(c) }))), state.drop);

    // House prices exist only in the paper data
    const hpAvailable = state.source === "paper";
    if (!hpAvailable) state.hp = "0";
    el("reg-hp").disabled = !hpAvailable;
    el("reg-hp").value = state.hp;
    el("reg-hp-note").hidden = hpAvailable;
  }

  function syncInputs() {
    setSegmented(el("reg-source"), state.source);
    el("reg-region").value = state.region;
    el("reg-fe-country").checked = state.feCountry;
    el("reg-fe-year").checked = state.feYear;
    el("reg-firm").checked = state.firm;
    refreshMenus();
  }

  setupSegmented(el("reg-source"), v => {
    state.source = v;
    state.period = PERIODS[v][0].value;
    refreshMenus(); draw();
  });
  el("reg-period").addEventListener("change", e => { state.period = e.target.value; draw(); });
  el("reg-region").addEventListener("change", e => { state.region = e.target.value; refreshMenus(); draw(); });
  el("reg-drop").addEventListener("change", e => { state.drop = e.target.value; draw(); });
  el("reg-fe-country").addEventListener("change", e => { state.feCountry = e.target.checked; draw(); });
  el("reg-fe-year").addEventListener("change", e => { state.feYear = e.target.checked; draw(); });
  el("reg-firm").addEventListener("change", e => { state.firm = e.target.checked; draw(); });
  el("reg-hp").addEventListener("change", e => { state.hp = e.target.value; draw(); });
  el("reg-reset").addEventListener("click", () => { state = Object.assign({}, DEFAULT); syncInputs(); draw(); });

  syncInputs();
  draw();
}
