# MAGIC %md
# MAGIC # Prepare Calendar Table
    ###Builds the standard date dimension `adb_caresync.silver.calendar` with one row per day from 1940-01-01 to 2030-12-31.

# COMMAND ----------
CREATE OR REPLACE TABLE adb_caresync.silver.calendar
COMMENT 'Standard calendar (date dimension), one row per day from 1940-01-01 to 2030-12-31. Weeks are ISO (Monday start).'
AS
WITH dates AS (
  SELECT explode(sequence(DATE'1940-01-01', DATE'2030-12-31', INTERVAL 1 DAY)) AS date
)
SELECT
  CAST(date_format(date, 'yyyyMMdd') AS INT)                AS datekey,
  date,
  -- Year / half / quarter
  year(date)                                                AS year,
  CASE WHEN month(date) <= 6 THEN 1 ELSE 2 END              AS half_year,
  quarter(date)                                             AS quarter,
  concat('Q', quarter(date))                                AS quarter_name,
  concat(year(date), '-Q', quarter(date))                   AS year_quarter,
  -- Month
  month(date)                                               AS month,
  date_format(date, 'MMMM')                                 AS month_name,
  date_format(date, 'MMM')                                  AS month_short_name,
  date_format(date, 'yyyy-MM')                              AS year_month,
  CAST(date_format(date, 'yyyyMM') AS INT)                  AS year_month_key,
  -- Week (ISO 8601, Monday start)
  weekofyear(date)                                          AS week,
  extract(YEAROFWEEK FROM date)                             AS iso_week_year,
  CAST(ceil(day(date) / 7.0) AS INT)                        AS week_of_month,
  -- Day
  day(date)                                                 AS day_of_month,
  dayofyear(date)                                           AS day_of_year,
  weekday(date) + 1                                         AS day_of_week,   -- 1 = Monday ... 7 = Sunday
  date_format(date, 'EEEE')                                 AS day_name,
  date_format(date, 'EEE')                                  AS day_short_name,
  weekday(date) >= 5                                        AS is_weekend,
  weekday(date) < 5                                         AS is_weekday,
  -- Period boundaries
  CAST(date_trunc('WEEK', date) AS DATE)                    AS week_start_date,
  date_add(CAST(date_trunc('WEEK', date) AS DATE), 6)       AS week_end_date,
  trunc(date, 'MM')                                         AS month_start_date,
  last_day(date)                                            AS month_end_date,
  trunc(date, 'QUARTER')                                    AS quarter_start_date,
  date_sub(add_months(trunc(date, 'QUARTER'), 3), 1)        AS quarter_end_date,
  trunc(date, 'YEAR')                                       AS year_start_date,
  make_date(year(date), 12, 31)                             AS year_end_date,
  -- Flags / counts
  day(last_day(date))                                       AS days_in_month,
  date = trunc(date, 'MM')                                  AS is_month_start,
  date = last_day(date)                                     AS is_month_end,
  (year(date) % 4 = 0 AND year(date) % 100 <> 0) OR year(date) % 400 = 0 AS is_leap_year
FROM dates;