/** App title — displayed in the nav header and browser tab */
export const APP_TITLE = "Finance Control Tower"

/** Path to the logo in /public (used in the header and as favicon) */
export const LOGO_SRC = "/icon.svg"

/** Database constants */
export const DB = "FINANCE_CONTROL_TOWER"
export const SCHEMA_ACTUALS = `${DB}.ACTUALS`
export const SCHEMA_INPUTS = `${DB}.INPUTS`
export const SCHEMA_SCENARIOS = `${DB}.SCENARIOS`
export const SCHEMA_FORECASTS = `${DB}.FORECASTS`
export const SCHEMA_BUDGETS = `${DB}.BUDGETS`
export const SCHEMA_CAPEX = `${DB}.CAPEX`
export const SCHEMA_INTELLIGENCE = `${DB}.INTELLIGENCE`
export const SCHEMA_TRADE = `${DB}.TRADE`

/** Fiscal year configuration (Australian FY = Jul–Jun) */
const now = new Date()
const currentMonth = now.getMonth() + 1 // 1-12
const currentCalYear = now.getFullYear()
export const CURRENT_FY = currentMonth >= 7 ? currentCalYear + 1 : currentCalYear
export const PRIOR_FY = CURRENT_FY - 1
export const NEXT_FY = CURRENT_FY + 1
export const FY_LABEL = `FY${CURRENT_FY}`
export const FY_PRIOR_LABEL = `FY${PRIOR_FY}`
export const FY_NEXT_LABEL = `FY${NEXT_FY}`
