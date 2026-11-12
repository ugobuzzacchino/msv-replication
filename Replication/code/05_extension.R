# =============================================================================
# 05_extension.R - Extension: does the result hold after the paper's sample?
#
# Idea: rebuild the main regression (Table 3, col. 4) with new public data
# that runs to 2025, and compare the paper's period with the years after it.
#   Debt:   IMF Global Debt Database (Sep 2025 release), loans and debt
#           securities, % of GDP: HH_LS (households), NFC_LS (non-financial firms).
#           Closest to the BIS series the authors used.
#   Growth: IMF World Economic Outlook (Oct 2026), real GDP growth (NGDP_RPCH).
#           Only actual data are used: growth up to 2025 (later years are forecasts).
# Same 30 countries as the paper, same variable definitions:
#   y  = 100 x [ln GDP(t+3) - ln GDP(t)]          (3-year growth, pp)
#   x  = debt/GDP(t-1) - debt/GDP(t-4)             (3-year change, pp of GDP)
# Benchmark: the authors' May 2018 out-of-sample note (same IMF database, to 2016).
#
# Raw data: downloaded once from the IMF DataMapper API into data/raw/ (never
# edited afterwards). Delete those files to download a fresh version.
# Output: output/tables/extension_imf.tex
# =============================================================================

source("code/functions.R")
library(jsonlite)

countries <- c("AUS","AUT","BEL","CAN","CZE","DNK","FIN","FRA","DEU","GRC","HKG","HUN","IDN","IRL","ITA",
               "JPN","KOR","MEX","NLD","NOR","POL","PRT","SGP","ESP","SWE","CHE","THA","TUR","GBR","USA")
series    <- c("HH_LS", "NFC_LS", "NGDP_RPCH")
last_actual_gdp_year <- 2025   # WEO Oct 2026: 2026 onward are projections

# ---- 1. Download raw data (only if not already in data/raw/) -----------------
for (k in series) {
  f <- file.path("data/raw", paste0("imf_", k, ".json"))
  if (!file.exists(f)) {
    download.file(paste0("https://www.imf.org/external/datamapper/api/v1/", k), f, quiet = TRUE)
    cat(sprintf("Downloaded %s on %s\n", k, Sys.Date()), file = "data/raw/imf_download_log.txt", append = TRUE)
  }
}

# ---- 2. Read the JSON files into one country-year panel ----------------------
read_imf <- function(k) {
  x <- fromJSON(file.path("data/raw", paste0("imf_", k, ".json")))$values[[k]]
  x <- x[intersect(names(x), countries)]
  do.call(rbind, lapply(names(x), function(cc)
    data.frame(countrycode = cc, year = as.integer(names(x[[cc]])), value = as.numeric(unlist(x[[cc]])))))
}
panel <- Reduce(function(a, b) merge(a, b, by = c("countrycode", "year"), all = TRUE),
                lapply(series, function(k) setNames(read_imf(k), c("countrycode", "year", k))))
panel$NGDP_RPCH[panel$year > last_actual_gdp_year] <- NA
panel <- panel[order(panel$countrycode, panel$year), ]

# ---- 3. Build the variables exactly as in the paper --------------------------
lagv <- function(v, k) ave(v, panel$countrycode, FUN = function(z) c(rep(NA, k), head(z, -k)))
leadv <- function(v, k) ave(v, panel$countrycode, FUN = function(z) c(tail(z, -k), rep(NA, k)))
stopifnot(all(ave(panel$year, panel$countrycode, FUN = function(z) c(1, diff(z))) == 1))  # no gaps in years

g <- log(1 + panel$NGDP_RPCH / 100)                       # log growth in each year
panel$y_Fd3    <- 100 * (leadv(g, 1) + leadv(g, 2) + leadv(g, 3))  # growth t -> t+3
panel$dHH_L1D3 <- lagv(panel$HH_LS, 1)  - lagv(panel$HH_LS, 4)    # HH debt change t-4 -> t-1
panel$dF_L1D3  <- lagv(panel$NFC_LS, 1) - lagv(panel$NFC_LS, 4)   # firm debt change t-4 -> t-1
panel$CountryCode <- panel$countrycode                     # name used by vcov_twoway()

est <- subset(panel, !is.na(y_Fd3) & !is.na(dHH_L1D3) & !is.na(dF_L1D3))
est$country <- factor(est$countrycode)
est$yr      <- factor(est$year)
saveRDS(est, "data/clean/imf_panel.rds")

# ---- 4. Same regression on different periods ---------------------------------
covid <- est$year %in% 2017:2019        # 3-year growth window contains 2020
samples <- list(                         # short names: they become table headers
  "1979--2009"          = est$year <= 2009,                 # paper's period
  "2010--2022"          = est$year >= 2010,                 # new years
  "2010--22, no COVID"  = est$year >= 2010 & !covid,        # without windows containing 2020
  "All years"           = rep(TRUE, nrow(est))
)
# Columns 1-4: country FE (as Table 3, col. 4). Columns 5-6: country + year FE.
# Year FE absorb shocks common to all countries in a year (e.g. COVID), so
# they are a less arbitrary way to deal with COVID than dropping years.
fml_fe   <- y_Fd3 ~ dHH_L1D3 + dF_L1D3 + country
fml_twfe <- y_Fd3 ~ dHH_L1D3 + dF_L1D3 + country + yr
# fit_lm() keeps the subsample attached to the model, so that the clustered
# standard errors (vcovCL) can find the country and year of each observation.
fit_lm <- function(fml, df) { environment(fml) <- environment(); lm(fml, data = df) }
models <- c(lapply(samples, function(keep) fit_lm(fml_fe, est[keep, ])),
            list("1979--2009 " = fit_lm(fml_twfe, est[samples[[1]], ]),
                 "2010--2022 " = fit_lm(fml_twfe, est[samples[[2]], ])))
sample_rows <- c(samples, samples[1:2])
res    <- lapply(models, function(m) coef_info(m, vcov_twoway(m), c("dHH_L1D3", "dF_L1D3")))

labels <- c(dHH_L1D3 = "$\\Delta_3 d^{HH}_{it-1}$", dF_L1D3 = "$\\Delta_3 d^{F}_{it-1}$")
extra <- list(
  "Sample (years $t$)"    = trimws(names(models)),
  "Country fixed effects" = rep("\\checkmark", length(models)),
  "Year fixed effects"    = c("", "", "", "", "\\checkmark", "\\checkmark"),
  "Countries"             = sapply(seq_along(models), function(j) length(unique(est$countrycode[sample_rows[[j]]]))),
  "Observations"          = sapply(models, nobs)
)
write_tex_table(res, labels, extra, "output/tables/extension_imf.tex")

cat("\n05_extension: output/tables/extension_imf.tex\n")
for (j in seq_along(models)) {
  r <- res[[j]][1, ]
  cat(sprintf("  (%d) %-22s %-8s N = %4d   b_HH = %6.3f (SE %.3f)\n", j, trimws(names(models)[j]),
              ifelse(j >= 5, "+ yearFE", ""), nobs(models[[j]]), r$b, r$se))
}
