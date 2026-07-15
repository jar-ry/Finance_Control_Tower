-- =============================================================================
-- FINANCE CONTROL TOWER — Database & Schema Setup
-- Run as a role with CREATE DATABASE privileges (e.g. SYSADMIN)
-- =============================================================================

USE ROLE SYSADMIN;

CREATE DATABASE IF NOT EXISTS FINANCE_CONTROL_TOWER
    COMMENT = 'Finance Control Tower — parametric P&L simulation and scenario planning';

-- Grant usage to the working role
GRANT USAGE ON DATABASE FINANCE_CONTROL_TOWER TO ROLE FCT_ANALYST;
GRANT ALL PRIVILEGES ON DATABASE FINANCE_CONTROL_TOWER TO ROLE FCT_ANALYST;

USE DATABASE FINANCE_CONTROL_TOWER;

-- =============================================================================
-- SCHEMA: ACTUALS — SAP-sourced financial actuals (read-only in the app)
-- =============================================================================
CREATE SCHEMA IF NOT EXISTS ACTUALS
    COMMENT = 'SAP-sourced actuals: GL, headcount, store performance';

-- Cost Centre Hierarchy (Division > Region > Store Cluster)
CREATE OR REPLACE TABLE ACTUALS.COST_CENTRE_HIER (
    COST_CENTRE_ID      VARCHAR(20) NOT NULL PRIMARY KEY,
    COST_CENTRE_NAME    VARCHAR(100),
    DIVISION            VARCHAR(50),    -- Kmart Stores, Target Stores, Anko Global
    REGION              VARCHAR(50),    -- NSW, VIC, QLD, WA_SA_OTHER
    STORE_CLUSTER       VARCHAR(100),   -- e.g. "Metro Sydney North", "Regional QLD"
    STORE_COUNT         INT,
    IS_ACTIVE           BOOLEAN DEFAULT TRUE
);

-- P&L Structure / Chart of Accounts hierarchy
CREATE OR REPLACE TABLE ACTUALS.PNL_STRUCTURE (
    GL_CODE             VARCHAR(20) NOT NULL PRIMARY KEY,
    GL_NAME             VARCHAR(100),
    PNL_LEVEL_1         VARCHAR(50),    -- Revenue, COGS, Gross Margin, Opex, EBIT, NPAT
    PNL_LEVEL_2         VARCHAR(100),   -- Sub-category
    SIGN_CONVENTION     INT,            -- 1 = positive is good, -1 = positive is bad (cost)
    SORT_ORDER          INT,
    MAX_COGS_PCT        FLOAT           -- Category-level ceiling for business rule enforcement
);

-- General Ledger Actuals
CREATE OR REPLACE TABLE ACTUALS.GL_ACTUALS (
    GL_ACTUAL_ID        VARCHAR(36) DEFAULT UUID_STRING(),
    FISCAL_YEAR         INT,
    FISCAL_PERIOD       INT,            -- 1-12
    PERIOD_START_DATE   DATE,
    PERIOD_END_DATE     DATE,
    COST_CENTRE_ID      VARCHAR(20),
    GL_CODE             VARCHAR(20),
    AMOUNT_AUD          FLOAT,
    CURRENCY            VARCHAR(3) DEFAULT 'AUD',
    SAP_DOC_NUMBER      VARCHAR(20),
    LOADED_AT           TIMESTAMP_NTZ DEFAULT CURRENT_TIMESTAMP()
);

-- Headcount Actuals
CREATE OR REPLACE TABLE ACTUALS.HEADCOUNT_ACTUALS (
    HEADCOUNT_ID        VARCHAR(36) DEFAULT UUID_STRING(),
    FISCAL_YEAR         INT,
    FISCAL_PERIOD       INT,
    COST_CENTRE_ID      VARCHAR(20),
    DEPARTMENT          VARCHAR(50),    -- Floor, Checkout, Warehouse, Management, Support
    FTE_COUNT           FLOAT,
    HEADCOUNT           INT,
    AVG_HOURLY_RATE     FLOAT,
    CASUAL_RATIO        FLOAT,          -- 0.0 to 1.0
    TOTAL_WAGES_AUD     FLOAT,
    LOADED_AT           TIMESTAMP_NTZ DEFAULT CURRENT_TIMESTAMP()
);

-- Store Performance Actuals
CREATE OR REPLACE TABLE ACTUALS.STORE_PERFORMANCE (
    PERF_ID             VARCHAR(36) DEFAULT UUID_STRING(),
    FISCAL_YEAR         INT,
    FISCAL_PERIOD       INT,
    COST_CENTRE_ID      VARCHAR(20),
    REVENUE_AUD         FLOAT,
    UNITS_SOLD          INT,
    TRANSACTIONS        INT,
    AVG_BASKET_SIZE     FLOAT,
    MARKDOWN_PCT        FLOAT,
    SHRINKAGE_PCT       FLOAT,
    NPS_SCORE           FLOAT,
    LOADED_AT           TIMESTAMP_NTZ DEFAULT CURRENT_TIMESTAMP()
);

-- =============================================================================
-- SCHEMA: INPUTS — Team-submitted parameters (writable by finance/HR/ops teams)
-- =============================================================================
CREATE SCHEMA IF NOT EXISTS INPUTS
    COMMENT = 'Team-submitted planning parameters for P&L simulation';

-- Finance team parameters
CREATE OR REPLACE TABLE INPUTS.FINANCE_PARAMS (
    PARAM_ID            VARCHAR(36) DEFAULT UUID_STRING(),
    FISCAL_YEAR         INT,
    FISCAL_PERIOD       INT,
    DIVISION            VARCHAR(50),
    REGION              VARCHAR(50),
    COGS_PCT            FLOAT,          -- Cost of goods sold as % of revenue
    MARKDOWN_PCT        FLOAT,          -- Planned markdown %
    SGA_PCT             FLOAT,          -- Selling, general & admin as % of revenue
    REVENUE_GROWTH_PCT  FLOAT,          -- Expected revenue growth vs prior year
    SUBMITTED_BY        VARCHAR(100),
    SUBMITTED_AT        TIMESTAMP_NTZ DEFAULT CURRENT_TIMESTAMP(),
    VERSION             INT DEFAULT 1,
    IS_CURRENT          BOOLEAN DEFAULT TRUE
);

-- HR / People team parameters
CREATE OR REPLACE TABLE INPUTS.PEOPLE_PARAMS (
    PARAM_ID            VARCHAR(36) DEFAULT UUID_STRING(),
    FISCAL_YEAR         INT,
    FISCAL_PERIOD       INT,
    COST_CENTRE_ID      VARCHAR(20),
    PLANNED_FTE         FLOAT,
    PLANNED_HEADCOUNT   INT,
    AVG_WAGE_RATE       FLOAT,          -- $/hour
    CASUAL_RATIO        FLOAT,
    OVERTIME_BUDGET_PCT FLOAT,          -- Planned overtime as % of base
    SUBMITTED_BY        VARCHAR(100),
    SUBMITTED_AT        TIMESTAMP_NTZ DEFAULT CURRENT_TIMESTAMP(),
    VERSION             INT DEFAULT 1,
    IS_CURRENT          BOOLEAN DEFAULT TRUE
);

-- Operations team parameters
CREATE OR REPLACE TABLE INPUTS.OPS_PARAMS (
    PARAM_ID            VARCHAR(36) DEFAULT UUID_STRING(),
    FISCAL_YEAR         INT,
    FISCAL_PERIOD       INT,
    COST_CENTRE_ID      VARCHAR(20),
    SHRINKAGE_PCT       FLOAT,          -- Expected shrinkage %
    UTILITIES_AUD       FLOAT,          -- Monthly utilities cost
    FULFILMENT_COST_PER_UNIT FLOAT,     -- Click & collect / online fulfilment
    MAINTENANCE_AUD     FLOAT,          -- Store maintenance budget
    SUBMITTED_BY        VARCHAR(100),
    SUBMITTED_AT        TIMESTAMP_NTZ DEFAULT CURRENT_TIMESTAMP(),
    VERSION             INT DEFAULT 1,
    IS_CURRENT          BOOLEAN DEFAULT TRUE
);

-- Audit log for all submissions
CREATE OR REPLACE TABLE INPUTS.SUBMISSION_LOG (
    LOG_ID              VARCHAR(36) DEFAULT UUID_STRING(),
    TEAM                VARCHAR(20),    -- FINANCE, PEOPLE, OPS
    TABLE_NAME          VARCHAR(100),
    PARAM_ID            VARCHAR(36),
    SUBMITTED_BY        VARCHAR(100),
    SUBMITTED_AT        TIMESTAMP_NTZ DEFAULT CURRENT_TIMESTAMP(),
    VERSION             INT,
    ACTION              VARCHAR(20) DEFAULT 'INSERT' -- INSERT, UPDATE
);

-- =============================================================================
-- SCHEMA: SCENARIOS — Exec scenario runs (isolated from team inputs)
-- =============================================================================
CREATE SCHEMA IF NOT EXISTS SCENARIOS
    COMMENT = 'Executive scenario simulations — parametric P&L model runs';

-- Scenario run metadata
CREATE OR REPLACE TABLE SCENARIOS.SCENARIO_RUNS (
    SCENARIO_ID         VARCHAR(36) DEFAULT UUID_STRING(),
    SCENARIO_NAME       VARCHAR(200),
    DESCRIPTION         VARCHAR(1000),
    CREATED_BY          VARCHAR(100),
    CREATED_AT          TIMESTAMP_NTZ DEFAULT CURRENT_TIMESTAMP(),
    STATUS              VARCHAR(20) DEFAULT 'DRAFT', -- DRAFT, RUNNING, COMPLETE, FAILED
    PARENT_SCENARIO_ID  VARCHAR(36),    -- For versioning / branching
    BASELINE_YEAR       INT,
    BASELINE_PERIOD     INT,
    FORECAST_PERIODS    INT DEFAULT 6   -- How many periods to simulate forward
);

-- Exec-level parameter overrides per scenario
CREATE OR REPLACE TABLE SCENARIOS.SCENARIO_PARAMS (
    SCENARIO_PARAM_ID   VARCHAR(36) DEFAULT UUID_STRING(),
    SCENARIO_ID         VARCHAR(36),
    PARAM_NAME          VARCHAR(100),
    PARAM_VALUE         FLOAT,
    PARAM_UNIT          VARCHAR(20),    -- PCT, AUD, INDEX, MULTIPLIER
    DIVISION            VARCHAR(50),    -- NULL = applies to all
    REGION              VARCHAR(50),    -- NULL = applies to all
    CONSTRAINT scenario_params_bounds CHECK (
        (PARAM_NAME = 'WAGES_DELTA_PCT' AND PARAM_VALUE BETWEEN -15 AND 20)
        OR (PARAM_NAME = 'STAFFING_INDEX_PCT' AND PARAM_VALUE BETWEEN -20 AND 15)
        OR (PARAM_NAME NOT IN ('WAGES_DELTA_PCT', 'STAFFING_INDEX_PCT'))
    )
);

-- Scenario simulation results (output of the stored procedure)
CREATE OR REPLACE TABLE SCENARIOS.SCENARIO_RESULTS (
    RESULT_ID           VARCHAR(36) DEFAULT UUID_STRING(),
    SCENARIO_ID         VARCHAR(36),
    FISCAL_YEAR         INT,
    FISCAL_PERIOD       INT,
    COST_CENTRE_ID      VARCHAR(20),
    GL_CODE             VARCHAR(20),
    BASELINE_AMOUNT     FLOAT,          -- What actuals + inputs say (no exec overrides)
    SCENARIO_AMOUNT     FLOAT,          -- After applying exec overrides
    DELTA_AMOUNT        FLOAT,          -- Scenario - Baseline
    DELTA_PCT           FLOAT,
    COMPUTED_AT         TIMESTAMP_NTZ DEFAULT CURRENT_TIMESTAMP()
);

-- Pre-computed comparison view
CREATE OR REPLACE TABLE SCENARIOS.SCENARIO_COMPARE (
    COMPARE_ID          VARCHAR(36) DEFAULT UUID_STRING(),
    SCENARIO_A_ID       VARCHAR(36),
    SCENARIO_B_ID       VARCHAR(36),    -- NULL = compare against current state
    COST_CENTRE_ID      VARCHAR(20),
    GL_CODE             VARCHAR(20),
    FISCAL_PERIOD       INT,
    AMOUNT_A            FLOAT,
    AMOUNT_B            FLOAT,
    DELTA               FLOAT,
    DELTA_PCT           FLOAT
);

-- =============================================================================
-- SCHEMA: FORECASTS — ML/statistical forecast outputs
-- =============================================================================
CREATE SCHEMA IF NOT EXISTS FORECASTS
    COMMENT = 'ML-generated forecasts using Snowflake Cortex';

-- Revenue forecast by store cluster
CREATE OR REPLACE TABLE FORECASTS.REVENUE_FORECAST (
    FORECAST_ID         VARCHAR(36) DEFAULT UUID_STRING(),
    MODEL_VERSION       VARCHAR(50),
    GENERATED_AT        TIMESTAMP_NTZ DEFAULT CURRENT_TIMESTAMP(),
    COST_CENTRE_ID      VARCHAR(20),
    FORECAST_DATE       DATE,
    FORECAST_PERIOD     INT,
    REVENUE_FORECAST    FLOAT,
    REVENUE_LOWER_95    FLOAT,
    REVENUE_UPPER_95    FLOAT,
    CONFIDENCE          FLOAT
);

-- Cost forecast
CREATE OR REPLACE TABLE FORECASTS.COST_FORECAST (
    FORECAST_ID         VARCHAR(36) DEFAULT UUID_STRING(),
    MODEL_VERSION       VARCHAR(50),
    GENERATED_AT        TIMESTAMP_NTZ DEFAULT CURRENT_TIMESTAMP(),
    COST_CENTRE_ID      VARCHAR(20),
    GL_CODE             VARCHAR(20),
    FORECAST_DATE       DATE,
    FORECAST_PERIOD     INT,
    COST_FORECAST       FLOAT,
    COST_LOWER_95       FLOAT,
    COST_UPPER_95       FLOAT
);

-- Grant usage on all schemas to the working role
GRANT ALL PRIVILEGES ON SCHEMA FINANCE_CONTROL_TOWER.ACTUALS TO ROLE FCT_ANALYST;
GRANT ALL PRIVILEGES ON SCHEMA FINANCE_CONTROL_TOWER.INPUTS TO ROLE FCT_ANALYST;
GRANT ALL PRIVILEGES ON SCHEMA FINANCE_CONTROL_TOWER.SCENARIOS TO ROLE FCT_ANALYST;
GRANT ALL PRIVILEGES ON SCHEMA FINANCE_CONTROL_TOWER.FORECASTS TO ROLE FCT_ANALYST;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA FINANCE_CONTROL_TOWER.ACTUALS TO ROLE FCT_ANALYST;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA FINANCE_CONTROL_TOWER.INPUTS TO ROLE FCT_ANALYST;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA FINANCE_CONTROL_TOWER.SCENARIOS TO ROLE FCT_ANALYST;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA FINANCE_CONTROL_TOWER.FORECASTS TO ROLE FCT_ANALYST;
