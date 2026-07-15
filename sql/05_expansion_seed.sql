-- =============================================================================
-- FINANCE CONTROL TOWER — Expansion Seed Data
-- Budget data, Capex projects, and sample anomalies/alerts
-- Run after 04_expansion_ddl.sql
-- =============================================================================

USE DATABASE FINANCE_CONTROL_TOWER;

-- =============================================================================
-- BUDGETS: Annual budget for FY2025 (derived from actuals with +5% growth target)
-- Budget is set at start of year, so it's a fixed baseline
-- =============================================================================

INSERT INTO BUDGETS.ANNUAL_BUDGET (FISCAL_YEAR, FISCAL_PERIOD, COST_CENTRE_ID, GL_CODE, BUDGET_AMOUNT_AUD, APPROVED_BY)
SELECT
    2025 AS FISCAL_YEAR,
    p.PERIOD,
    cc.COST_CENTRE_ID,
    gl.GL_CODE,
    CASE gl.GL_CODE
        WHEN 'REV-001' THEN cc.STORE_COUNT * 1900000 *
            CASE WHEN p.PERIOD IN (5,6) THEN 1.35 WHEN p.PERIOD = 7 THEN 1.15 ELSE 1.0 END
        WHEN 'REV-002' THEN cc.STORE_COUNT * 340000 *
            CASE WHEN p.PERIOD IN (5,6) THEN 1.5 ELSE 1.0 END
        WHEN 'REV-003' THEN cc.STORE_COUNT * 75000
        WHEN 'COGS-001' THEN -1 * cc.STORE_COUNT * 1220000 *
            CASE WHEN p.PERIOD IN (5,6) THEN 1.35 ELSE 1.0 END
        WHEN 'COGS-002' THEN -1 * cc.STORE_COUNT * 185000
        WHEN 'COGS-003' THEN -1 * cc.STORE_COUNT * 100000 *
            CASE WHEN p.PERIOD = 7 THEN 1.8 ELSE 1.0 END
        WHEN 'WAGE-001' THEN -1 * cc.STORE_COUNT * 430000 *
            CASE WHEN p.PERIOD IN (5,6) THEN 1.25 ELSE 1.0 END
        WHEN 'WAGE-002' THEN -1 * cc.STORE_COUNT * 88000
        WHEN 'WAGE-003' THEN -1 * cc.STORE_COUNT * 38000 *
            CASE WHEN p.PERIOD IN (5,6) THEN 1.6 ELSE 1.0 END
        WHEN 'OPEX-001' THEN -1 * cc.STORE_COUNT * 29000 *
            CASE WHEN p.PERIOD IN (1,2,12) THEN 1.2 ELSE 1.0 END
        WHEN 'OPEX-002' THEN -1 * cc.STORE_COUNT * 16000
        WHEN 'OPEX-003' THEN -1 * cc.STORE_COUNT * 33000
        WHEN 'OPEX-004' THEN -1 * cc.STORE_COUNT * 48000
        WHEN 'SGA-001' THEN -1 * cc.STORE_COUNT * 22000
        WHEN 'SGA-002' THEN -1 * cc.STORE_COUNT * 45000
        WHEN 'SGA-003' THEN -1 * cc.STORE_COUNT * 18000
        ELSE 0
    END AS BUDGET_AMOUNT_AUD,
    'CFO Office' AS APPROVED_BY
FROM ACTUALS.COST_CENTRE_HIER cc
CROSS JOIN (SELECT ROW_NUMBER() OVER (ORDER BY SEQ4()) AS PERIOD FROM TABLE(GENERATOR(ROWCOUNT => 12))) p
CROSS JOIN ACTUALS.PNL_STRUCTURE gl
WHERE gl.GL_CODE NOT IN ('GM-001', 'EBIT-001', 'TAX-001', 'NPAT-001')
  AND cc.DIVISION = 'Kmart Stores';

-- Target Stores budget (smaller scale)
INSERT INTO BUDGETS.ANNUAL_BUDGET (FISCAL_YEAR, FISCAL_PERIOD, COST_CENTRE_ID, GL_CODE, BUDGET_AMOUNT_AUD, APPROVED_BY)
SELECT
    2025 AS FISCAL_YEAR,
    p.PERIOD,
    cc.COST_CENTRE_ID,
    gl.GL_CODE,
    CASE gl.GL_CODE
        WHEN 'REV-001' THEN cc.STORE_COUNT * 1500000 *
            CASE WHEN p.PERIOD IN (5,6) THEN 1.30 WHEN p.PERIOD = 7 THEN 1.10 ELSE 1.0 END
        WHEN 'REV-002' THEN cc.STORE_COUNT * 250000 *
            CASE WHEN p.PERIOD IN (5,6) THEN 1.4 ELSE 1.0 END
        WHEN 'REV-003' THEN cc.STORE_COUNT * 40000
        WHEN 'COGS-001' THEN -1 * cc.STORE_COUNT * 980000 *
            CASE WHEN p.PERIOD IN (5,6) THEN 1.30 ELSE 1.0 END
        WHEN 'COGS-002' THEN -1 * cc.STORE_COUNT * 140000
        WHEN 'COGS-003' THEN -1 * cc.STORE_COUNT * 80000 *
            CASE WHEN p.PERIOD = 7 THEN 1.7 ELSE 1.0 END
        WHEN 'WAGE-001' THEN -1 * cc.STORE_COUNT * 380000 *
            CASE WHEN p.PERIOD IN (5,6) THEN 1.20 ELSE 1.0 END
        WHEN 'WAGE-002' THEN -1 * cc.STORE_COUNT * 75000
        WHEN 'WAGE-003' THEN -1 * cc.STORE_COUNT * 30000 *
            CASE WHEN p.PERIOD IN (5,6) THEN 1.5 ELSE 1.0 END
        WHEN 'OPEX-001' THEN -1 * cc.STORE_COUNT * 25000 *
            CASE WHEN p.PERIOD IN (1,2,12) THEN 1.2 ELSE 1.0 END
        WHEN 'OPEX-002' THEN -1 * cc.STORE_COUNT * 14000
        WHEN 'OPEX-003' THEN -1 * cc.STORE_COUNT * 28000
        WHEN 'OPEX-004' THEN -1 * cc.STORE_COUNT * 35000
        WHEN 'SGA-001' THEN -1 * cc.STORE_COUNT * 18000
        WHEN 'SGA-002' THEN -1 * cc.STORE_COUNT * 38000
        WHEN 'SGA-003' THEN -1 * cc.STORE_COUNT * 15000
        ELSE 0
    END AS BUDGET_AMOUNT_AUD,
    'CFO Office' AS APPROVED_BY
FROM ACTUALS.COST_CENTRE_HIER cc
CROSS JOIN (SELECT ROW_NUMBER() OVER (ORDER BY SEQ4()) AS PERIOD FROM TABLE(GENERATOR(ROWCOUNT => 12))) p
CROSS JOIN ACTUALS.PNL_STRUCTURE gl
WHERE gl.GL_CODE NOT IN ('GM-001', 'EBIT-001', 'TAX-001', 'NPAT-001')
  AND cc.DIVISION = 'Target Stores';

-- Anko Global budget
INSERT INTO BUDGETS.ANNUAL_BUDGET (FISCAL_YEAR, FISCAL_PERIOD, COST_CENTRE_ID, GL_CODE, BUDGET_AMOUNT_AUD, APPROVED_BY)
SELECT
    2025 AS FISCAL_YEAR,
    p.PERIOD,
    cc.COST_CENTRE_ID,
    gl.GL_CODE,
    CASE gl.GL_CODE
        WHEN 'REV-001' THEN 0
        WHEN 'REV-002' THEN 2800000
        WHEN 'REV-003' THEN 4500000
        WHEN 'COGS-001' THEN -4200000
        WHEN 'COGS-002' THEN -650000
        WHEN 'COGS-003' THEN -180000
        WHEN 'WAGE-001' THEN -320000
        WHEN 'WAGE-002' THEN -280000
        WHEN 'WAGE-003' THEN -45000
        WHEN 'OPEX-001' THEN -35000
        WHEN 'OPEX-002' THEN -20000
        WHEN 'OPEX-003' THEN -15000
        WHEN 'OPEX-004' THEN -380000
        WHEN 'SGA-001' THEN -180000
        WHEN 'SGA-002' THEN -250000
        WHEN 'SGA-003' THEN -120000
        ELSE 0
    END AS BUDGET_AMOUNT_AUD,
    'CFO Office' AS APPROVED_BY
FROM ACTUALS.COST_CENTRE_HIER cc
CROSS JOIN (SELECT ROW_NUMBER() OVER (ORDER BY SEQ4()) AS PERIOD FROM TABLE(GENERATOR(ROWCOUNT => 12))) p
CROSS JOIN ACTUALS.PNL_STRUCTURE gl
WHERE gl.GL_CODE NOT IN ('GM-001', 'EBIT-001', 'TAX-001', 'NPAT-001')
  AND cc.DIVISION = 'Anko Global';

-- =============================================================================
-- CAPEX: Capital projects pipeline
-- =============================================================================

INSERT INTO CAPEX.PROJECTS (PROJECT_NAME, PROJECT_TYPE, DIVISION, REGION, APPROVED_BUDGET_AUD, SPENT_TO_DATE_AUD, FORECAST_TOTAL_AUD, STATUS, START_DATE, TARGET_COMPLETE, EXPECTED_ROI_PCT, PAYBACK_MONTHS, APPROVED_BY, NOTES)
VALUES
('Kmart Marsden Park (New Store)', 'NEW_STORE', 'Kmart Stores', 'NSW', 12500000, 8200000, 12800000, 'IN_PROGRESS', '2024-09-01', '2025-06-30', 18.5, 36, 'Ian Bailey', 'Western Sydney growth corridor — high foot traffic location near new housing estate'),
('Kmart Ballarat Refresh', 'REFURB', 'Kmart Stores', 'VIC', 3200000, 3100000, 3150000, 'IN_PROGRESS', '2024-07-15', '2025-03-31', 12.0, 24, 'Ian Bailey', 'Full refit including Anko corner concept and self-checkout expansion'),
('Target Chadstone Conversion', 'REFURB', 'Target Stores', 'VIC', 8500000, 2100000, 8500000, 'APPROVED', '2025-02-01', '2025-11-30', 22.0, 30, 'Ian Bailey', 'Convert underperforming Target to Kmart format with full Anko integration'),
('Anko India Expansion (Mumbai)', 'ANKO_EXPANSION', 'Anko Global', 'WA_SA_OTHER', 15000000, 4500000, 16200000, 'IN_PROGRESS', '2024-06-01', '2025-12-31', 25.0, 48, 'Guy Russo', 'Phase 1: 5 standalone Anko stores in Mumbai metro area. Market testing prior to 50-store rollout'),
('Anko UK Market Entry', 'ANKO_EXPANSION', 'Anko Global', 'WA_SA_OTHER', 22000000, 1200000, 22000000, 'PROPOSED', '2025-07-01', '2026-12-31', 15.0, 60, NULL, 'Proposed: 10 stores in Greater London. Depends on India Phase 1 results. Board approval pending Q2 FY26'),
('Kmart Online Platform v3', 'TECHNOLOGY', 'Kmart Stores', 'NSW', 6800000, 5400000, 6900000, 'IN_PROGRESS', '2024-04-01', '2025-04-30', 30.0, 18, 'Ian Bailey', 'Headless commerce replatform — expected 40% improvement in conversion rate'),
('Kmart Cairns (New Store)', 'NEW_STORE', 'Kmart Stores', 'QLD', 9800000, 1500000, 9800000, 'APPROVED', '2025-01-15', '2025-09-30', 16.0, 42, 'Ian Bailey', 'North QLD market gap following Target closure. Strong demographic growth area'),
('Self-Checkout Rollout Phase 3', 'TECHNOLOGY', 'Kmart Stores', 'VIC', 4200000, 3800000, 4100000, 'IN_PROGRESS', '2024-08-01', '2025-05-31', 35.0, 14, 'Ian Bailey', 'Remaining 45 stores — reduces checkout labour by 2.1 FTE per store on average'),
('DC Automation (Truganina)', 'TECHNOLOGY', 'Kmart Stores', 'VIC', 18000000, 6000000, 18500000, 'IN_PROGRESS', '2024-03-01', '2025-10-31', 20.0, 36, 'Ian Bailey', 'Automated picking and packing for online orders. Reduces fulfilment cost by 45%'),
('Kmart Rockingham (New Store)', 'NEW_STORE', 'Kmart Stores', 'WA_SA_OTHER', 11000000, 0, 11000000, 'PROPOSED', '2025-09-01', '2026-06-30', 14.0, 48, NULL, 'Proposed for FY26. WA population growth corridor. Awaiting board approval');

-- Monthly spend for active projects
INSERT INTO CAPEX.MONTHLY_SPEND (PROJECT_ID, FISCAL_YEAR, FISCAL_PERIOD, AMOUNT_AUD, CATEGORY, IS_COMMITTED)
SELECT
    p.PROJECT_ID,
    2025,
    m.PERIOD,
    CASE
        WHEN p.PROJECT_TYPE = 'NEW_STORE' THEN p.APPROVED_BUDGET_AUD / 10 * (0.8 + UNIFORM(0, 0.4, RANDOM())::FLOAT)
        WHEN p.PROJECT_TYPE = 'TECHNOLOGY' THEN p.APPROVED_BUDGET_AUD / 12 * (0.7 + UNIFORM(0, 0.6, RANDOM())::FLOAT)
        ELSE p.APPROVED_BUDGET_AUD / 14 * (0.6 + UNIFORM(0, 0.8, RANDOM())::FLOAT)
    END,
    CASE MOD(m.PERIOD, 5)
        WHEN 0 THEN 'CONSTRUCTION'
        WHEN 1 THEN 'FIT_OUT'
        WHEN 2 THEN 'EQUIPMENT'
        WHEN 3 THEN 'TECHNOLOGY'
        ELSE 'OTHER'
    END,
    CASE WHEN m.PERIOD <= 9 THEN TRUE ELSE FALSE END
FROM CAPEX.PROJECTS p
CROSS JOIN (SELECT ROW_NUMBER() OVER (ORDER BY SEQ4()) AS PERIOD FROM TABLE(GENERATOR(ROWCOUNT => 12))) m
WHERE p.STATUS IN ('IN_PROGRESS', 'APPROVED');

-- =============================================================================
-- INTELLIGENCE: Sample anomalies detected
-- =============================================================================

INSERT INTO INTELLIGENCE.ANOMALIES (FISCAL_YEAR, FISCAL_PERIOD, COST_CENTRE_ID, GL_CODE, ACTUAL_AMOUNT, EXPECTED_AMOUNT, DEVIATION_PCT, SEVERITY, AI_COMMENTARY, STATUS)
VALUES
(2025, 5, 'KM-QLD-01', 'WAGE-003', -980000, -620000, 58.1, 'HIGH', 'Overtime costs in Metro Brisbane spiked 58% above expected during P5 (November). Root cause: staff shortages due to flooding event forced extended shifts across 6 stores for 2 weeks. Recommendation: Review disaster staffing contingency plans and consider temporary agency partnerships.', 'NEW'),
(2025, 8, 'KM-VIC-02', 'OPEX-003', -520000, -352000, 47.7, 'HIGH', 'Shrinkage in Metro Melbourne West exceeded expectations by 48% in P8. Pattern suggests organised retail crime targeting 3 specific stores (Sunshine, Footscray, Melton). Recommendation: Escalate to loss prevention team and review CCTV coverage.', 'ACKNOWLEDGED'),
(2025, 6, 'TG-QLD-02', 'REV-001', 3200000, 4100000, -22.0, 'HIGH', 'Target Gold Coast in-store revenue fell 22% below expected in P6 (December). Unusual for Christmas period. Likely impact of nearby Kmart opening (Robina) cannibalising Target foot traffic. Consider accelerating conversion timeline.', 'NEW'),
(2025, 9, 'KM-NSW-01', 'OPEX-001', -485000, -336000, 44.3, 'MEDIUM', 'Utilities cost in Metro Sydney CBD 44% above forecast in P9. Driven by extreme heat event (5 consecutive days >40C) forcing extended HVAC operation and peak-rate electricity. One-off seasonal impact — unlikely to recur.', 'RESOLVED'),
(2025, 7, 'AK-WA-01', 'COGS-002', -1850000, -1300000, 42.3, 'MEDIUM', 'Anko India freight costs exceeded plan by 42% in P7. Red Sea shipping disruptions forced air freight for time-critical inventory. Supply chain team implementing dual-routing strategy to mitigate future occurrences.', 'ACKNOWLEDGED'),
(2025, 10, 'KM-WA-02', 'WAGE-001', -2800000, -2580000, 8.5, 'LOW', 'Store wages in Metro Adelaide running 8.5% above budget in P10. Driven by new enterprise agreement wage increase (3.8%) exceeding budgeted 2.5%. Systemic impact — will affect all periods going forward.', 'NEW'),
(2025, 4, 'KM-NSW-03', 'REV-002', 4800000, 3520000, 36.4, 'MEDIUM', 'Online revenue in Metro Sydney South 36% above expectations in P4. Positive anomaly driven by viral TikTok campaign for homewares range. Marketing team leveraging momentum with targeted digital spend.', 'RESOLVED');

-- =============================================================================
-- INTELLIGENCE: Predictive alerts
-- =============================================================================

INSERT INTO INTELLIGENCE.PREDICTIVE_ALERTS (ALERT_TYPE, METRIC_NAME, CURRENT_VALUE, THRESHOLD_VALUE, PREDICTED_BREACH_DATE, SEVERITY, DIVISION, REGION, AI_RECOMMENDATION, STATUS)
VALUES
('THRESHOLD_BREACH', 'EBIT Margin %', 7.2, 6.0, '2025-05-15', 'HIGH', 'Anko Global', NULL, 'Anko Global EBIT margin declining at 0.4pp per period. At current trajectory, will breach 6% floor by P11. Primary drivers: freight cost inflation (+12% YoY) and India ramp-up losses. Recommend: (1) Renegotiate shipping contracts, (2) Defer UK expansion until India breakeven, (3) Consider price increase on premium Anko lines.', 'ACTIVE'),
('TREND_REVERSAL', 'Revenue Growth YoY %', 2.1, 5.0, '2025-04-01', 'MEDIUM', 'Target Stores', 'QLD', 'Target QLD revenue growth has decelerated from 8.2% to 2.1% over 4 periods. If trend continues, will turn negative by P12. Correlation with new Kmart store openings in region (r=0.87). Recommend: Accelerate Target-to-Kmart conversion program for underperforming QLD stores.', 'ACTIVE'),
('FORECAST_MISS', 'Casual Labour Ratio', 0.42, 0.35, '2025-06-01', 'MEDIUM', 'Kmart Stores', 'VIC', 'Victorian casual labour ratio at 42% vs 35% target. Trend is increasing (+1.2pp per period). Creates enterprise agreement compliance risk and impacts service quality scores. Recommend: Convert 180 casuals to part-time permanent across VIC region. Estimated annual cost: $2.1M, offset by reduced recruitment churn of $1.4M.', 'ACTIVE'),
('THRESHOLD_BREACH', 'Capex Utilisation %', 92, 100, '2025-07-31', 'LOW', 'Kmart Stores', NULL, 'FY25 capex budget is 92% committed with 3 months remaining. Two proposed projects (Rockingham, UK entry) total $33M but only $8.2M headroom exists. Board must prioritise: recommend Rockingham (higher ROI, lower risk) over UK entry (defer to FY26).', 'ACTIVE'),
('TREND_REVERSAL', 'NPS Score', 62, 65, '2025-03-15', 'LOW', 'Kmart Stores', 'NSW', 'NSW NPS has dropped from 71 to 62 over 5 periods. Customer feedback themes: (1) checkout wait times post self-checkout rollout, (2) stock availability in homewares. Correlates with DC automation teething issues. Recommend: Temporary reallocation of 1 staff per store to assisted checkout.', 'ACTIVE');
