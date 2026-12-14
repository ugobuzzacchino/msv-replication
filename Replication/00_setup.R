# =============================================================================
# 00_setup.R - install the R packages (run once on each computer)
# =============================================================================

packages <- c("haven", "ggplot2", "sandwich", "lmtest", "AER", "jsonlite")
missing  <- packages[!packages %in% rownames(installed.packages())]
if (length(missing) > 0) install.packages(missing, repos = "https://cloud.r-project.org")

for (p in packages) cat(sprintf("%-10s %s\n", p, as.character(packageVersion(p))))
