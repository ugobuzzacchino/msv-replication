/* =============================================================================
   helpers.js - small tools used by all sections of the page

   Contents:
     - DATA            the numbers exported by Replication/code/07_website_data.R
     - color()         read a colour from the CSS variables (style.css)
     - fmt(), fmtSigned(), fmtRange()   number formatting
     - mean(), olsLine(), demeanByGroup()   the only maths done in the browser
     - pValue(), stars()                significance from a coefficient and its SE
     - baseLayout(), PLOT_CONFIG         common Plotly settings
     - setupSegmented()                  wiring for the segmented buttons
   ============================================================================= */

// All data files store their content in window.SITE_DATA (see data/*.js).
const DATA = window.SITE_DATA;

// True when a chart is narrow (phones): charts then use shorter labels
function isNarrow(element) {
  return element.clientWidth < 600;
}

// Read a CSS variable, e.g. color("--household") -> "#e8590c".
// Charts use the same colours as the page, also in dark mode.
function color(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

// ---- Number formatting -------------------------------------------------------

// Format a number with d decimals and a real minus sign (−, not -).
function fmt(x, d = 2) {
  if (x === null || x === undefined || Number.isNaN(x)) return "–";
  const s = Math.abs(x).toFixed(d);
  return (x < 0 && Number(s) !== 0 ? "−" : "") + s;
}

// Same, but always with a sign: +21.6 or −3.2
function fmtSigned(x, d = 1) {
  if (x === null || x === undefined || Number.isNaN(x)) return "–";
  return (x > 0 ? "+" : "") + fmt(x, d);
}

// "a to b" for an interval, smallest number first
function fmtRange(a, b, d = 2) {
  return fmt(Math.min(a, b), d) + " to " + fmt(Math.max(a, b), d);
}

// ---- The only statistics done in the browser ---------------------------------
// (All regression tables come from R. The browser only draws a straight line
//  through the dots of the scatter plot.)

function mean(values) {
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

// Ordinary least squares line y = a + b x through the points.
// b = Cov(x, y) / Var(x), a = mean(y) - b mean(x)
function olsLine(x, y) {
  const mx = mean(x), my = mean(y);
  let sxy = 0, sxx = 0;
  for (let i = 0; i < x.length; i++) {
    sxy += (x[i] - mx) * (y[i] - my);
    sxx += (x[i] - mx) ** 2;
  }
  const slope = sxy / sxx;
  return { slope: slope, intercept: my - slope * mx };
}

// Subtract the group mean from every value (the "within" transformation).
// Example: demeanByGroup([1, 3, 10], ["A", "A", "B"]) -> [-1, 1, 0]
function demeanByGroup(values, groups) {
  const sums = {}, counts = {};
  groups.forEach((g, i) => {
    sums[g] = (sums[g] || 0) + values[i];
    counts[g] = (counts[g] || 0) + 1;
  });
  return values.map((v, i) => v - sums[groups[i]] / counts[groups[i]]);
}

// Two-sided p-value of b / se with the normal distribution (as in the paper's
// Stata output and in our R code). erf() uses the Abramowitz-Stegun formula.
function pValue(b, se) {
  const z = Math.abs(b / se);
  const t = 1 / (1 + 0.3275911 * z / Math.SQRT2);
  const poly = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  const erf = 1 - poly * Math.exp(-(z * z) / 2);
  return 1 - erf;
}

// Stars as in our report: ** p < 0.01, * p < 0.05
function stars(b, se) {
  const p = pValue(b, se);
  return p < 0.01 ? "**" : p < 0.05 ? "*" : "";
}

// ---- Plotly defaults -----------------------------------------------------------

const PLOT_CONFIG = { displayModeBar: false, responsive: true };

// A clean layout in the page colours. Pass an object to add or override settings.
function baseLayout(extra = {}) {
  const axis = {
    gridcolor: color("--grid"),
    zerolinecolor: color("--zero"),
    zerolinewidth: 1,
    linecolor: color("--border"),
    tickfont: { color: color("--text-2"), size: 12 },
    title: { font: { color: color("--text-2"), size: 13 } },
    automargin: true
  };
  const layout = {
    paper_bgcolor: "rgba(0,0,0,0)",
    plot_bgcolor: "rgba(0,0,0,0)",
    font: { family: color("--font-text"), color: color("--text"), size: 13 },
    margin: { l: 64, r: 20, t: 20, b: 56 },
    hoverlabel: { bgcolor: color("--surface"), bordercolor: color("--border"), font: { color: color("--text"), size: 13 } },
    showlegend: false,
    xaxis: Object.assign({}, axis),
    yaxis: Object.assign({}, axis)
  };
  // Merge axis settings one level deep, so callers can set only a title
  for (const key of Object.keys(extra)) {
    if (key.startsWith("xaxis") || key.startsWith("yaxis")) {
      layout[key] = Object.assign({}, axis, layout[key] || {}, extra[key]);
    } else {
      layout[key] = extra[key];
    }
  }
  return layout;
}

// ---- Segmented buttons ---------------------------------------------------------
// HTML: <div class="seg" id="..."><button data-value="a" aria-pressed="true">A</button>...</div>
// setupSegmented(element, callback) calls callback(value) whenever a button is clicked.
function setupSegmented(element, onChange) {
  const buttons = element.querySelectorAll("button");
  buttons.forEach(button => {
    button.type = "button";
    button.addEventListener("click", () => {
      buttons.forEach(b => b.setAttribute("aria-pressed", String(b === button)));
      onChange(button.dataset.value);
    });
  });
}

// Read the value of the active button of a segmented control
function segmentedValue(element) {
  return element.querySelector('button[aria-pressed="true"]').dataset.value;
}

// Set the active button of a segmented control from code
function setSegmented(element, value) {
  element.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.value === value)));
}

// Fill a <select> with options: list of {value, label}
function fillSelect(select, options, selected) {
  select.innerHTML = "";
  for (const o of options) {
    const option = document.createElement("option");
    option.value = o.value;
    option.textContent = o.label;   // textContent, not innerHTML: safe for any text
    if (o.value === selected) option.selected = true;
    select.appendChild(option);
  }
}

// Country name from its ISO3 code (e.g. "ESP" -> "Spain")
function countryName(code) {
  return DATA.scatter.names[code] || code;
}
