# CLAUDE.md — Problem Sets 3 and 4: Replication Project (Empirical Methods, UZH HS 2026)

Read this file first in any session that works on Problem Set 3 or 4.
PS3 and PS4 are **one project on one paper**, so they share this folder.

## Status

- **Title:** "Problem Set 3 and 4 – Replicating a Research Paper" (`Assignment/Problem Set 03-04 - Replicating a Research Paper.pdf`).
- **Registered on praxai.ch 12 Nov 2026 ~12:00** (paper verified available; group Ugo 25753575, Emanuele 26739995, Maxime 26745208).
- **Paper (decided 12 Nov 2026):** Mian, Sufi & Verner (2017, QJE 132(4)) "Household Debt and Business Cycles Worldwide". Paper doi:10.1093/qje/qjx017; data doi:10.7910/DVN/FEDKGY (Harvard Dataverse, CC0: masterdata_annual.tab + MSV_TablesFigures_20170306.do; Matlab VAR files not needed).
- **Replication targets (checked 12 Nov from the authors' data, sample mainsmp1==1, N = 695, 30 countries, 1964-2009):** Table 3 col 4 (lnGDP_Fd3 on L1D3HHD_GDP + L1D3NFD_GDP, country FE): beta_HH = -0.337, beta_F = -0.041; col 2 SE 0.068 (country cluster) -> 0.077 (country+year two-way, as in the do-file); with year FE beta_HH = -0.221 (paper: -0.22). Table 7 Euro IV: 12 countries, first-stage R2 = 0.526, robust F = 11.6, OLS -0.17, IV -0.22.
- **Extension note:** the authors' May 2018 out-of-sample note (IMF Global Debt Database, to 2016) already confirms the result; go beyond 2016 (IMF GDD 2025 update) or test OVB with house prices (L1D3lnRHPIq4).
- **Progress:**
  - 31 Oct: assignment, report template and TA 6 slides read; folder reorganised; this file written.
  - 12 Nov: paper registered.
  - 12 Nov (evening): work environment set up. `Replication/` has the authors' data (checksums verified), a tested R pipeline (`00_master.R` -> Table 3, Figure 3a/3b, Table 7 IV) and README; `Report/report.tex` is the template with title, authors, Table 3 and Figure 3a wired in (compiles, 8 pages with instructions); `Paper/README.md` lists PDFs to download; `Website/README.md` holds the PS4 plan.
  - 12 Nov (late): extension built (`code/05_extension.R`, IMF data to 2025; downloads on first run, needs internet); worksheets A.1, A.2, A.3, A.5 filled with keywords in `Report/report.tex` (group to check); A.4 and the AI-use statement left to the group.
  - **Extension test results (computed by Claude in the browser on IMF data, 12 Nov; 05_extension.R should reproduce them):** HH_LS/NFC_LS, country FE, two-way cluster. t = 1979-2009: b_HH = -0.312 (0.084), N = 613, 29 countries (close to the paper's -0.337, so the IMF data are comparable); t = 2010-2022: -0.150 (0.094), N = 386, 30 countries (weaker, not significant); 2010-2022 without COVID windows (t = 2017-19): -0.303 (0.057), N = 296; all years: -0.202 (0.081), N = 999.
  - **Options 2 and 3 are not new:** the authors already add house prices (their Table 11) and year FE (Section 7.3). Use them in the Critical Evaluation instead: on the house-price sample (N = 514, 20 countries) b_HH falls from -0.305 to -0.243 when house-price growth is added; OVB formula: gamma = -0.061 (house prices -> growth) x b = 1.033 (house prices on HH debt) = -0.063, exactly the change. Pooled OLS without FE: -0.273; year FE only: -0.157; country + year FE: -0.221; country FE before 2000: -0.228 (N = 409), from 2000: -0.365 (N = 286).
  - 12 Nov (night): added `code/06_critical.R` (OVB from house prices with the course formula; FE comparison; sub-periods) and two year-FE columns to the extension (1979-2009: -0.192 (0.065); 2010-2022: -0.161 (0.078)).
  - **Next:** (1) group runs `00_setup.R` + `00_master.R` on their Macs; (2) download paper PDFs into `Paper/`; (3) choose the extension; (4) split report sections; (5) fill Appendix A worksheets (Claude drafts keywords, group checks).
  - Update this section after each session.

## Deadlines (all 23:59)

| Date | Deliverable | Where |
|---|---|---|
| **Mon 16 Nov 2026** | Paper registration + link to data / replication package | praxai.ch → Empirical Methods → Paper choice (open since TA 29 Oct) |
| **Mon 30 Nov 2026** | **PS3** — replication report, 5–7 pages, with code | OLAT |
| **Mon 14 Dec 2026** | **PS4** — interactive website + GitHub repo | OLAT |

Papers are assigned **first come, first served**; a paper already taken by another group cannot be used. Register early.

## Group

A team of 3 or 4 is **compulsory** for PS3/PS4 (syllabus). Same group as PS1–PS2 (confirm):

- Ugo Buzzacchino 25753575
- Emanuele Borsellino 26739995
- Maxime Hausbacher 26745208

PS3 filename: `25753575_26739995_26745208_PS3.pdf`. PS4 filename (if OLAT asks for a file): `…_PS4.pdf`.
Grading is Excel (5) / Pass (2.5) / Fail (0) per problem set.

## Folder layout

| Path | Role |
|---|---|
| `Assignment/Problem Set 03-04 - Replicating a Research Paper.pdf` | The assignment. Source of truth. |
| `Assignment/Problem Set 03 - Report Template.tex` | Official LaTeX template (never edit; copy it into `Report/`). |
| `Paper/` | The chosen paper, online appendix, authors' README. |
| `Replication/` | Our replication package (layout below). Raw data lives here. |
| `Report/` | PS3: `report.tex` (copy of the template), `tables/`, `figures/`, final PDF with the submission filename. |
| `Website/` | PS4: the website, a separate git repo pushed to GitHub. |
| `../../TA Sessions/TA 06 - Intro to Replication Project (Slides).pdf` | TA 6 (28 Oct): logistics, where to find packages, stack choice, demo repo `github.com/justgri/em-replication-demo`. |

`Replication/` layout (passes the template's reproducibility checklist; details in `Replication/README.md`):

```
Replication/
  README.md               structure, data sources with MD5, software notes, results check
  PS34_replication.Rproj  open this in RStudio -> working directory = Replication/
  00_setup.R              installs haven, ggplot2, sandwich, lmtest, AER (run once)
  00_master.R             runs 01-05 from raw data, then copies tables/figures to ../Report/
  code/functions.R        two-way clustered SEs, within R2, LaTeX table writer
  code/01_clean.R         raw .dta -> data/clean/msv_annual.rds
  code/02_main.R          Table 3 cols 1-5 + col 6 with year FE -> output/tables/table3.tex
  code/03_figures.R       Figure 3a (raw) and 3b (firm debt partialled out)
  code/04_iv.R            Table 7 Panel A (Eurozone) and B (mortgage spread) IV
  code/05_extension.R     placeholder until the group picks the extension
  data/raw/               authors' files, never modified (+ CHECKSUMS.md5)
  data/clean/             written by code only
  original_code/          authors' Stata do-file (reference only)
  output/tables, figures  generated
```

Rules: relative paths only; every table and figure comes from a script; set seeds for anything random; raw data untouched.

**Technical choices (12 Nov):**
- Base R `lm()` with country dummies + `sandwich::vcovCL(cluster = ~CountryCode + year, type = "HC0", cadjust = FALSE)` reproduces `xtivreg2, fe cluster(CountryCode year)` exactly (no small-sample correction). `fixest` was not used (could not be installed in Claude's test environment); switching is fine if the group prefers it.
- IV: `AER::ivreg`; robust SEs HC1 for OLS (Stata `, r`), HC0 for IV (`ivregress gmm`).
- Data source: Dataverse blocks direct downloads from Claude's environment; the `.dta` and do-file were taken from GitHub mirrors and verified byte-identical to Dataverse by MD5. A public GitHub repo with another R replication of this paper exists (`1414satok/Mian-et-al-2017`): use only to cross-check numbers, never copy.
- Authors' quirks worth mentioning in Worksheet A.3: Figure 3 lowess is fitted on all observations, not only the main sample (705 points in Fig. 3a vs N = 695 in Table 3); in Table 7 Panel A the control `y_0207` is not multiplied by 100 while the outcome is.
- Test results 12 Nov: Table 7 Panel B (mortgage spread, 21 countries): first-stage R2 0.398, robust F 12.7, OLS -0.180, IV -0.296. Within R2 Table 3 col 4: 0.128.

## Paper shortlist (researched 1 Nov 2026)

Check praxai.ch for papers already taken before deciding. Difficulty = Claude's judgement.

| # | Paper | Method | Data | Ready-made critique / extension | Difficulty |
|---|---|---|---|---|---|
| 1 | Miguel, Satyanath & Sergenti (2004, JPE) "Economic Shocks and Civil Conflict" | IV (rainfall growth -> GDP growth) + country FE and trends | Harvard Dataverse doi:10.7910/DVN/27324; 41 countries, 1981-99, N = 743 | First-stage F = 4.5 (weak IV); Ciccone (2011, AEJ Applied); Miguel & Satyanath (2011): F = 0.79 for 2000-08 | Easy-medium |
| 2 | Burke, Hsiang & Miguel (2015, Nature) "Global Non-linear Effect of Temperature on Economic Production" | Panel FE, quadratic in temperature | purl.stanford.edu/wb587wt4560; 166 countries, 1960-2010, N = 6,584 | Barker (2024, Econ Journal Watch): robustness fails; update data to today | Easy-medium |
| 3 | Acemoglu, Johnson & Robinson (2001, AER) "Colonial Origins" | IV (settler mortality) cross-section | AJR MIT page / maketable .dta; 64 countries | Albouy (2012, AER) on mortality data | Easy (popular: may be taken) |
| 4 | Nunn & Wantchekon (2011, AER) "Slave Trade and Origins of Mistrust" | OLS + IV (distance to coast) | openICPSR 112479; Afrobarometer 2005, ~20k people | Zanella (2025, JCRE): later Afrobarometer waves fail to replicate | Medium |
| 5 | Nakamura & Steinsson (2014, AER) "Fiscal Stimulus in a Monetary Union" | Panel IV, state and year FE | AEA package (check DD-350 contract data is included) | Bartik vs baseline IV; LIML | Medium |
| 6 | Mankiw, Romer & Weil (1992, QJE) "Empirics of Economic Growth" | OLS cross-country | R `AER::GrowthDJ` (121 countries) | Exogeneity of s, n; update with PWT | Easy |
| 7 | Schularick & Taylor (2012, AER) "Credit Booms Gone Bust" | Panel (country FE), crisis on lagged credit growth; logit + linear probability | openICPSR 112505; JST Macrohistory, 14 countries 1870-2008 | Replication in J. Applied Econometrics (2017); update with newer JST release | Easy-medium |
| 8 | La Porta, Lopez-de-Silanes, Shleifer & Vishny (1997, JF) "Legal Determinants of External Finance" | OLS cross-country | Excel file on Shleifer's Harvard page | Legal origin as exogenous? reverse causality; update with World Bank data | Easy |
| 9 | Autor, Dorn & Hanson (2013, AER) "The China Syndrome" | Shift-share IV, stacked first differences | R `ShiftShareSE::ADH` (722 commuting zones x 2 periods); Dorn data page | Exclusion of the "other countries" instrument; shift-share SEs | Medium |
| 10 | Levitt (1997, AER) police and crime, with McCrary (2002, AER) comment | Panel IV (electoral cycles) | Berkeley replication page: Levitt's original .dta and code | McCrary found a weighting error; effect not significant | Medium |
| 11 | Card & Krueger (1994, AER) minimum wage NJ vs PA | Difference-in-differences | Public (e.g. R package njmin) | Neumark-Wascher payroll data | Easy (very popular) |
| 12 | Alesina, Giuliano & Nunn (2013, QJE) "Women and the Plough" | OLS + IV (crop suitability) | Nunn data page; R `DirectEffects::ploughs` | Exclusion restriction; bad controls | Medium |
| 13 | Dell, Jones & Olken (2012, AEJ Macro) "Temperature Shocks and Economic Growth" | Panel FE | openICPSR 114251 | Sister paper to Burke et al. (2015) | Easy-medium |
| 14 | Lipscomb, Mobarak & Barham (2013, AEJ Applied) "Development Effects of Electrification" (Brazil) | IV (simulated hydropower grid) + county and decade FE | openICPSR 113850; Brazilian counties, census decades 1960-2000 | Ankel-Peters, Bensch & Vance (2026, I4R DP 294, forthcoming AEJ Applied): coding errors, weak instrument | Medium |
| 15 | Romer (1993, QJE) "Openness and Inflation" | OLS cross-section (+ IV with land area) | R `wooldridge::openness` (114 countries) | OVB (central bank independence), reverse causality; update with WDI | Easy |
| 16 | Rose (2004, AER) "Do We Really Know That the WTO Increases Trade?" + Tomz, Goldstein & Rivers (2007, AER) comment | OLS gravity panel | openICPSR 113225 (incl. roseaer04.dta) | Membership coding = measurement error; pair FE; CEPII gravity data | Easy-medium |

Shared group doc (1 Nov, Claude Docs "Replication Project – 7 Paper Options"): 7 picks in order = #1, #7, #2, #16, #3, #15, #14. Dropped from the doc: Dinkelman (2011), Levitt/McCrary, Nunn & Wantchekon.

Backups: Becker & Woessmann (2009, QJE) "Was Weber Wrong?" (IV, distance to Wittenberg; data in R `ivdoctr`); Card (1995) college proximity IV (R `wooldridge::card`); Angrist & Krueger (1991) quarter-of-birth IV (Angrist Data Archive).

## What the assignment asks

### Paper choice (by 16 Nov)
- Any field (economics, finance, marketing, …). Must use a **course method: OLS, panel data, or IV**.
- **Data must be available** (public sources or authors' package); include the link when registering.
- Selection checks: data accessible? cleaning simple and replicable? identification understood? main result realistically replicable? room for a meaningful extension?
- Simpler and well-understood beats complex and half-understood.
- Where to search: AEA/ICPSR (AER, AEJs), Zenodo (Econometrica, ReStud), Harvard Dataverse (QJE, JPE, ReStat), Mendeley, OSF; cross-journal search at `ejd.econ.mathematik.uni-ulm.de`; `paulgp.com/replication-package-db`.
- Timing: IV is taught in weeks 8–10, panel data only in weeks 11–12 (after registration, while writing). A cross-section **OLS or IV** paper fits the timeline best.

### PS3 — Replication report (by 30 Nov)
5–7 pages **including tables and figures**, excluding references and Appendix A. Template sections:

1. **Introduction** — problem, research question, method, findings; also our replication result and extension.
2. **Data and Methodology** — data (Worksheet A.2); empirical strategy: method, identifying assumptions, general threats.
3. **Main Result** — main specification; replicate **at least the main column of the main table + 1–2 figures**; interpret; explain why numbers may differ (Worksheet A.3).
4. **Critical Evaluation** — threats to internal validity using course tools (OVB formula with sign and size of the bias, reverse causality, measurement error, selection); overall assessment in 3–4 sentences.
5. **Extension and Robustness** — new data source, other method (may be outside the course) or other specification; strengths, limits; plus an **"ideal" empirical strategy** (e.g. an instrument: why valid, which data, which specification).
6. **Conclusion**, references (list every paper and data source).
- **Appendix A — worksheets, mandatory, submitted with the report** (keywords are enough, not counted in the page limit): A.1 paper at a glance, A.2 key variables, A.3 reconciling differences, A.4 threats to internal validity, A.5 reproducibility checklist (+ optional AI-use statement).
- Appendix B (method notes) is a help only — delete before submitting. Set `\showinstrfalse` to remove the grey instructions.

### PS4 — Interactive website (by 14 Dec)
- GitHub repo with the code (private + TAs invited as collaborators, or public + link).
- Public site on a free host (GitHub Pages, Streamlit Community Cloud, Vercel). No paid services.
- Content: **paper summary box** in plain language; intuitive section headlines; **≥ 1 table and ≥ 1 chart with interactivity** (filters, sliders, toggles, at least hover); **three exam-style questions** below the charts, getting harder and challenging the paper's assumptions (model: `../../Mock/`).
- General audience, no jargon. May use a team pseudonym; TAs will ask whether the link may go to other students.
- Stack options from TA 6: Quarto/HTML (static), Streamlit (Python) or Shiny (R).

## AI policy — this changes how we work

- **PS3: the course forbids AI-written report text.** Grammar editing is allowed. Discussing ideas and code with AI is encouraged. Graders read as human experts and mark down signs of over-reliance on AI.
  - Claude **does**: paper search and screening, explaining the paper and its method, writing and debugging the replication code, checking numbers, OVB sign arguments, filling keyword worksheets for the group to check, reviewing drafts for errors, grammar fixes.
  - Claude **does not** write the report prose (sections 1–6). The group writes it; Claude reviews.
- **PS4: AI is expected for all technical parts** (code, layout, deployment). Plain-language summary and exam questions: the group drafts, Claude checks and builds.
- The group must be able to explain and defend every number and claim.

## Writing style (for the group's text and for Claude's comments)

- Short and clear; no convoluted analysis or long prose (explicitly not rewarded).
- Every claim on bias backed by the course formula, with direction and likely size; say whether the bias moves the estimate toward or away from zero.
- Follow course notation (template Appendix B: OLS, panel, IV forms; OVB: E(β̂ₖ) = βₖ + γ·b_{w on x}).
- Formulas in display math, each on its own line.

## GitHub (decided 12 Nov 2026)

- One **private** repo for the whole folder (PS3 and PS4), owned by Ugo (GitHub username `ugobuzzacchino`): **https://github.com/ugobuzzacchino/msv-replication** (published 12 Nov 2026); synced with **GitHub Desktop**. Emanuele and Maxime invited as collaborators; TAs invited before submission.
- `.gitignore` keeps out `Assignment/` (course material), PDFs in `Paper/`, `Replication/data/clean/`, LaTeX build files and `.DS_Store`. Root `README.md` describes the repo.
- Claude does not run git in this folder (the shell cannot delete files, which breaks git); the group commits and pushes with GitHub Desktop.
- PS4 hosting: GitHub Pages from a **private** repo needs GitHub Pro (free with the GitHub Student Developer Pack); otherwise use Streamlit Community Cloud or Vercel (both free from private repos), or make the repo public at submission.

## Open questions

- PS3 submission format: one PDF for OLAT, but how is the code handed in (appendix in the PDF, or repo link in Worksheet A.1)? The PS1–2 rules ask for code inside the PDF. Check OLAT for new PS3/4 submission instructions.
- PS4: what exactly is uploaded to OLAT (PDF with links?).
- Confirm the group members.
