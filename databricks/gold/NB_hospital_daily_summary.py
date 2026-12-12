# MAGIC %md
# MAGIC #NB_hospital_daily_summary

###Builds `adb_caresync.gold.hospital_daily_summary` (one row per hospital per day) from `silver.lab_results` per the STTM `sttm_silver_to_gold.xlsx` (sheet `hospital_daily_summary`), with hospital and calendar attributes and a day-over-day LAG trend. Load type: FULL rebuild (CREATE OR REPLACE TABLE ... AS SELECT).

# COMMAND ----------

spark.sql("""
CREATE OR REPLACE TABLE adb_caresync.gold.hospital_daily_summary
COMMENT 'Hospital daily summary: one row per hospital per test day with volume, abnormal/critical rates and day-over-day trend. Source: STTM silver_to_gold, sheet hospital_daily_summary.'
AS
WITH daily AS (
  SELECT
    hospital_id,
    test_date                             AS summary_date,
    COUNT(*)                              AS total_tests,
    COUNT(DISTINCT patient_id)            AS unique_patients_tested,
    COUNT(DISTINCT doctor_id)             AS active_doctor_count,
    COUNT_IF(result_status = 'Abnormal')  AS abnormal_test_count,
    COUNT_IF(result_status = 'Critical')  AS critical_test_count
  FROM adb_caresync.silver.lab_results
  GROUP BY hospital_id, test_date
),
with_lag AS (
  -- Previous test day for the same hospital (NULL for a hospital's first day)
  SELECT
    d.*,
    LAG(total_tests) OVER (PARTITION BY hospital_id ORDER BY summary_date) AS prev_day_total_tests
  FROM daily d
)
SELECT
  w.hospital_id,
  h.hospital_name,
  w.summary_date,
  c.day_name,
  c.is_weekend,
  CAST(w.total_tests AS INT)                                              AS total_tests,
  CAST(w.unique_patients_tested AS INT)                                   AS unique_patients_tested,
  CAST(w.active_doctor_count AS INT)                                      AS active_doctor_count,
  CAST(w.abnormal_test_count AS INT)                                      AS abnormal_test_count,
  CAST(w.critical_test_count AS INT)                                      AS critical_test_count,
  CAST(w.abnormal_test_count * 100.0 / w.total_tests AS DECIMAL(5,2))     AS abnormal_rate_pct,
  CAST(w.critical_test_count * 100.0 / w.total_tests AS DECIMAL(5,2))     AS critical_rate_pct,
  CAST(w.prev_day_total_tests AS INT)                                     AS prev_day_total_tests,
  CASE
    WHEN w.prev_day_total_tests IS NULL OR w.prev_day_total_tests = 0 THEN NULL
    ELSE CAST((w.total_tests - w.prev_day_total_tests) * 100.0 / w.prev_day_total_tests AS DECIMAL(6,2))
  END                                                                     AS test_volume_change_pct
FROM with_lag w
LEFT JOIN adb_caresync.silver.hospitals h
  ON w.hospital_id = h.hospital_id
LEFT JOIN adb_caresync.silver.calendar c  -- calendar key column is `datekey` (INT yyyyMMdd)
  ON c.datekey = CAST(date_format(w.summary_date, 'yyyyMMdd') AS INT);
  """)

# COMMAND ----------
target_table = "adb_caresync.gold.hospital_daily_summary"
updated_df = spark.read.table(target_table)

records_count = updated_df.count()
print(f"Records written to {target_table} : {records_count}")
dbutils.notebook.exit(str(records_count))