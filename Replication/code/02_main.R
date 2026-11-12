# =============================================================================
# 02_main.R - replicate Table 3 ("Household Debt Expansion Predicts Lower Growth")
# Model (country fixed effects alpha_i):
#   GDP growth t..t+3 = alpha_i + b_HH * dHH(t-4..t-1) + b_F * dF(t-4..t-1) + e
# Standard errors: two-way clustered by country and year, as in the authors' code.
# Output: output/tables/table3.tex
# =============================================================================

source("code/functions.R")

d <- readRDS("data/clean/msv_annual.rds")

# Sample rule from the authors' do-file: mainsmp1 == 1 and firm debt not missing
s <- subset(d, mainsmp1 == 1 & !is.na(L1D3NFD_GDP))
s$country <- factor(s$CountryCode)
s$yr      <- factor(s$year)

# Country fixed effects enter as country dummies (same estimates as the within estimator)
m1 <- lm(lnGDP_Fd3 ~ L1D3PD_GDP + country, data = s)
m2 <- lm(lnGDP_Fd3 ~ L1D3HHD_GDP + country, data = s)
m3 <- lm(lnGDP_Fd3 ~ L1D3NFD_GDP + country, data = s)
m4 <- lm(lnGDP_Fd3 ~ L1D3HHD_GDP + L1D3NFD_GDP + country, data = s)        # main column
m5 <- lm(lnGDP_Fd3 ~ L1lnGDP_d1 + L2lnGDP_d1 + L3lnGDP_d1 +
           L1D3HHD_GDP + L1D3NFD_GDP + country, data = s)                    # + lags of growth
# Not in Table 3: add year fixed effects (paper, Section 7.3, reports about -0.22)
m6 <- lm(lnGDP_Fd3 ~ L1D3HHD_GDP + L1D3NFD_GDP + country + yr, data = s)

models <- list(m1, m2, m3, m4, m5, m6)
keep   <- c("L1D3PD_GDP", "L1D3HHD_GDP", "L1D3NFD_GDP")
res    <- lapply(models, function(m) coef_info(m, vcov_twoway(m), intersect(keep, names(coef(m)))))

n_obs  <- sapply(models, nobs)
n_ctry <- sapply(models, n_countries, data = s)
r2w    <- sapply(models, within_r2, data = s)

# Test of equal coefficients on household and firm debt (columns 4 and 5)
p_equal <- sapply(models, function(m) {
  if (!all(c("L1D3HHD_GDP", "L1D3NFD_GDP") %in% names(coef(m)))) return("")
  V <- vcov_twoway(m); g <- c(L1D3HHD_GDP = 1, L1D3NFD_GDP = -1)
  diff <- sum(g * coef(m)[names(g)]); se <- sqrt(t(g) %*% V[names(g), names(g)] %*% g)
  formatC(2 * pnorm(-abs(diff / se)), format = "f", digits = 3)
})
p_equal[6] <- ""

labels <- c(L1D3PD_GDP  = "$\\Delta_3 d^{Private}_{it-1}$",
            L1D3HHD_GDP = "$\\Delta_3 d^{HH}_{it-1}$",
            L1D3NFD_GDP = "$\\Delta_3 d^{F}_{it-1}$")
extra <- list(
  "Country fixed effects"                 = rep("\\checkmark", 6),
  "Lags of GDP growth"                    = c("", "", "", "", "\\checkmark", ""),
  "Year fixed effects"                    = c("", "", "", "", "", "\\checkmark"),
  "Test $\\beta_{HH}=\\beta_F$, p-value"  = p_equal,
  "Within $R^2$"                          = formatC(r2w, format = "f", digits = 3),
  "Countries"                             = n_ctry,
  "Observations"                          = n_obs
)
write_tex_table(res, labels, extra, "output/tables/table3.tex")

# ---- Check against the numbers published in the paper -----------------------
b4  <- res[[4]]; b6 <- res[[6]]
se2_country <- sqrt(diag(vcov_country(m2)))["L1D3HHD_GDP"]
se2_twoway  <- res[[2]]$se[res[[2]]$var == "L1D3HHD_GDP"]
check <- data.frame(
  quantity = c("Col. 4: b_HH", "Col. 2: SE of b_HH, country cluster", "Col. 2: SE of b_HH, two-way cluster",
               "+ year FE: b_HH", "SD of dHH in sample (pp)", "1 SD effect on 3-yr growth (pp)"),
  paper    = c(-0.34, 0.068, 0.077, -0.22, 6.2, -2.1),
  ours     = round(c(b4$b[b4$var == "L1D3HHD_GDP"], se2_country, se2_twoway,
                     b6$b[b6$var == "L1D3HHD_GDP"], sd(model.frame(m4)$L1D3HHD_GDP),
                     b4$b[b4$var == "L1D3HHD_GDP"] * sd(model.frame(m4)$L1D3HHD_GDP)), 3)
)
cat("\n02_main: Table 3 written to output/tables/table3.tex\n")
print(check, row.names = FALSE)
