# Replication of Mian, Sufi & Verner (2017): Household Debt and Business Cycles Worldwide

Empirical Methods, University of Zurich, HS 2026 — Problem Sets 3 and 4.
Group: Ugo Buzzacchino, Emanuele Borsellino, Maxime Hausbacher.

Paper: Mian, A., Sufi, A., & Verner, E. (2017). Household Debt and Business Cycles Worldwide. *Quarterly Journal of Economics* 132(4), 1755–1817. https://doi.org/10.1093/qje/qjx017
Authors' replication package: https://doi.org/10.7910/DVN/FEDKGY (CC0)

| Folder | Content | Deadline |
|---|---|---|
| `Replication/` | Data and R code; run `00_master.R` (see `Replication/README.md`) | PS3: 30 Nov 2026 |
| `Report/` | Word report (`report.docx`); tables and figures are copied in by `00_master.R` | PS3: 30 Nov 2026 |
| `Website/` | Interactive website (HTML, CSS, JavaScript; see `Website/README.md`). Its numbers are written by `Replication/code/07_website_data.R` | PS4: 14 Dec 2026 |
| `Paper/` | Links to the paper and documentation (PDFs not stored in the repo) | |

## Working together
- Pull before you start working, commit and push when you stop.
- Never edit files in `Replication/data/raw/`.
- Tables and figures come only from the scripts: change the code, rerun `00_master.R`, commit the new outputs.

## Website

Address once published: https://ugobuzzacchino.github.io/msv-replication/ (published from `Website/` by `.github/workflows/pages.yml`). To look at it locally, open `Website/index.html` in a browser.
