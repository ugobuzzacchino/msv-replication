# =============================================================================
# 04_iv.R - replicate Table 7 (IV cases), cross-section of countries
#   Panel A, Eurozone: fall in sovereign spread over the US in 1996-99
#            -> household debt growth 2002-07 -> GDP growth 2007-10
#   Panel B, 2000s boom: fall in the mortgage-sovereign spread in 2000-04
#            -> household debt growth 2002-07 -> GDP growth 2007-10
# Standard errors: heteroskedasticity-robust (Stata `, r` = HC1 for OLS;
# `ivregress gmm` = HC0 for IV). Just-identified GMM equals 2SLS.
# Output: output/tables/table7_iv_eurozone.tex, output/tables/table7_iv_mortgage_spread.tex
# =============================================================================

source("code/functions.R")
suppressPackageStartupMessages(library(AER))   # ivreg()
library(sandwich)

d <- readRDS("data/clean/msv_annual.rds")

# Value of `var` for a country in a given year
val <- function(df, var, yr) {
  sapply(split(df, df$countrycode), function(x) { v <- x[[var]][x$year == yr]; if (length(v) == 1) v else NA })
}

# ---- Panel A: Eurozone (plus Denmark, pegged to the euro) ---------------------
euro <- subset(d, Continent == 3 & c_mainsmp == 1 &
                 !countrycode %in% c("CHE", "CZE", "GBR", "HUN", "NOR", "SWE", "POL", "SVK", "LUX"))
A <- data.frame(
  z      = val(euro, "spr_r_q4", 1999) - val(euro, "spr_r_q4", 1996),   # change in spread 96-99
  hh     = val(euro, "HHD_GDP", 2007) - val(euro, "HHD_GDP", 2002),     # household debt change 02-07
  f      = val(euro, "NFD_GDP", 2007) - val(euro, "NFD_GDP", 2002),     # firm debt change 02-07
  y      = 100 * (val(euro, "lnGDP", 2010) - val(euro, "lnGDP", 2007)), # GDP growth 07-10 (pp)
  y_pre  = val(euro, "lnGDP", 2007) - val(euro, "lnGDP", 2002)          # NOTE: not x100 in the do-file
)
A <- na.omit(A)

# ---- Panel B: mortgage-sovereign spread, all countries except Hungary ---------
d07 <- subset(d, countrycode != "HUN")
B <- data.frame(
  z     = val(d07, "ih_ig10", 2004) - val(d07, "ih_ig10", 2000),        # change in mortgage spread 00-04
  hh    = val(d07, "D5HHD_GDP", 2007),
  f     = val(d07, "D5NFD_GDP", 2007),
  y     = val(d07, "lnGDP_Fd3", 2007),
  y_pre = val(d07, "lnGDP_d5", 2007)
)
B <- B[!is.na(B$z) & !is.na(B$hh) & !is.na(B$y), ]

run_panel <- function(df) {
  ols <- lm(y ~ hh, data = df)
  fs  <- lm(hh ~ z, data = df)
  iv  <- ivreg(y ~ hh | z, data = df)
  ivc <- ivreg(y ~ hh + f + y_pre | z + f + y_pre, data = df)
  v_fs <- vcovHC(fs, type = "HC1")
  list(
    res = list(coef_info(ols, vcovHC(ols, type = "HC1"), "hh"),
               coef_info(fs, v_fs, "z"),
               coef_info(iv, vcovHC(iv, type = "HC0"), "hh"),
               coef_info(ivc, vcovHC(ivc, type = "HC0"), c("hh", "f"))),
    F   = unname((coef(fs)["z"] / sqrt(v_fs["z", "z"]))^2),
    r2_fs = summary(fs)$r.squared,
    n   = nrow(df)
  )
}

pa <- run_panel(A)
pb <- run_panel(B)

labels <- c(z = "Instrument: $\\Delta$ spread", hh = "$\\Delta_{02-07} d^{HH}_i$", f = "$\\Delta_{02-07} d^{F}_i$")
extra <- function(p) list(
  "Equation"                    = c("OLS", "First stage", "IV", "IV"),
  "Controls ($\\Delta d^F$, $\\Delta_{02-07} y$)" = c("", "", "", "\\checkmark"),
  "First-stage F-statistic"     = c("", formatC(p$F, format = "f", digits = 1), "", ""),
  "Countries"                   = rep(p$n, 4)
)
write_tex_table(pa$res, labels, extra(pa), "output/tables/table7_iv_eurozone.tex")
write_tex_table(pb$res, labels, extra(pb), "output/tables/table7_iv_mortgage_spread.tex")

cat("\n04_iv: IV tables written to output/tables/\n")
cat(sprintf("  Panel A (Eurozone): N = %d, first-stage R2 = %.3f (paper: 0.526), F = %.1f, OLS = %.3f, IV = %.3f\n",
            pa$n, pa$r2_fs, pa$F, pa$res[[1]]$b, pa$res[[3]]$b))
cat(sprintf("  Panel B (mortgage spread): N = %d, first-stage R2 = %.3f, F = %.1f, OLS = %.3f, IV = %.3f\n",
            pb$n, pb$r2_fs, pb$F, pb$res[[1]]$b, pb$res[[3]]$b))
