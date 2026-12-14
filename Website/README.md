# Website (Problem Set 4)

An interactive website about Mian, Sufi and Verner (2017), "Household Debt and Business Cycles Worldwide". It is a static site: plain HTML, CSS and JavaScript, with no build step and no server code.

## Look at it on your computer

Double-click `index.html`. It opens in your browser and works like the online version. An internet connection is needed only for the two libraries, Plotly (charts) and KaTeX (formulas).

## Folder structure

```
Website/
  index.html              all text of the page and the place of every chart
  assets/css/style.css    the design: colours, fonts, layout (dark mode included)
  assets/js/
    helpers.js            shared tools: number format, colours, OLS line, p-values
    scatter.js            Section 1: scatter plot of debt growth vs later GDP growth
    regression.js         Section 2: "build your own regression" table
    whatif.js             Section 3: slider with predicted effects
    spotlight.js          Section 4: country time series ("one dot at a time")
    robustness.js         Section 5: coefficient plot of all robustness tests
    main.js               starts everything when the page has loaded
  data/                   written by R, do not edit by hand
    scatter.js            the 695 + 999 country-years of the scatter plot
    regressions.js        5,880 regressions: every combination of options of Section 2
    whatif.js             the three estimates and six real episodes of Section 3
    countries.js          time series of debt and growth for the 30 countries
    robustness.js         the 20 estimates of Section 5
```

## Where the numbers come from

The browser never estimates a regression. `Replication/code/07_website_data.R` computes every number with the same method as the report (fixed effects as dummies, standard errors clustered by country and by year) and writes the files in `data/`. It is run by `Replication/00_master.R`, so one run rebuilds the report tables **and** the website data. The script stops with an error if the main numbers differ from the report (for example −0.337 for Table 3, column 4).

The only calculations in JavaScript are simple and visible in `helpers.js`:
- the straight line through the dots of Section 1 (OLS slope = Cov(x, y) / Var(x));
- the "within each country" view, which subtracts each country's mean;
- the predicted effect in Section 3 (coefficient × debt rise, interval ± 1.96 × SE).

The data files are `.js` and not `.json` because a browser refuses to load a `.json` file from the disk (`file://`), but it runs a `<script>` file. Each file stores its numbers in the global object `window.SITE_DATA`.

## How to change things

| I want to… | Edit |
|---|---|
| change a text, a heading or a question | `index.html` |
| change colours or fonts | the variables at the top of `assets/css/style.css` |
| change a chart | the file of its section in `assets/js/` |
| add or change numbers | `Replication/code/07_website_data.R`, then run `Replication/00_master.R` |

If you change a number in R, also check the text in `index.html`: the sentences that quote numbers (summary box, "Try this" lists, cards of Section 5, exam answers) are written by hand.

## Publish on GitHub Pages

The workflow `.github/workflows/pages.yml` (in the root of the repository) publishes this folder every time a change to `Website/` is pushed to `main`.

One-time setup on github.com: repository → **Settings** → **Pages** → **Build and deployment** → Source: **GitHub Actions**. After the next push, the site is online at `https://ugobuzzacchino.github.io/msv-replication/` (the exact link appears under Settings → Pages and in the Actions tab).

## Libraries

- [Plotly.js](https://plotly.com/javascript/) 2.35.2, basic bundle (scatter and bar charts), MIT licence
- [KaTeX](https://katex.org/) 0.16.11 (formulas), MIT licence

Both are loaded from the jsDelivr CDN with a fixed version and an `integrity` hash, so the browser refuses a file that does not match.
