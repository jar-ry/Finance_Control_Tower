-- =============================================================================
-- FINANCE CONTROL TOWER — Seed Data (Synthetic financials for demo)
-- Run after 01_ddl.sql
-- =============================================================================

USE DATABASE FINANCE_CONTROL_TOWER;

-- =============================================================================
-- COST CENTRE HIERARCHY (3 Divisions × 4 Regions × 5 Store Clusters each = 60)
-- =============================================================================

INSERT INTO ACTUALS.COST_CENTRE_HIER (COST_CENTRE_ID, COST_CENTRE_NAME, DIVISION, REGION, STORE_CLUSTER, STORE_COUNT)
VALUES
-- KMART STORES
('KM-NSW-01', 'Metro Sydney CBD',          'Kmart Stores', 'NSW', 'Metro Sydney CBD', 8),
('KM-NSW-02', 'Metro Sydney West',         'Kmart Stores', 'NSW', 'Metro Sydney West', 12),
('KM-NSW-03', 'Metro Sydney South',        'Kmart Stores', 'NSW', 'Metro Sydney South', 10),
('KM-NSW-04', 'Regional NSW North',        'Kmart Stores', 'NSW', 'Regional NSW North', 7),
('KM-NSW-05', 'Regional NSW South',        'Kmart Stores', 'NSW', 'Regional NSW South', 6),
('KM-VIC-01', 'Metro Melbourne Inner',     'Kmart Stores', 'VIC', 'Metro Melbourne Inner', 9),
('KM-VIC-02', 'Metro Melbourne West',      'Kmart Stores', 'VIC', 'Metro Melbourne West', 11),
('KM-VIC-03', 'Metro Melbourne East',      'Kmart Stores', 'VIC', 'Metro Melbourne East', 10),
('KM-VIC-04', 'Regional VIC',              'Kmart Stores', 'VIC', 'Regional VIC', 8),
('KM-VIC-05', 'Metro Melbourne South',     'Kmart Stores', 'VIC', 'Metro Melbourne South', 7),
('KM-QLD-01', 'Metro Brisbane',            'Kmart Stores', 'QLD', 'Metro Brisbane', 10),
('KM-QLD-02', 'Gold Coast',                'Kmart Stores', 'QLD', 'Gold Coast', 6),
('KM-QLD-03', 'Sunshine Coast',            'Kmart Stores', 'QLD', 'Sunshine Coast', 4),
('KM-QLD-04', 'Regional QLD North',        'Kmart Stores', 'QLD', 'Regional QLD North', 5),
('KM-QLD-05', 'Regional QLD South',        'Kmart Stores', 'QLD', 'Regional QLD South', 4),
('KM-WA-01', 'Metro Perth',                'Kmart Stores', 'WA_SA_OTHER', 'Metro Perth', 8),
('KM-WA-02', 'Metro Adelaide',             'Kmart Stores', 'WA_SA_OTHER', 'Metro Adelaide', 6),
('KM-WA-03', 'Regional WA',               'Kmart Stores', 'WA_SA_OTHER', 'Regional WA', 4),
('KM-WA-04', 'Tasmania',                   'Kmart Stores', 'WA_SA_OTHER', 'Tasmania', 3),
('KM-WA-05', 'NT & ACT',                   'Kmart Stores', 'WA_SA_OTHER', 'NT & ACT', 3),
-- TARGET STORES
('TG-NSW-01', 'Target Metro Sydney',       'Target Stores', 'NSW', 'Target Metro Sydney', 6),
('TG-NSW-02', 'Target Regional NSW',       'Target Stores', 'NSW', 'Target Regional NSW', 5),
('TG-NSW-03', 'Target Inner West',         'Target Stores', 'NSW', 'Target Inner West', 4),
('TG-NSW-04', 'Target Northern Sydney',    'Target Stores', 'NSW', 'Target Northern Sydney', 3),
('TG-NSW-05', 'Target Western Sydney',     'Target Stores', 'NSW', 'Target Western Sydney', 5),
('TG-VIC-01', 'Target Metro Melbourne',    'Target Stores', 'VIC', 'Target Metro Melbourne', 7),
('TG-VIC-02', 'Target Regional VIC',       'Target Stores', 'VIC', 'Target Regional VIC', 4),
('TG-VIC-03', 'Target Eastern Suburbs',    'Target Stores', 'VIC', 'Target Eastern Suburbs', 3),
('TG-VIC-04', 'Target Geelong Corridor',   'Target Stores', 'VIC', 'Target Geelong Corridor', 3),
('TG-VIC-05', 'Target Mornington',         'Target Stores', 'VIC', 'Target Mornington', 2),
('TG-QLD-01', 'Target Metro Brisbane',     'Target Stores', 'QLD', 'Target Metro Brisbane', 5),
('TG-QLD-02', 'Target Gold Coast',         'Target Stores', 'QLD', 'Target Gold Coast', 3),
('TG-QLD-03', 'Target Regional QLD',       'Target Stores', 'QLD', 'Target Regional QLD', 4),
('TG-QLD-04', 'Target Cairns',             'Target Stores', 'QLD', 'Target Cairns', 2),
('TG-QLD-05', 'Target Townsville',         'Target Stores', 'QLD', 'Target Townsville', 2),
('TG-WA-01', 'Target Metro Perth',         'Target Stores', 'WA_SA_OTHER', 'Target Metro Perth', 4),
('TG-WA-02', 'Target Adelaide',            'Target Stores', 'WA_SA_OTHER', 'Target Adelaide', 3),
('TG-WA-03', 'Target Regional WA',         'Target Stores', 'WA_SA_OTHER', 'Target Regional WA', 2),
('TG-WA-04', 'Target Tasmania',            'Target Stores', 'WA_SA_OTHER', 'Target Tasmania', 2),
('TG-WA-05', 'Target NT',                  'Target Stores', 'WA_SA_OTHER', 'Target NT', 1),
-- ANKO GLOBAL
('AK-NSW-01', 'Anko AU Distribution East', 'Anko Global', 'NSW', 'Anko AU Distribution East', 1),
('AK-NSW-02', 'Anko AU Online East',       'Anko Global', 'NSW', 'Anko AU Online East', 1),
('AK-VIC-01', 'Anko HQ & Design',          'Anko Global', 'VIC', 'Anko HQ & Design', 1),
('AK-VIC-02', 'Anko AU Distribution South','Anko Global', 'VIC', 'Anko AU Distribution South', 1),
('AK-QLD-01', 'Anko AU Distribution North','Anko Global', 'QLD', 'Anko AU Distribution North', 1),
('AK-WA-01', 'Anko International - India', 'Anko Global', 'WA_SA_OTHER', 'Anko International India', 1),
('AK-WA-02', 'Anko International - UK',    'Anko Global', 'WA_SA_OTHER', 'Anko International UK', 1),
('AK-WA-03', 'Anko International - Canada','Anko Global', 'WA_SA_OTHER', 'Anko International Canada', 1),
('AK-QLD-02', 'Anko Asia Sourcing',        'Anko Global', 'QLD', 'Anko Asia Sourcing', 1),
('AK-VIC-03', 'Anko Product Development',  'Anko Global', 'VIC', 'Anko Product Development', 1);

-- =============================================================================
-- P&L STRUCTURE
-- =============================================================================

INSERT INTO ACTUALS.PNL_STRUCTURE (GL_CODE, GL_NAME, PNL_LEVEL_1, PNL_LEVEL_2, SIGN_CONVENTION, SORT_ORDER, MAX_COGS_PCT)
VALUES
('REV-001', 'In-Store Revenue',            'Revenue',       'Sales Revenue', 1, 10, NULL),
('REV-002', 'Online Revenue',              'Revenue',       'Sales Revenue', 1, 20, NULL),
('REV-003', 'Wholesale Revenue',           'Revenue',       'Wholesale', 1, 30, NULL),
('COGS-001', 'Cost of Goods Sold',         'COGS',          'Direct Costs', -1, 100, 0.72),
('COGS-002', 'Freight & Logistics',        'COGS',          'Direct Costs', -1, 110, 0.12),
('COGS-003', 'Markdown Allowance',         'COGS',          'Markdowns', -1, 120, 0.15),
('GM-001', 'Gross Margin',                 'Gross Margin',  'Subtotal', 1, 200, NULL),
('WAGE-001', 'Store Wages',                'Opex',          'People Costs', -1, 300, NULL),
('WAGE-002', 'Management Salaries',        'Opex',          'People Costs', -1, 310, NULL),
('WAGE-003', 'Overtime & Allowances',      'Opex',          'People Costs', -1, 320, NULL),
('OPEX-001', 'Utilities',                  'Opex',          'Store Costs', -1, 400, NULL),
('OPEX-002', 'Maintenance & Repairs',      'Opex',          'Store Costs', -1, 410, NULL),
('OPEX-003', 'Shrinkage & Loss',           'Opex',          'Store Costs', -1, 420, NULL),
('OPEX-004', 'Fulfilment & Delivery',      'Opex',          'Store Costs', -1, 430, NULL),
('SGA-001', 'Marketing & Advertising',     'Opex',          'SG&A', -1, 500, NULL),
('SGA-002', 'Corporate Overhead',          'Opex',          'SG&A', -1, 510, NULL),
('SGA-003', 'Technology & Systems',        'Opex',          'SG&A', -1, 520, NULL),
('EBIT-001', 'EBIT',                       'EBIT',          'Subtotal', 1, 600, NULL),
('TAX-001', 'Income Tax',                  'Tax',           'Tax', -1, 700, NULL),
('NPAT-001', 'NPAT',                       'NPAT',          'Subtotal', 1, 800, NULL);

-- =============================================================================
-- GL ACTUALS — 12 months of FY2025 data for all cost centres
-- Uses a generator to create realistic revenue/cost distributions
-- =============================================================================

-- Revenue actuals for Kmart Stores (scaled by store count)
INSERT INTO ACTUALS.GL_ACTUALS (FISCAL_YEAR, FISCAL_PERIOD, PERIOD_START_DATE, PERIOD_END_DATE, COST_CENTRE_ID, GL_CODE, AMOUNT_AUD, SAP_DOC_NUMBER)
SELECT
    2025 AS FISCAL_YEAR,
    p.PERIOD,
    DATEADD(MONTH, p.PERIOD - 1, '2024-07-01')::DATE AS PERIOD_START_DATE,
    LAST_DAY(DATEADD(MONTH, p.PERIOD - 1, '2024-07-01'))::DATE AS PERIOD_END_DATE,
    cc.COST_CENTRE_ID,
    gl.GL_CODE,
    CASE gl.GL_CODE
        WHEN 'REV-001' THEN cc.STORE_COUNT * (1800000 + UNIFORM(-200000, 200000, RANDOM())) * 
            CASE WHEN p.PERIOD IN (5,6) THEN 1.35  -- Nov/Dec peak (Christmas)
                 WHEN p.PERIOD = 7 THEN 1.15       -- Jan sales
                 ELSE 1.0 END
        WHEN 'REV-002' THEN cc.STORE_COUNT * (320000 + UNIFORM(-50000, 80000, RANDOM())) *
            CASE WHEN p.PERIOD IN (5,6) THEN 1.5 ELSE 1.0 END
        WHEN 'COGS-001' THEN -1 * cc.STORE_COUNT * (1200000 + UNIFORM(-100000, 100000, RANDOM())) *
            CASE WHEN p.PERIOD IN (5,6) THEN 1.35 ELSE 1.0 END
        WHEN 'COGS-002' THEN -1 * cc.STORE_COUNT * (180000 + UNIFORM(-20000, 30000, RANDOM()))
        WHEN 'COGS-003' THEN -1 * cc.STORE_COUNT * (95000 + UNIFORM(-10000, 40000, RANDOM())) *
            CASE WHEN p.PERIOD = 7 THEN 1.8 ELSE 1.0 END  -- Jan clearance
        WHEN 'WAGE-001' THEN -1 * cc.STORE_COUNT * (420000 + UNIFORM(-30000, 50000, RANDOM())) *
            CASE WHEN p.PERIOD IN (5,6) THEN 1.25 ELSE 1.0 END  -- Christmas casuals
        WHEN 'WAGE-002' THEN -1 * cc.STORE_COUNT * (85000 + UNIFORM(-5000, 10000, RANDOM()))
        WHEN 'WAGE-003' THEN -1 * cc.STORE_COUNT * (35000 + UNIFORM(-5000, 15000, RANDOM())) *
            CASE WHEN p.PERIOD IN (5,6) THEN 1.6 ELSE 1.0 END
        WHEN 'OPEX-001' THEN -1 * cc.STORE_COUNT * (28000 + UNIFORM(-3000, 5000, RANDOM())) *
            CASE WHEN p.PERIOD IN (1,2,12) THEN 1.2 ELSE 1.0 END  -- Summer AC
        WHEN 'OPEX-002' THEN -1 * cc.STORE_COUNT * (15000 + UNIFORM(-2000, 5000, RANDOM()))
        WHEN 'OPEX-003' THEN -1 * cc.STORE_COUNT * (32000 + UNIFORM(-5000, 10000, RANDOM()))
        WHEN 'OPEX-004' THEN -1 * cc.STORE_COUNT * (45000 + UNIFORM(-5000, 15000, RANDOM()))
        WHEN 'SGA-001' THEN -1 * cc.STORE_COUNT * (22000 + UNIFORM(-3000, 8000, RANDOM())) *
            CASE WHEN p.PERIOD IN (4,5,6) THEN 1.4 ELSE 1.0 END
        WHEN 'SGA-002' THEN -1 * cc.STORE_COUNT * (18000 + UNIFORM(-2000, 3000, RANDOM()))
        WHEN 'SGA-003' THEN -1 * cc.STORE_COUNT * (12000 + UNIFORM(-1000, 3000, RANDOM()))
        ELSE 0
    END AS AMOUNT_AUD,
    'SAP' || LPAD(UNIFORM(100000, 999999, RANDOM())::VARCHAR, 10, '0') AS SAP_DOC_NUMBER
FROM ACTUALS.COST_CENTRE_HIER cc
CROSS JOIN (SELECT ROW_NUMBER() OVER (ORDER BY SEQ4()) AS PERIOD FROM TABLE(GENERATOR(ROWCOUNT => 12))) p
CROSS JOIN ACTUALS.PNL_STRUCTURE gl
WHERE cc.DIVISION IN ('Kmart Stores', 'Target Stores')
  AND gl.GL_CODE NOT IN ('GM-001', 'EBIT-001', 'TAX-001', 'NPAT-001', 'REV-003');

-- Revenue actuals for Anko Global (wholesale model, different scale)
INSERT INTO ACTUALS.GL_ACTUALS (FISCAL_YEAR, FISCAL_PERIOD, PERIOD_START_DATE, PERIOD_END_DATE, COST_CENTRE_ID, GL_CODE, AMOUNT_AUD, SAP_DOC_NUMBER)
SELECT
    2025 AS FISCAL_YEAR,
    p.PERIOD,
    DATEADD(MONTH, p.PERIOD - 1, '2024-07-01')::DATE,
    LAST_DAY(DATEADD(MONTH, p.PERIOD - 1, '2024-07-01'))::DATE,
    cc.COST_CENTRE_ID,
    gl.GL_CODE,
    CASE gl.GL_CODE
        WHEN 'REV-003' THEN (5500000 + UNIFORM(-500000, 1000000, RANDOM())) *
            CASE WHEN cc.COST_CENTRE_ID LIKE 'AK-WA%' THEN 0.4 ELSE 1.0 END
        WHEN 'COGS-001' THEN -1 * (3200000 + UNIFORM(-300000, 500000, RANDOM())) *
            CASE WHEN cc.COST_CENTRE_ID LIKE 'AK-WA%' THEN 0.4 ELSE 1.0 END
        WHEN 'COGS-002' THEN -1 * (650000 + UNIFORM(-50000, 100000, RANDOM())) *
            CASE WHEN cc.COST_CENTRE_ID LIKE 'AK-WA%' THEN 0.6 ELSE 1.0 END
        WHEN 'WAGE-001' THEN -1 * (180000 + UNIFORM(-20000, 30000, RANDOM()))
        WHEN 'WAGE-002' THEN -1 * (220000 + UNIFORM(-10000, 20000, RANDOM()))
        WHEN 'SGA-002' THEN -1 * (95000 + UNIFORM(-10000, 20000, RANDOM()))
        WHEN 'SGA-003' THEN -1 * (75000 + UNIFORM(-5000, 15000, RANDOM()))
        ELSE 0
    END AS AMOUNT_AUD,
    'SAP' || LPAD(UNIFORM(100000, 999999, RANDOM())::VARCHAR, 10, '0')
FROM ACTUALS.COST_CENTRE_HIER cc
CROSS JOIN (SELECT ROW_NUMBER() OVER (ORDER BY SEQ4()) AS PERIOD FROM TABLE(GENERATOR(ROWCOUNT => 12))) p
CROSS JOIN ACTUALS.PNL_STRUCTURE gl
WHERE cc.DIVISION = 'Anko Global'
  AND gl.GL_CODE IN ('REV-003', 'COGS-001', 'COGS-002', 'WAGE-001', 'WAGE-002', 'SGA-002', 'SGA-003');

-- =============================================================================
-- HEADCOUNT ACTUALS
-- =============================================================================

INSERT INTO ACTUALS.HEADCOUNT_ACTUALS (FISCAL_YEAR, FISCAL_PERIOD, COST_CENTRE_ID, DEPARTMENT, FTE_COUNT, HEADCOUNT, AVG_HOURLY_RATE, CASUAL_RATIO, TOTAL_WAGES_AUD)
SELECT
    2025,
    p.PERIOD,
    cc.COST_CENTRE_ID,
    dept.DEPARTMENT,
    CASE dept.DEPARTMENT
        WHEN 'Floor' THEN cc.STORE_COUNT * (12 + UNIFORM(-2, 3, RANDOM()))
        WHEN 'Checkout' THEN cc.STORE_COUNT * (6 + UNIFORM(-1, 2, RANDOM()))
        WHEN 'Warehouse' THEN cc.STORE_COUNT * (4 + UNIFORM(-1, 1, RANDOM()))
        WHEN 'Management' THEN cc.STORE_COUNT * 2.5
        WHEN 'Support' THEN cc.STORE_COUNT * (2 + UNIFORM(0, 1, RANDOM()))
    END AS FTE_COUNT,
    CASE dept.DEPARTMENT
        WHEN 'Floor' THEN cc.STORE_COUNT * (18 + UNIFORM(-2, 5, RANDOM()))
        WHEN 'Checkout' THEN cc.STORE_COUNT * (10 + UNIFORM(-2, 3, RANDOM()))
        WHEN 'Warehouse' THEN cc.STORE_COUNT * (5 + UNIFORM(-1, 2, RANDOM()))
        WHEN 'Management' THEN cc.STORE_COUNT * 3
        WHEN 'Support' THEN cc.STORE_COUNT * (3 + UNIFORM(0, 1, RANDOM()))
    END AS HEADCOUNT,
    CASE dept.DEPARTMENT
        WHEN 'Floor' THEN 29.50 + UNIFORM(-2.0, 3.0, RANDOM())
        WHEN 'Checkout' THEN 28.00 + UNIFORM(-1.5, 2.5, RANDOM())
        WHEN 'Warehouse' THEN 31.00 + UNIFORM(-1.0, 3.0, RANDOM())
        WHEN 'Management' THEN 52.00 + UNIFORM(-3.0, 8.0, RANDOM())
        WHEN 'Support' THEN 35.00 + UNIFORM(-2.0, 4.0, RANDOM())
    END AS AVG_HOURLY_RATE,
    CASE dept.DEPARTMENT
        WHEN 'Floor' THEN 0.55 + UNIFORM(-0.05, 0.10, RANDOM())
        WHEN 'Checkout' THEN 0.65 + UNIFORM(-0.05, 0.10, RANDOM())
        WHEN 'Warehouse' THEN 0.30 + UNIFORM(-0.05, 0.05, RANDOM())
        WHEN 'Management' THEN 0.05
        WHEN 'Support' THEN 0.20 + UNIFORM(-0.05, 0.05, RANDOM())
    END AS CASUAL_RATIO,
    NULL AS TOTAL_WAGES_AUD  -- Will be computed
FROM ACTUALS.COST_CENTRE_HIER cc
CROSS JOIN (SELECT ROW_NUMBER() OVER (ORDER BY SEQ4()) AS PERIOD FROM TABLE(GENERATOR(ROWCOUNT => 12))) p
CROSS JOIN (
    SELECT 'Floor' AS DEPARTMENT UNION ALL
    SELECT 'Checkout' UNION ALL
    SELECT 'Warehouse' UNION ALL
    SELECT 'Management' UNION ALL
    SELECT 'Support'
) dept
WHERE cc.DIVISION IN ('Kmart Stores', 'Target Stores');

-- Update total wages (FTE × AvgRate × ~173hrs/month)
UPDATE ACTUALS.HEADCOUNT_ACTUALS
SET TOTAL_WAGES_AUD = FTE_COUNT * AVG_HOURLY_RATE * 173;

-- =============================================================================
-- STORE PERFORMANCE ACTUALS
-- =============================================================================

INSERT INTO ACTUALS.STORE_PERFORMANCE (FISCAL_YEAR, FISCAL_PERIOD, COST_CENTRE_ID, REVENUE_AUD, UNITS_SOLD, TRANSACTIONS, AVG_BASKET_SIZE, MARKDOWN_PCT, SHRINKAGE_PCT, NPS_SCORE)
SELECT
    2025,
    p.PERIOD,
    cc.COST_CENTRE_ID,
    cc.STORE_COUNT * (2100000 + UNIFORM(-300000, 400000, RANDOM())) *
        CASE WHEN p.PERIOD IN (5,6) THEN 1.35 WHEN p.PERIOD = 7 THEN 1.15 ELSE 1.0 END AS REVENUE_AUD,
    cc.STORE_COUNT * (85000 + UNIFORM(-10000, 15000, RANDOM())) AS UNITS_SOLD,
    cc.STORE_COUNT * (42000 + UNIFORM(-5000, 8000, RANDOM())) AS TRANSACTIONS,
    48.50 + UNIFORM(-5.0, 8.0, RANDOM()) AS AVG_BASKET_SIZE,
    0.045 + UNIFORM(-0.01, 0.02, RANDOM()) AS MARKDOWN_PCT,
    0.012 + UNIFORM(-0.003, 0.005, RANDOM()) AS SHRINKAGE_PCT,
    62 + UNIFORM(-8, 12, RANDOM()) AS NPS_SCORE
FROM ACTUALS.COST_CENTRE_HIER cc
CROSS JOIN (SELECT ROW_NUMBER() OVER (ORDER BY SEQ4()) AS PERIOD FROM TABLE(GENERATOR(ROWCOUNT => 12))) p
WHERE cc.DIVISION IN ('Kmart Stores', 'Target Stores');

-- =============================================================================
-- TEAM INPUTS — Pre-seeded FY2026 planning assumptions
-- =============================================================================

-- Finance team inputs
INSERT INTO INPUTS.FINANCE_PARAMS (FISCAL_YEAR, FISCAL_PERIOD, DIVISION, REGION, COGS_PCT, MARKDOWN_PCT, SGA_PCT, REVENUE_GROWTH_PCT, SUBMITTED_BY)
SELECT
    2026,
    p.PERIOD,
    d.DIVISION,
    r.REGION,
    CASE d.DIVISION
        WHEN 'Kmart Stores' THEN 0.58 + UNIFORM(-0.02, 0.02, RANDOM())
        WHEN 'Target Stores' THEN 0.61 + UNIFORM(-0.02, 0.02, RANDOM())
        WHEN 'Anko Global' THEN 0.52 + UNIFORM(-0.03, 0.03, RANDOM())
    END AS COGS_PCT,
    0.05 + UNIFORM(-0.01, 0.02, RANDOM()) AS MARKDOWN_PCT,
    CASE d.DIVISION
        WHEN 'Anko Global' THEN 0.08 + UNIFORM(-0.01, 0.01, RANDOM())
        ELSE 0.12 + UNIFORM(-0.01, 0.02, RANDOM())
    END AS SGA_PCT,
    CASE d.DIVISION
        WHEN 'Kmart Stores' THEN 0.04 + UNIFORM(-0.01, 0.02, RANDOM())
        WHEN 'Target Stores' THEN 0.02 + UNIFORM(-0.01, 0.015, RANDOM())
        WHEN 'Anko Global' THEN 0.15 + UNIFORM(-0.03, 0.05, RANDOM())
    END AS REVENUE_GROWTH_PCT,
    'finance.team@kmart.com.au'
FROM (SELECT 'Kmart Stores' AS DIVISION UNION ALL SELECT 'Target Stores' UNION ALL SELECT 'Anko Global') d
CROSS JOIN (SELECT 'NSW' AS REGION UNION ALL SELECT 'VIC' UNION ALL SELECT 'QLD' UNION ALL SELECT 'WA_SA_OTHER') r
CROSS JOIN (SELECT ROW_NUMBER() OVER (ORDER BY SEQ4()) AS PERIOD FROM TABLE(GENERATOR(ROWCOUNT => 6))) p;

-- People team inputs (sample for first 10 cost centres)
INSERT INTO INPUTS.PEOPLE_PARAMS (FISCAL_YEAR, FISCAL_PERIOD, COST_CENTRE_ID, PLANNED_FTE, PLANNED_HEADCOUNT, AVG_WAGE_RATE, CASUAL_RATIO, OVERTIME_BUDGET_PCT, SUBMITTED_BY)
SELECT
    2026,
    p.PERIOD,
    cc.COST_CENTRE_ID,
    cc.STORE_COUNT * (25 + UNIFORM(-3, 5, RANDOM())) AS PLANNED_FTE,
    cc.STORE_COUNT * (38 + UNIFORM(-5, 8, RANDOM())) AS PLANNED_HEADCOUNT,
    32.50 + UNIFORM(-2.0, 4.0, RANDOM()) AS AVG_WAGE_RATE,
    0.48 + UNIFORM(-0.05, 0.08, RANDOM()) AS CASUAL_RATIO,
    0.08 + UNIFORM(-0.02, 0.03, RANDOM()) AS OVERTIME_BUDGET_PCT,
    'people.team@kmart.com.au'
FROM ACTUALS.COST_CENTRE_HIER cc
CROSS JOIN (SELECT ROW_NUMBER() OVER (ORDER BY SEQ4()) AS PERIOD FROM TABLE(GENERATOR(ROWCOUNT => 6))) p
WHERE cc.DIVISION IN ('Kmart Stores', 'Target Stores');

-- Ops team inputs
INSERT INTO INPUTS.OPS_PARAMS (FISCAL_YEAR, FISCAL_PERIOD, COST_CENTRE_ID, SHRINKAGE_PCT, UTILITIES_AUD, FULFILMENT_COST_PER_UNIT, MAINTENANCE_AUD, SUBMITTED_BY)
SELECT
    2026,
    p.PERIOD,
    cc.COST_CENTRE_ID,
    0.013 + UNIFORM(-0.003, 0.005, RANDOM()) AS SHRINKAGE_PCT,
    cc.STORE_COUNT * (28000 + UNIFORM(-3000, 5000, RANDOM())) AS UTILITIES_AUD,
    2.85 + UNIFORM(-0.30, 0.50, RANDOM()) AS FULFILMENT_COST_PER_UNIT,
    cc.STORE_COUNT * (15000 + UNIFORM(-2000, 5000, RANDOM())) AS MAINTENANCE_AUD,
    'ops.team@kmart.com.au'
FROM ACTUALS.COST_CENTRE_HIER cc
CROSS JOIN (SELECT ROW_NUMBER() OVER (ORDER BY SEQ4()) AS PERIOD FROM TABLE(GENERATOR(ROWCOUNT => 6))) p
WHERE cc.DIVISION IN ('Kmart Stores', 'Target Stores');

-- =============================================================================
-- SCENARIO RUNS — 3 pre-seeded demo scenarios
-- =============================================================================

INSERT INTO SCENARIOS.SCENARIO_RUNS (SCENARIO_ID, SCENARIO_NAME, DESCRIPTION, CREATED_BY, STATUS, BASELINE_YEAR, BASELINE_PERIOD, FORECAST_PERIODS)
VALUES
('sc-001', 'FY26 Base Case',
 'Baseline simulation using team inputs as-is, no executive overrides.',
 'aleks.spaseska@kmart.com.au', 'COMPLETE', 2025, 12, 6),
('sc-002', 'FY26 Wage Reduction 5%',
 'Scenario: reduce average wages by 5% across all divisions. Models impact on EBIT.',
 'aleks.spaseska@kmart.com.au', 'COMPLETE', 2025, 12, 6),
('sc-003', 'FY26 Staffing Uplift 10% (Christmas)',
 'Scenario: increase staffing by 10% for periods 5-6 (Christmas peak) to improve NPS/revenue.',
 'vivian.daros@kmart.com.au', 'COMPLETE', 2025, 12, 6);

-- Scenario parameters
INSERT INTO SCENARIOS.SCENARIO_PARAMS (SCENARIO_ID, PARAM_NAME, PARAM_VALUE, PARAM_UNIT, DIVISION, REGION)
VALUES
-- Base case: no overrides (empty is fine, but add a zero for clarity)
('sc-001', 'WAGES_DELTA_PCT', 0, 'PCT', NULL, NULL),
('sc-001', 'STAFFING_INDEX_PCT', 0, 'PCT', NULL, NULL),
-- Wage reduction scenario
('sc-002', 'WAGES_DELTA_PCT', -5.0, 'PCT', NULL, NULL),
('sc-002', 'STAFFING_INDEX_PCT', 0, 'PCT', NULL, NULL),
('sc-002', 'COGS_OVERRIDE_PCT', NULL, 'PCT', NULL, NULL),
-- Staffing uplift (Christmas only — periods 5,6)
('sc-003', 'WAGES_DELTA_PCT', 0, 'PCT', NULL, NULL),
('sc-003', 'STAFFING_INDEX_PCT', 10.0, 'PCT', NULL, NULL),
('sc-003', 'REVENUE_UPLIFT_PCT', 3.0, 'PCT', NULL, NULL);

-- Scenario results (simplified — a few key lines per scenario)
INSERT INTO SCENARIOS.SCENARIO_RESULTS (SCENARIO_ID, FISCAL_YEAR, FISCAL_PERIOD, COST_CENTRE_ID, GL_CODE, BASELINE_AMOUNT, SCENARIO_AMOUNT, DELTA_AMOUNT, DELTA_PCT)
SELECT
    s.SCENARIO_ID,
    2026,
    p.PERIOD,
    cc.COST_CENTRE_ID,
    'EBIT-001',
    cc.STORE_COUNT * (350000 + UNIFORM(-50000, 80000, RANDOM())) AS BASELINE_AMOUNT,
    cc.STORE_COUNT * (350000 + UNIFORM(-50000, 80000, RANDOM())) *
        CASE s.SCENARIO_ID
            WHEN 'sc-001' THEN 1.0
            WHEN 'sc-002' THEN 1.08  -- Wage cut improves EBIT
            WHEN 'sc-003' THEN CASE WHEN p.PERIOD IN (5,6) THEN 1.05 ELSE 0.97 END
        END AS SCENARIO_AMOUNT,
    0 AS DELTA_AMOUNT,  -- Will be computed
    0 AS DELTA_PCT
FROM SCENARIOS.SCENARIO_RUNS s
CROSS JOIN (SELECT ROW_NUMBER() OVER (ORDER BY SEQ4()) AS PERIOD FROM TABLE(GENERATOR(ROWCOUNT => 6))) p
CROSS JOIN ACTUALS.COST_CENTRE_HIER cc
WHERE cc.DIVISION IN ('Kmart Stores', 'Target Stores');

-- Update deltas
UPDATE SCENARIOS.SCENARIO_RESULTS
SET DELTA_AMOUNT = SCENARIO_AMOUNT - BASELINE_AMOUNT,
    DELTA_PCT = CASE WHEN BASELINE_AMOUNT != 0 THEN (SCENARIO_AMOUNT - BASELINE_AMOUNT) / BASELINE_AMOUNT ELSE 0 END;

-- =============================================================================
-- FORECASTS — Placeholder rows for Cortex ML FORECAST integration
-- =============================================================================

INSERT INTO FORECASTS.REVENUE_FORECAST (MODEL_VERSION, COST_CENTRE_ID, FORECAST_DATE, FORECAST_PERIOD, REVENUE_FORECAST, REVENUE_LOWER_95, REVENUE_UPPER_95, CONFIDENCE)
SELECT
    'cortex-forecast-v1',
    cc.COST_CENTRE_ID,
    DATEADD(MONTH, p.PERIOD - 1, '2025-07-01')::DATE,
    p.PERIOD,
    cc.STORE_COUNT * (2200000 + UNIFORM(-200000, 300000, RANDOM())) AS REVENUE_FORECAST,
    cc.STORE_COUNT * (1900000 + UNIFORM(-200000, 100000, RANDOM())) AS REVENUE_LOWER_95,
    cc.STORE_COUNT * (2500000 + UNIFORM(-100000, 400000, RANDOM())) AS REVENUE_UPPER_95,
    0.85 + UNIFORM(-0.05, 0.10, RANDOM()) AS CONFIDENCE
FROM ACTUALS.COST_CENTRE_HIER cc
CROSS JOIN (SELECT ROW_NUMBER() OVER (ORDER BY SEQ4()) AS PERIOD FROM TABLE(GENERATOR(ROWCOUNT => 6))) p
WHERE cc.DIVISION IN ('Kmart Stores', 'Target Stores');
