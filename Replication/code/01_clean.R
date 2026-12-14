# =============================================================================
# 01_clean.R - read the authors' raw data and save the analysis file
# Input : data/raw/masterdata_annual.dta  (authors' file, never modified)
# Output: data/clean/msv_annual.rds
# =============================================================================

library(haven)

raw <- read_dta("data/raw/masterdata_annual.dta")

# Variables used in the replication (names as in the authors' data).
# Growth and debt changes are in percentage points (100 x log change, % of GDP).
keep_vars <- c(
  "CountryCode", "countrycode", "c_yr", "year", "Continent",
  "emergingdummy", # 1 = emerging economy, as classified by the authors (website filter)
  "mainsmp1",      # authors' main-sample flag (1 = in main sample)
  "c_mainsmp",     # country belongs to the main sample of 30 countries
  "lnGDP",         # log real GDP
  "lnGDP_Fd3",     # Y: real GDP growth from t to t+3
  "L1D3HHD_GDP",   # X: change in household debt to GDP from t-4 to t-1
  "L1D3NFD_GDP",   # control: change in firm debt to GDP from t-4 to t-1
  "L1D3PD_GDP",    # total private debt (household + firm), Table 3 col. 1
  "L1lnGDP_d1", "L2lnGDP_d1", "L3lnGDP_d1",  # lags of GDP growth (Table 3 col. 5)
  "HHD_GDP", "NFD_GDP", "D5HHD_GDP", "D5NFD_GDP", "lnGDP_d5",  # levels / 5-year changes (Table 7)
  "spr_r_q4",      # sovereign spread over the US, real (Table 7, Eurozone IV)
  "ih_ig10",       # mortgage-sovereign spread (Table 7, 2000s boom IV)
  "L1D3lnRHPIq4"   # change in log real house prices (possible OVB check)
)

missing_vars <- setdiff(keep_vars, names(raw))
if (length(missing_vars) > 0) stop("Variables not found: ", paste(missing_vars, collapse = ", "))

clean <- as.data.frame(zap_labels(raw[, keep_vars]))
clean$mainsmp1[is.na(clean$mainsmp1)] <- 0

saveRDS(clean, "data/clean/msv_annual.rds")

main <- subset(clean, mainsmp1 == 1 & !is.na(lnGDP_Fd3) & !is.na(L1D3HHD_GDP) & !is.na(L1D3NFD_GDP))
cat(sprintf("01_clean: %d country-years in the raw file; main regression sample N = %d, %d countries, %d-%d\n",
            nrow(raw), nrow(main), length(unique(main$countrycode)), min(main$year), max(main$year)))
