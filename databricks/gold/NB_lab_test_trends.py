# MAGIC %md
# MAGIC # NB_lab_test_trends

        ### Builds `adb_caresync.gold.lab_test_trends` (one row per test type per month) from `silver.lab_results` per the STTM `sttm_silver_to_gold.xlsx` (sheet `lab_test_trends`), with calendar month/quarter names and a month-over-month LAG trend on abnormal rate. Load type: FULL rebuild (CREATE OR REPLACE TABLE ... AS SELECT).

# COMMAND ----------

spark.sql("""
CREATE OR REPLACE TABLE adb_caresync.gold.lab_test_trends
COMMENT 'Lab test trends: one row per test type per month with abnormal/critical rates and month-over-month abnormal-rate change. Source: STTM silver_to_gold, sheet lab_test_trends.'
AS
WITH monthly AS (
  SELECT
    test_name,
    year(test_date)                       AS year,
    month(test_date)                      AS month,
    COUNT(*)                              AS total_tests,
    COUNT_IF(result_status = 'Abnormal')  AS abnormal_test_count,
    COUNT_IF(result_status = 'Critical')  AS critical_test_count
  FROM adb_caresync.silver.lab_results
  GROUP BY test_name, year(test_date), month(test_date)
),
rates AS (
  SELECT
    m.*,
    CAST(abnormal_test_count * 100.0 / total_tests AS DECIMAL(5,2)) AS abnormal_rate_pct,
    CAST(critical_test_count * 100.0 / total_tests AS DECIMAL(5,2)) AS critical_rate_pct
  FROM monthly m
),
with_lag AS (
  -- Previous month for the same test (NULL for a test's first month)
  SELECT
    r.*,
    LAG(abnormal_rate_pct) OVER (PARTITION BY test_name ORDER BY year, month) AS prev_month_abnormal_rate_pct
  FROM rates r
)
SELECT
  w.test_name,
  w.year,
  w.month,
  c.month_name,
  c.quarter_name,
  CAST(w.total_tests AS INT)                                                 AS total_tests,
  CAST(w.abnormal_test_count AS INT)                                         AS abnormal_test_count,
  CAST(w.critical_test_count AS INT)                                         AS critical_test_count,
  w.abnormal_rate_pct,
  w.critical_rate_pct,
  w.prev_month_abnormal_rate_pct,
  CAST(w.abnormal_rate_pct - w.prev_month_abnormal_rate_pct AS DECIMAL(6,2)) AS abnormal_rate_change_pct  -- NULL when no prior month
FROM with_lag w
LEFT JOIN adb_caresync.silver.calendar c  -- join on first day of month; calendar key column is `datekey`
  ON c.datekey = CAST(date_format(make_date(w.year, w.month, 1), 'yyyyMMdd') AS INT);
  """)

# COMMAND ----------
target_table = "adb_caresync.gold.lab_test_trends"
updated_df = spark.read.table(target_table)

records_count = updated_df.count()
print(f"Records written to {target_table} : {records_count}")
dbutils.notebook.exit(str(records_count))