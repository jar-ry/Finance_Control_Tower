-- =============================================================================
-- FINANCE CONTROL TOWER — Stored Procedures
-- Simulation engine & Cortex ML forecast generation
-- =============================================================================

USE DATABASE FINANCE_CONTROL_TOWER;
USE SCHEMA SCENARIOS;

-- =============================================================================
-- PROCEDURE: RUN_SIMULATION
-- Core scenario engine — applies exec overrides to team inputs and computes P&L
-- =============================================================================

CREATE OR REPLACE PROCEDURE SCENARIOS.RUN_SIMULATION(P_SCENARIO_ID VARCHAR)
RETURNS VARCHAR
LANGUAGE SQL
AS
$$
DECLARE
    v_baseline_year INT;
    v_baseline_period INT;
    v_forecast_periods INT;
    v_wages_delta FLOAT DEFAULT 0;
    v_staffing_index FLOAT DEFAULT 0;
    v_revenue_uplift FLOAT DEFAULT 0;
    v_cogs_delta FLOAT DEFAULT 0;
    v_opex_delta FLOAT DEFAULT 0;
    v_sga_delta FLOAT DEFAULT 0;
BEGIN
    -- Get scenario metadata
    SELECT BASELINE_YEAR, BASELINE_PERIOD, FORECAST_PERIODS
    INTO :v_baseline_year, :v_baseline_period, :v_forecast_periods
    FROM SCENARIOS.SCENARIO_RUNS
    WHERE SCENARIO_ID = :P_SCENARIO_ID;

    -- Mark as running
    UPDATE SCENARIOS.SCENARIO_RUNS SET STATUS = 'RUNNING' WHERE SCENARIO_ID = :P_SCENARIO_ID;

    -- Get category-level override parameters
    SELECT
      COALESCE(MAX(CASE WHEN PARAM_NAME = 'WAGES_DELTA_PCT' THEN PARAM_VALUE END), 0),
      COALESCE(MAX(CASE WHEN PARAM_NAME = 'STAFFING_INDEX_PCT' THEN PARAM_VALUE END), 0),
      COALESCE(MAX(CASE WHEN PARAM_NAME = 'REVENUE_UPLIFT_PCT' THEN PARAM_VALUE END), 0),
      COALESCE(MAX(CASE WHEN PARAM_NAME = 'COGS_DELTA_PCT' THEN PARAM_VALUE END), 0),
      COALESCE(MAX(CASE WHEN PARAM_NAME = 'OPEX_DELTA_PCT' THEN PARAM_VALUE END), 0),
      COALESCE(MAX(CASE WHEN PARAM_NAME = 'SGA_DELTA_PCT' THEN PARAM_VALUE END), 0)
    INTO :v_wages_delta, :v_staffing_index, :v_revenue_uplift, :v_cogs_delta, :v_opex_delta, :v_sga_delta
    FROM SCENARIOS.SCENARIO_PARAMS
    WHERE SCENARIO_ID = :P_SCENARIO_ID;

    -- Combined labour override (wages + staffing compound)
    LET v_labour_override FLOAT := (1 + :v_wages_delta / 100) * (1 + :v_staffing_index / 100) - 1;

    -- Validate bounds from config table
    LET v_wages_min FLOAT := -15;
    LET v_wages_max FLOAT := 20;
    LET v_staffing_min FLOAT := -20;
    LET v_staffing_max FLOAT := 15;

    BEGIN
      SELECT CONFIG_VALUE::FLOAT INTO :v_wages_min FROM INPUTS.APP_CONFIG WHERE CONFIG_KEY = 'SIM_WAGES_MIN';
      SELECT CONFIG_VALUE::FLOAT INTO :v_wages_max FROM INPUTS.APP_CONFIG WHERE CONFIG_KEY = 'SIM_WAGES_MAX';
      SELECT CONFIG_VALUE::FLOAT INTO :v_staffing_min FROM INPUTS.APP_CONFIG WHERE CONFIG_KEY = 'SIM_STAFFING_MIN';
      SELECT CONFIG_VALUE::FLOAT INTO :v_staffing_max FROM INPUTS.APP_CONFIG WHERE CONFIG_KEY = 'SIM_STAFFING_MAX';
    EXCEPTION WHEN OTHER THEN NULL;
    END;

    IF (:v_wages_delta < :v_wages_min OR :v_wages_delta > :v_wages_max) THEN
        UPDATE SCENARIOS.SCENARIO_RUNS SET STATUS = 'FAILED' WHERE SCENARIO_ID = :P_SCENARIO_ID;
        RETURN 'ERROR: WAGES_DELTA_PCT must be between ' || :v_wages_min || '% and +' || :v_wages_max || '%';
    END IF;

    IF (:v_staffing_index < :v_staffing_min OR :v_staffing_index > :v_staffing_max) THEN
        UPDATE SCENARIOS.SCENARIO_RUNS SET STATUS = 'FAILED' WHERE SCENARIO_ID = :P_SCENARIO_ID;
        RETURN 'ERROR: STAFFING_INDEX_PCT must be between ' || :v_staffing_min || '% and +' || :v_staffing_max || '%';
    END IF;

    -- Clear previous results
    DELETE FROM SCENARIOS.SCENARIO_RESULTS WHERE SCENARIO_ID = :P_SCENARIO_ID;

    -- LINE-LEVEL SIMULATION
    -- Each GL line gets its own baseline from actual GL_ACTUALS
    -- Category-level % overrides are applied based on PNL_LEVEL_1
    INSERT INTO SCENARIOS.SCENARIO_RESULTS
      (SCENARIO_ID, FISCAL_YEAR, FISCAL_PERIOD, COST_CENTRE_ID, GL_CODE, BASELINE_AMOUNT, SCENARIO_AMOUNT, DELTA_AMOUNT, DELTA_PCT)
    SELECT
        :P_SCENARIO_ID,
        :v_baseline_year + 1,
        gl.FISCAL_PERIOD,
        gl.COST_CENTRE_ID,
        gl.GL_CODE,
        SUM(gl.AMOUNT_AUD) AS BASELINE_AMOUNT,
        SUM(gl.AMOUNT_AUD) * (1 + CASE
            WHEN ps.PNL_LEVEL_1 = 'Revenue' THEN :v_revenue_uplift / 100
            WHEN ps.PNL_LEVEL_1 = 'COGS'    THEN :v_cogs_delta / 100
            WHEN ps.GL_CODE LIKE 'WAGE%'     THEN :v_labour_override
            WHEN ps.PNL_LEVEL_1 = 'Opex'     THEN :v_opex_delta / 100
            WHEN ps.PNL_LEVEL_1 = 'SGA'      THEN :v_sga_delta / 100
            ELSE 0
        END) AS SCENARIO_AMOUNT,
        0 AS DELTA_AMOUNT,
        0 AS DELTA_PCT
    FROM ACTUALS.GL_ACTUALS gl
    JOIN ACTUALS.PNL_STRUCTURE ps ON gl.GL_CODE = ps.GL_CODE
    WHERE gl.FISCAL_YEAR = :v_baseline_year
      AND gl.FISCAL_PERIOD BETWEEN (:v_baseline_period - :v_forecast_periods + 1) AND :v_baseline_period
      AND ps.GL_CODE NOT IN ('GM-001', 'EBIT-001', 'TAX-001', 'NPAT-001')
    GROUP BY gl.FISCAL_PERIOD, gl.COST_CENTRE_ID, gl.GL_CODE, ps.PNL_LEVEL_1, ps.GL_CODE;

    -- Compute deltas
    UPDATE SCENARIOS.SCENARIO_RESULTS
    SET DELTA_AMOUNT = SCENARIO_AMOUNT - BASELINE_AMOUNT,
        DELTA_PCT = CASE WHEN ABS(BASELINE_AMOUNT) > 0 THEN (SCENARIO_AMOUNT - BASELINE_AMOUNT) / ABS(BASELINE_AMOUNT) ELSE 0 END
    WHERE SCENARIO_ID = :P_SCENARIO_ID;

    -- Mark complete
    UPDATE SCENARIOS.SCENARIO_RUNS SET STATUS = 'COMPLETE' WHERE SCENARIO_ID = :P_SCENARIO_ID;

    RETURN 'SUCCESS: Line-level simulation complete for ' || :P_SCENARIO_ID;
END;
$$;

-- =============================================================================
-- PROCEDURE: GENERATE_REVENUE_FORECAST
-- Uses Snowflake ML FORECAST to project all P&L lines forward
-- Requires training views: FORECASTS.V_REVENUE_TRAINING, FORECASTS.V_COST_TRAINING
-- =============================================================================

USE SCHEMA FORECASTS;

-- Training view for revenue (3 revenue GL codes aggregated per cost centre)
CREATE OR REPLACE VIEW FORECASTS.V_REVENUE_TRAINING AS
SELECT
    COST_CENTRE_ID,
    PERIOD_START_DATE AS DS,
    SUM(AMOUNT_AUD) AS Y
FROM ACTUALS.GL_ACTUALS
WHERE GL_CODE IN ('REV-001', 'REV-002', 'REV-003')
  AND AMOUNT_AUD > 0
GROUP BY COST_CENTRE_ID, PERIOD_START_DATE;

-- Training view for all GL codes (cost centre × GL code as series)
CREATE OR REPLACE VIEW FORECASTS.V_COST_TRAINING AS
SELECT
    COST_CENTRE_ID || '|' || GL_CODE AS SERIES_KEY,
    PERIOD_START_DATE AS DS,
    SUM(AMOUNT_AUD) AS Y
FROM ACTUALS.GL_ACTUALS
GROUP BY COST_CENTRE_ID, GL_CODE, PERIOD_START_DATE;

CREATE OR REPLACE PROCEDURE FORECASTS.GENERATE_REVENUE_FORECAST(P_FORECAST_PERIODS INT DEFAULT 6)
RETURNS VARCHAR
LANGUAGE SQL
AS
$$
BEGIN
    -- Step 1: Retrain the revenue model with latest actuals
    CREATE OR REPLACE SNOWFLAKE.ML.FORECAST FORECASTS.REVENUE_MODEL(
      INPUT_DATA => TABLE(FORECASTS.V_REVENUE_TRAINING),
      SERIES_COLNAME => 'COST_CENTRE_ID',
      TIMESTAMP_COLNAME => 'DS',
      TARGET_COLNAME => 'Y',
      CONFIG_OBJECT => {'frequency': '1 month', 'ON_ERROR': 'SKIP'}
    );

    -- Step 2: Generate revenue forecasts
    DELETE FROM FORECASTS.REVENUE_FORECAST;

    INSERT INTO FORECASTS.REVENUE_FORECAST
      (MODEL_VERSION, COST_CENTRE_ID, FORECAST_DATE, FORECAST_PERIOD, REVENUE_FORECAST, REVENUE_LOWER_95, REVENUE_UPPER_95, CONFIDENCE)
    SELECT
        'ml-forecast-' || CURRENT_DATE()::VARCHAR,
        SERIES,
        TS,
        ROW_NUMBER() OVER (PARTITION BY SERIES ORDER BY TS),
        FORECAST,
        LOWER_BOUND,
        UPPER_BOUND,
        0.95
    FROM TABLE(FORECASTS.REVENUE_MODEL!FORECAST(
        FORECASTING_PERIODS => :P_FORECAST_PERIODS,
        CONFIG_OBJECT => {'prediction_interval': 0.95}
    ));

    -- Step 3: Retrain and regenerate cost forecasts (all GL codes)
    CREATE OR REPLACE SNOWFLAKE.ML.FORECAST FORECASTS.COST_MODEL(
      INPUT_DATA => TABLE(FORECASTS.V_COST_TRAINING),
      SERIES_COLNAME => 'SERIES_KEY',
      TIMESTAMP_COLNAME => 'DS',
      TARGET_COLNAME => 'Y',
      CONFIG_OBJECT => {'frequency': '1 month', 'ON_ERROR': 'SKIP'}
    );

    DELETE FROM FORECASTS.COST_FORECAST;

    INSERT INTO FORECASTS.COST_FORECAST
      (MODEL_VERSION, COST_CENTRE_ID, GL_CODE, FORECAST_DATE, FORECAST_PERIOD, COST_FORECAST, COST_LOWER_95, COST_UPPER_95)
    SELECT
        'ml-forecast-' || CURRENT_DATE()::VARCHAR,
        SPLIT_PART(SERIES, '|', 1),
        SPLIT_PART(SERIES, '|', 2),
        TS,
        ROW_NUMBER() OVER (PARTITION BY SERIES ORDER BY TS),
        FORECAST,
        LOWER_BOUND,
        UPPER_BOUND
    FROM TABLE(FORECASTS.COST_MODEL!FORECAST(
        FORECASTING_PERIODS => :P_FORECAST_PERIODS,
        CONFIG_OBJECT => {'prediction_interval': 0.95}
    ));

    -- Step 4: Update version tracking
    UPDATE FORECASTS.FORECAST_VERSIONS SET STATUS = 'SUPERSEDED' WHERE STATUS = 'CURRENT';
    INSERT INTO FORECASTS.FORECAST_VERSIONS (VERSION_NUMBER, GENERATED_AT, GENERATED_BY, STATUS, NOTES, GL_CODES_COVERED, FORECAST_PERIODS)
    VALUES (
      (SELECT COALESCE(MAX(VERSION_NUMBER), 0) + 1 FROM FORECASTS.FORECAST_VERSIONS),
      CURRENT_TIMESTAMP(), CURRENT_USER(), 'CURRENT',
      'Full P&L forecast via SNOWFLAKE.ML.FORECAST (REVENUE_MODEL + COST_MODEL)', 16, :P_FORECAST_PERIODS
    );

    RETURN 'SUCCESS: Retrained models and generated ' || :P_FORECAST_PERIODS || ' period forecasts for revenue + all cost lines';
END;
$$;

-- =============================================================================
-- PROCEDURE: COMPARE_SCENARIOS
-- Computes side-by-side comparison between two scenarios (or scenario vs baseline)
-- =============================================================================

CREATE OR REPLACE PROCEDURE SCENARIOS.COMPARE_SCENARIOS(P_SCENARIO_A VARCHAR, P_SCENARIO_B VARCHAR DEFAULT NULL)
RETURNS VARCHAR
LANGUAGE SQL
AS
$$
BEGIN
    -- Clear existing comparison for these scenarios
    DELETE FROM SCENARIOS.SCENARIO_COMPARE
    WHERE SCENARIO_A_ID = :P_SCENARIO_A
      AND (SCENARIO_B_ID = :P_SCENARIO_B OR (:P_SCENARIO_B IS NULL AND SCENARIO_B_ID IS NULL));

    IF (:P_SCENARIO_B IS NOT NULL) THEN
        -- Scenario vs Scenario
        INSERT INTO SCENARIOS.SCENARIO_COMPARE (SCENARIO_A_ID, SCENARIO_B_ID, COST_CENTRE_ID, GL_CODE, FISCAL_PERIOD, AMOUNT_A, AMOUNT_B, DELTA, DELTA_PCT)
        SELECT
            :P_SCENARIO_A,
            :P_SCENARIO_B,
            a.COST_CENTRE_ID,
            a.GL_CODE,
            a.FISCAL_PERIOD,
            a.SCENARIO_AMOUNT,
            b.SCENARIO_AMOUNT,
            b.SCENARIO_AMOUNT - a.SCENARIO_AMOUNT,
            CASE WHEN a.SCENARIO_AMOUNT != 0 THEN (b.SCENARIO_AMOUNT - a.SCENARIO_AMOUNT) / a.SCENARIO_AMOUNT ELSE 0 END
        FROM SCENARIOS.SCENARIO_RESULTS a
        JOIN SCENARIOS.SCENARIO_RESULTS b
            ON a.COST_CENTRE_ID = b.COST_CENTRE_ID
            AND a.GL_CODE = b.GL_CODE
            AND a.FISCAL_PERIOD = b.FISCAL_PERIOD
        WHERE a.SCENARIO_ID = :P_SCENARIO_A
          AND b.SCENARIO_ID = :P_SCENARIO_B;
    ELSE
        -- Scenario vs Baseline (current state from actuals)
        INSERT INTO SCENARIOS.SCENARIO_COMPARE (SCENARIO_A_ID, SCENARIO_B_ID, COST_CENTRE_ID, GL_CODE, FISCAL_PERIOD, AMOUNT_A, AMOUNT_B, DELTA, DELTA_PCT)
        SELECT
            :P_SCENARIO_A,
            NULL,
            a.COST_CENTRE_ID,
            a.GL_CODE,
            a.FISCAL_PERIOD,
            a.SCENARIO_AMOUNT,
            a.BASELINE_AMOUNT,
            a.SCENARIO_AMOUNT - a.BASELINE_AMOUNT,
            CASE WHEN a.BASELINE_AMOUNT != 0 THEN (a.SCENARIO_AMOUNT - a.BASELINE_AMOUNT) / a.BASELINE_AMOUNT ELSE 0 END
        FROM SCENARIOS.SCENARIO_RESULTS a
        WHERE a.SCENARIO_ID = :P_SCENARIO_A;
    END IF;

    RETURN 'SUCCESS: Comparison generated for scenario ' || :P_SCENARIO_A;
END;
$$;
