-- =============================================================================
-- FINANCE CONTROL TOWER — Trade Performance Schema
-- Retail-centric data model: Sales, Product Hierarchy, Channels, Calendar
-- =============================================================================

USE ROLE SYSADMIN;
USE DATABASE FINANCE_CONTROL_TOWER;

-- =============================================================================
-- SCHEMA: TRADE — Core trade performance analytics
-- =============================================================================
CREATE SCHEMA IF NOT EXISTS TRADE
    COMMENT = 'Trade performance analytics: sales fact, product hierarchy, channels, promotions';

-- Product / Merchandise hierarchy
CREATE OR REPLACE TABLE TRADE.PRODUCT_HIERARCHY (
    PRODUCT_ID      VARCHAR(20) PRIMARY KEY,
    PRODUCT_NAME    VARCHAR(200),
    CLASS           VARCHAR(100),
    DEPARTMENT      VARCHAR(100),
    RBU             VARCHAR(100),
    DIVISION        VARCHAR(50)
);

-- Channel dimension
CREATE OR REPLACE TABLE TRADE.CHANNEL_DIM (
    CHANNEL_ID      VARCHAR(10) PRIMARY KEY,
    CHANNEL_NAME    VARCHAR(50),
    IS_DIGITAL      BOOLEAN
);

-- Calendar dimension with contextual drivers
CREATE OR REPLACE TABLE TRADE.CALENDAR_DIM (
    CAL_DATE        DATE PRIMARY KEY,
    FISCAL_YEAR     INT,
    FISCAL_PERIOD   INT,
    FISCAL_WEEK     INT,
    DAY_OF_WEEK     VARCHAR(10),
    IS_WEEKEND      BOOLEAN,
    IS_PUBLIC_HOLIDAY BOOLEAN,
    HOLIDAY_NAME    VARCHAR(100),
    IS_SCHOOL_HOLIDAY BOOLEAN,
    STATE           VARCHAR(10),
    TRADING_EVENT   VARCHAR(100)
);

-- Promotional calendar
CREATE OR REPLACE TABLE TRADE.PROMOTIONS (
    PROMO_ID        VARCHAR(36) DEFAULT UUID_STRING(),
    PROMO_NAME      VARCHAR(200),
    PROMO_TYPE      VARCHAR(50),
    START_DATE      DATE,
    END_DATE        DATE,
    DIVISION        VARCHAR(50),
    DEPARTMENT      VARCHAR(100),
    DISCOUNT_PCT    FLOAT,
    STATUS          VARCHAR(20)
);

-- Weekly sales fact (core trade table)
CREATE OR REPLACE TABLE TRADE.SALES_FACT (
    SALE_ID         VARCHAR(36) DEFAULT UUID_STRING(),
    FISCAL_YEAR     INT,
    FISCAL_PERIOD   INT,
    FISCAL_WEEK     INT,
    COST_CENTRE_ID  VARCHAR(20),
    CHANNEL_ID      VARCHAR(10),
    PRODUCT_ID      VARCHAR(20),
    SALES_AUD       FLOAT,
    COST_AUD        FLOAT,
    MARGIN_AUD      FLOAT,
    MARGIN_PCT      FLOAT,
    UNITS           INT,
    TRANSACTIONS    INT,
    ASP             FLOAT,
    ITEMS_PER_BASKET FLOAT,
    BASKET_VALUE    FLOAT,
    IS_PROMOTIONAL  BOOLEAN DEFAULT FALSE,
    IS_CLEARANCE    BOOLEAN DEFAULT FALSE
);

-- Grants
GRANT ALL PRIVILEGES ON SCHEMA FINANCE_CONTROL_TOWER.TRADE TO ROLE FCT_ANALYST;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA FINANCE_CONTROL_TOWER.TRADE TO ROLE FCT_ANALYST;
