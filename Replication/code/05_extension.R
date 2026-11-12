# =============================================================================
# 05_extension.R - our extension (NOT STARTED: the group chooses the option)
#
# Options discussed so far (see ../CLAUDE.md):
#   1. New data after 2016: rebuild household and firm debt changes from the
#      IMF Global Debt Database (2025 update) and re-estimate Table 3, col. 4.
#      Benchmark: the authors' 2018 out-of-sample note (data up to 2016).
#   2. Omitted variable bias: add the change in real house prices
#      (L1D3lnRHPIq4, already in the authors' data) and compare b_HH.
#   3. Fixed effects: country FE only vs country + year FE (global cycle).
#
# New raw data goes into data/raw/ (never edited); all changes happen in code.
# =============================================================================

source("code/functions.R")
d <- readRDS("data/clean/msv_annual.rds")

cat("05_extension: not started yet (placeholder).\n")
