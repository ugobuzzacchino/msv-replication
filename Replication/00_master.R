# =============================================================================
# 00_master.R - runs the whole replication from the raw data
#
# How to run: open PS34_replication.Rproj in RStudio (this sets the working
# directory to the Replication folder), then run this file.
# First time only: run 00_setup.R to install the packages.
# =============================================================================

if (!file.exists("00_master.R")) {
  stop("Working directory must be the Replication folder. Open PS34_replication.Rproj first.")
}

dir.create("data/clean", showWarnings = FALSE, recursive = TRUE)
dir.create("output/tables", showWarnings = FALSE, recursive = TRUE)
dir.create("output/figures", showWarnings = FALSE, recursive = TRUE)

source("code/01_clean.R")       # raw data -> data/clean/msv_annual.rds
source("code/02_main.R")        # Table 3 -> output/tables/table3.tex
source("code/03_figures.R")     # Figure 3 -> output/figures/
source("code/04_iv.R")          # Table 7 (IV) -> output/tables/
source("code/05_extension.R")   # extension: IMF data to 2025 -> output/tables/
source("code/06_critical.R")    # critical evaluation: OVB and fixed effects -> output/tables/
source("code/07_website_data.R") # all numbers of the website (PS4) -> ../Website/data/

# Copy all tables and figures into the report folder, so report.tex can use
# \input{tables/...} and \includegraphics{figures/...} (also works on Overleaf).
report <- file.path("..", "Report")
if (dir.exists(report)) {
  dir.create(file.path(report, "tables"), showWarnings = FALSE)
  dir.create(file.path(report, "figures"), showWarnings = FALSE)
  file.copy(list.files("output/tables", full.names = TRUE), file.path(report, "tables"), overwrite = TRUE)
  file.copy(list.files("output/figures", full.names = TRUE), file.path(report, "figures"), overwrite = TRUE)
  cat("\nTables and figures copied to ../Report/\n")
}

writeLines(capture.output(sessionInfo()), "output/sessionInfo.txt")
cat("Done.\n")
