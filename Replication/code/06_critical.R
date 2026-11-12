# =============================================================================
# 06_critical.R - numbers for the Critical Evaluation section
#   Part A: omitted variable bias from house prices, with the course formula
#           E(b_HH) = beta_HH + gamma * b(house prices on HH debt)
#   Part B: how b_HH changes with the fixed effects (pooled OLS, country FE,
#           year FE, both) and across sub-periods
# Output: output/tables/critical_ovb.tex, output/tables/critical_fe.tex
# =============================================================================

source("code/functions.R")

d <- readRDS("data/clean/msv_annual.rds")
s <- subset(d, mainsmp1 == 1 & !is.na(L1D3NFD_GDP) & !is.na(lnGDP_Fd3) & !is.na(L1D3HHD_GDP))
s$country <- factor(s$CountryCode)
s$yr      <- factor(s$year)
fit_lm <- function(fml, df) { environment(fml) <- environment(); lm(fml, data = df) }

# ---- Part A: house prices as an omitted variable -----------------------------
# Same sample for all three regressions: only country-years with house-price data
h <- subset(s, !is.na(L1D3lnRHPIq4))
short <- fit_lm(lnGDP_Fd3 ~ L1D3HHD_GDP + L1D3NFD_GDP + country, h)                  # house prices omitted
long  <- fit_lm(lnGDP_Fd3 ~ L1D3HHD_GDP + L1D3NFD_GDP + L1D3lnRHPIq4 + country, h)   # house prices included
aux   <- fit_lm(L1D3lnRHPIq4 ~ L1D3HHD_GDP + L1D3NFD_GDP + country, h)               # house prices on HH debt

gamma  <- unname(coef(long)["L1D3lnRHPIq4"])   # effect of house prices on growth
b_aux  <- unname(coef(aux)["L1D3HHD_GDP"])     # link between house prices and HH debt
bias   <- gamma * b_aux
change <- unname(coef(short)["L1D3HHD_GDP"] - coef(long)["L1D3HHD_GDP"])

keep <- c("L1D3HHD_GDP", "L1D3NFD_GDP", "L1D3lnRHPIq4")
resA <- list(coef_info(short, vcov_twoway(short), keep[1:2]),
             coef_info(long,  vcov_twoway(long),  keep),
             coef_info(aux,   vcov_twoway(aux),   keep[1:2]))
labelsA <- c(L1D3HHD_GDP  = "$\\Delta_3 d^{HH}_{it-1}$",
             L1D3NFD_GDP  = "$\\Delta_3 d^{F}_{it-1}$",
             L1D3lnRHPIq4 = "$\\Delta_3 \\ln P^{Housing}_{it-1}$")
extraA <- list(
  "Dependent variable"    = c("$\\Delta_3 y_{it+3}$", "$\\Delta_3 y_{it+3}$", "$\\Delta_3 \\ln P^{Housing}_{it-1}$"),
  "Country fixed effects" = rep("\\checkmark", 3),
  "Countries"             = rep(length(unique(h$CountryCode)), 3),
  "Observations"          = c(nobs(short), nobs(long), nobs(aux))
)
write_tex_table(resA, labelsA, extraA, "output/tables/critical_ovb.tex")

# ---- Part B: fixed effects and sub-periods -------------------------------------
fml <- lnGDP_Fd3 ~ L1D3HHD_GDP + L1D3NFD_GDP
mB <- list(
  fit_lm(fml, s),                                                   # pooled OLS
  fit_lm(update(fml, . ~ . + country), s),                          # country FE (Table 3, col. 4)
  fit_lm(update(fml, . ~ . + yr), s),                               # year FE only
  fit_lm(update(fml, . ~ . + country + yr), s),                     # both
  fit_lm(update(fml, . ~ . + country), subset(s, year < 2000)),     # country FE, before 2000
  fit_lm(update(fml, . ~ . + country), subset(s, year >= 2000))     # country FE, 2000 onward
)
resB <- lapply(mB, function(m) coef_info(m, vcov_twoway(m), c("L1D3HHD_GDP", "L1D3NFD_GDP")))
extraB <- list(
  "Country fixed effects" = c("", "\\checkmark", "", "\\checkmark", "\\checkmark", "\\checkmark"),
  "Year fixed effects"    = c("", "", "\\checkmark", "\\checkmark", "", ""),
  "Years $t$"             = c(rep("1964--2009", 4), "1964--1999", "2000--2009"),
  "Observations"          = sapply(mB, nobs)
)
write_tex_table(resB, labelsA[1:2], extraB, "output/tables/critical_fe.tex")

# ---- Print a summary ---------------------------------------------------------
cat("\n06_critical: output/tables/critical_ovb.tex, critical_fe.tex\n")
cat(sprintf("  OVB (house-price sample, N = %d, %d countries): b_HH without house prices = %.3f, with = %.3f\n",
            nobs(short), length(unique(h$CountryCode)), coef(short)["L1D3HHD_GDP"], coef(long)["L1D3HHD_GDP"]))
cat(sprintf("  gamma = %.3f, b(house prices on HH debt) = %.3f, gamma x b = %.3f; actual change = %.3f\n",
            gamma, b_aux, bias, change))
names_B <- c("pooled OLS", "country FE", "year FE only", "country + year FE", "country FE, < 2000", "country FE, >= 2000")
for (j in seq_along(mB)) cat(sprintf("  %-20s N = %3d  b_HH = %6.3f (SE %.3f)\n",
                                     names_B[j], nobs(mB[[j]]), resB[[j]]$b[1], resB[[j]]$se[1]))
