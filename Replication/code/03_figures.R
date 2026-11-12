# =============================================================================
# 03_figures.R - replicate Figure 3 (scatter plots of future growth on past
#                household debt expansion)
# Output: output/figures/fig3a_scatter_hh.pdf          (raw relationship)
#         output/figures/fig3b_scatter_hh_partial.pdf  (firm debt partialled out)
# =============================================================================

library(ggplot2)

d <- readRDS("data/clean/msv_annual.rds")

# Smoother: the authors use Stata's `lowess` (bandwidth 0.8, no robustness
# iterations). R's lowess() with f = 0.8 and iter = 0 is the same estimator.
# Note: in the do-file the smoother is fitted on ALL observations with data,
# not only on the main sample. We copy this choice to match the figure.
smooth_line <- function(x, y) {
  ok <- !is.na(x) & !is.na(y)
  as.data.frame(lowess(x[ok], y[ok], f = 0.8, iter = 0))
}

scatter_plot <- function(df, xvar, xlab, lowess_df, file) {
  p <- ggplot(df, aes(x = .data[[xvar]], y = lnGDP_Fd3)) +
    geom_text(aes(label = c_yr), size = 1.3, colour = "grey60") +
    geom_smooth(method = "lm", formula = y ~ x, se = FALSE, colour = "black", linewidth = 0.8) +
    geom_line(data = lowess_df, aes(x = x, y = y), linetype = "dashed", colour = "black") +
    labs(x = xlab, y = "GDP growth, t to t+3 (pp)") +
    theme_classic(base_size = 10)
  ggsave(file, p, width = 6, height = 4.2)
  invisible(p)
}

main <- subset(d, mainsmp1 == 1 & !is.na(lnGDP_Fd3) & !is.na(L1D3HHD_GDP))

# (a) Raw relationship. Lowess shown only for x > -10, as in the do-file.
lw_a <- smooth_line(d$L1D3HHD_GDP, d$lnGDP_Fd3)
lw_a <- subset(lw_a, x > -10)
scatter_plot(main, "L1D3HHD_GDP", "Household debt to GDP expansion, t-4 to t-1 (pp)",
             lw_a, "output/figures/fig3a_scatter_hh.pdf")

# (b) Firm debt partialled out: residual of household debt change after a
#     regression on the firm debt change (sample: growth not missing).
aux <- subset(d, !is.na(lnGDP_Fd3) & !is.na(L1D3HHD_GDP) & !is.na(L1D3NFD_GDP))
aux$r_hh <- residuals(lm(L1D3HHD_GDP ~ L1D3NFD_GDP, data = aux))
lw_b <- smooth_line(aux$r_hh, aux$lnGDP_Fd3)
lw_b <- subset(lw_b, x > -15)
scatter_plot(subset(aux, mainsmp1 == 1), "r_hh",
             "Household debt to GDP expansion, t-4 to t-1, firm debt partialled out (pp)",
             lw_b, "output/figures/fig3b_scatter_hh_partial.pdf")

# Figure (a) uses mainsmp1 == 1 without requiring firm debt, as in the do-file,
# so it has slightly more points than the regression sample (705 vs 695).
cat(sprintf("03_figures: 2 figures written to output/figures/ (points in panel a: %d)\n", nrow(main)))
