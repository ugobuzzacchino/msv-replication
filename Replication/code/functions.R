# =============================================================================
# functions.R - small helpers used by the other scripts
# =============================================================================

library(sandwich)

# Standard errors clustered by country AND year (two-way).
# This matches the authors' Stata command `xtivreg2 ..., fe cluster(CountryCode year)`,
# which applies no small-sample correction. So: type = "HC0", cadjust = FALSE.
vcov_twoway <- function(model) {
  vcovCL(model, cluster = ~ CountryCode + year, type = "HC0", cadjust = FALSE)
}

# Standard errors clustered by country only (one-way), no small-sample correction.
vcov_country <- function(model) {
  vcovCL(model, cluster = ~ CountryCode, type = "HC0", cadjust = FALSE)
}

# Within R-squared: share of the within-country variation in y that the model explains.
# This is the R-squared that xtivreg2 with the fe option reports.
within_r2 <- function(model, data) {
  mf <- model.frame(model)
  y  <- model.response(mf)
  id <- data[rownames(mf), "CountryCode"]   # match estimation rows by row name
  y_within <- y - ave(y, id)
  1 - sum(residuals(model)^2) / sum(y_within^2)
}

# Number of countries in the estimation sample of a model
n_countries <- function(model, data) {
  length(unique(data[rownames(model.frame(model)), "CountryCode"]))
}

# Significance stars as in the paper: + p<0.10, * p<0.05, ** p<0.01
stars <- function(p) {
  ifelse(p < 0.01, "^{**}", ifelse(p < 0.05, "^{*}", ifelse(p < 0.10, "^{+}", "")))
}

# Collect coefficient, standard error and p-value for the variables in `keep`.
# p-values use the normal distribution (large-sample, as in xtivreg2 and ivregress).
coef_info <- function(model, vcov_matrix, keep) {
  b  <- coef(model)[keep]
  se <- sqrt(diag(vcov_matrix)[keep])
  p  <- 2 * pnorm(-abs(b / se))
  data.frame(var = keep, b = b, se = se, p = p, row.names = NULL)
}

# Write a booktabs LaTeX table (tabular only, so the report adds caption and notes).
#   results : list of data.frames from coef_info(), one per column
#   labels  : named vector, variable name -> label shown in the table
#   extra   : named list of character vectors, one entry per column (e.g. FE rows)
write_tex_table <- function(results, labels, extra, file, digits = 3) {
  k   <- length(results)
  fmt <- function(x) formatC(x, format = "f", digits = digits)
  lines <- c(
    paste0("\\begin{tabular}{l", strrep("c", k), "}"),
    "\\toprule",
    paste0(" & ", paste0("(", seq_len(k), ")", collapse = " & "), " \\\\"),
    "\\midrule"
  )
  for (v in names(labels)) {
    est <- se <- character(k)
    for (j in seq_len(k)) {
      r <- results[[j]][results[[j]]$var == v, ]
      if (nrow(r) == 1) {
        est[j] <- paste0("$", fmt(r$b), stars(r$p), "$")
        se[j]  <- paste0("(", fmt(r$se), ")")
      }
    }
    lines <- c(lines,
               paste0(labels[[v]], " & ", paste(est, collapse = " & "), " \\\\"),
               paste0(" & ", paste(se, collapse = " & "), " \\\\[2pt]"))
  }
  lines <- c(lines, "\\midrule")
  for (row in names(extra)) {
    lines <- c(lines, paste0(row, " & ", paste(extra[[row]], collapse = " & "), " \\\\"))
  }
  lines <- c(lines, "\\bottomrule", "\\end{tabular}")
  writeLines(lines, file)
  invisible(lines)
}
