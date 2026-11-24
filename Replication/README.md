# Replication package: Mian, Sufi & Verner (2017)

Replication of Atif Mian, Amir Sufi and Emil Verner (2017), "Household Debt and Business Cycles Worldwide", *Quarterly Journal of Economics* 132(4), 1755–1817, doi:10.1093/qje/qjx017.

Empirical Methods (UZH, HS 2026), Problem Sets 3 and 4. Group: Ugo Buzzacchino, Emanuele Borsellino, Maxime Hausbacher.

## How to run

1. Open `PS34_replication.Rproj` in RStudio. This sets the working directory to this folder.
2. First time only: run `00_setup.R` (installs the R packages).
3. Run `00_master.R`. It runs every script in order, starting from the raw data, and copies all tables and figures to `../Report/tables` and `../Report/figures`.

## Folder structure

```
Replication/
  README.md               this file
  PS34_replication.Rproj  RStudio project (sets the working directory)
  00_setup.R              installs the packages
  00_master.R             runs everything from the raw data
  code/
    functions.R           helpers: clustered standard errors, within R², LaTeX tables
    01_clean.R            raw data -> data/clean/msv_annual.rds
    02_main.R             Table 3 (main result) -> output/tables/table3.tex
    03_figures.R          Figure 3 (scatter plots) -> output/figures/
    04_iv.R               Table 7 (IV cases) -> output/tables/
    05_extension.R        extension: same regression on IMF data to 2025 -> output/tables/extension_imf.tex
    06_critical.R         critical evaluation: OVB from house prices, fixed effects -> output/tables/critical_*.tex
  data/
    raw/                  authors' data, never modified
    clean/                written by code only
  output/
    tables/               .tex tables
    figures/              .pdf figures
    sessionInfo.txt       R and package versions of the last run
```

All paths are relative to this folder. No script uses random numbers, so no seed is needed (set one with `set.seed()` if a bootstrap is added).

## Data

| File | Source | MD5 (matches Harvard Dataverse) |
|---|---|---|
| `data/raw/masterdata_annual.dta` | Replication package, Harvard Dataverse, doi:10.7910/DVN/FEDKGY (CC0) | `c20835be57566f115026e7c546a80476` |
| `data/raw/VAR3_levels_fixedeffects_IVprctiles.csv` | same | `52066643889a15032942bf2bc9ea12d5` |
| `data/raw/VAR3_lnGDPd1_D1HHDGDP_D1NFDGDP.csv` | same | `76ec30018a9c029503d3fdc818ba5524` |

The two VAR files are only needed for the paper's VAR section, which we do not replicate. The authors' code (Stata do-file `MSV_TablesFigures_20170306.do`) is not included in this repository; we used it only as a reference. It is in the authors' replication package: https://doi.org/10.7910/DVN/FEDKGY. The package also contains Matlab files for the VARs and a README (.docx); we did not copy them.

Check the files with `md5 data/raw/*` (Mac) or `md5sum data/raw/*` (Linux).

Extension data (downloaded by `05_extension.R` on its first run, needs internet; the download date is written to `data/raw/imf_download_log.txt`):

| File | Source |
|---|---|
| `data/raw/imf_HH_LS.json`, `imf_NFC_LS.json` | IMF Global Debt Database (Sep 2025), household and non-financial corporate debt, loans and debt securities, % of GDP. API: https://www.imf.org/external/datamapper/api/v1/HH_LS |
| `data/raw/imf_NGDP_RPCH.json` | IMF World Economic Outlook (Oct 2026), real GDP growth, %. Years after 2025 (forecasts) are not used. |

## Software

R 4.3 or newer. Packages: haven, ggplot2, sandwich, lmtest, AER, jsonlite (see `output/sessionInfo.txt` for exact versions).

Notes on matching the authors' Stata output:
- Country fixed effects enter as country dummies in `lm()`. This gives the same coefficients as Stata's within estimator (`xtivreg2, fe`).
- Standard errors are clustered by country and year, with no small-sample correction (`sandwich::vcovCL(type = "HC0", cadjust = FALSE)`). This matches `xtivreg2 ..., cluster(CountryCode year)`.
- The R² in Table 3 is the within R².

## Results check (main sample: N = 695, 30 countries, 1964–2009)

| Quantity | Paper | This replication |
|---|---|---|
| Table 3, col. 4: household debt coefficient | −0.34 | −0.337 |
| Table 3, col. 2: SE, country cluster → two-way cluster | 0.068 → 0.077 | 0.068 → 0.077 |
| With year fixed effects (paper, Section 7.3) | −0.22 | −0.221 |
| Table 7, Eurozone IV: first-stage R² | 0.526 | 0.526 |
