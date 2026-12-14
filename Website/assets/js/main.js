/* =============================================================================
   main.js - starts everything once the page has loaded

   Order of the <script> tags in index.html:
     1. libraries (Plotly for charts, KaTeX for formulas)
     2. data/*.js   (numbers from R)
     3. helpers.js, then one file per section
     4. this file
   ============================================================================= */

document.addEventListener("DOMContentLoaded", () => {
  // Formulas: KaTeX turns $$ ... $$ and \( ... \) into maths
  if (window.renderMathInElement) {
    renderMathInElement(document.body, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\(", right: "\\)", display: false }
      ],
      throwOnError: false
    });
  }

  // Charts need Plotly. Without internet the library cannot load: say so.
  if (!window.Plotly) {
    document.querySelectorAll(".chart").forEach(c => {
      c.innerHTML = '<p class="chart-fallback">The charts need an internet connection to load the Plotly library.</p>';
    });
    return;
  }

  // Start each section. Each init function returns its draw function (or nothing).
  const redraws = [initScatter(), initRegression(), initWhatIf(), initSpotlight(), initRobustness()]
    .filter(f => typeof f === "function");

  // Redraw the charts when the computer switches between light and dark mode,
  // and after the window changes size (phones use shorter chart labels)
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => redraws.forEach(f => f()));
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => redraws.forEach(f => f()), 250);
  });

  // Underline the menu entry of the section on screen
  const links = document.querySelectorAll(".topnav a.navlink");
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id));
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("section.block[id]").forEach(s => observer.observe(s));
});
