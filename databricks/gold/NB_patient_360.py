# MAGIC %md
# MAGIC # # NB_patient_360

        ### Builds `adb_caresync.gold.patient_360` (one row per patient) from the silver layer per the STTM `sttm_silver_to_gold.xlsx` (sheet `patient_360`). Driving table `silver.patients`, LEFT JOINed to hospitals, insurance providers and per-patient aggregated lab results. Load type: FULL rebuild (CREATE OR REPLACE TABLE ... AS SELECT).

# COMMAND ----------
spark.sql("""
CREATE OR REPLACE TABLE adb_caresync.gold.patient_360
COMMENT 'Patient 360: one row per patient with hospital, insurance provider and lab-result summary. Source: STTM silver_to_gold, sheet patient_360.'
AS
WITH lab_agg AS (
  -- Lab results aggregated to patient grain
  SELECT
    patient_id,
    COUNT(*)                              AS total_tests,
    COUNT_IF(result_status = 'Abnormal')  AS abnormal_test_count,
    COUNT_IF(result_status = 'Critical')  AS critical_test_count,
    MAX(test_date)                        AS last_test_date
  FROM adb_caresync.silver.lab_results
  GROUP BY patient_id
)
SELECT
  p.patient_id,
  p.first_name,
  p.last_name,
  CAST(p.date_of_birth AS DATE)                                                          AS date_of_birth,  -- silver column is TIMESTAMP
  CAST(FLOOR(datediff(current_date(), CAST(p.date_of_birth AS DATE)) / 365.25) AS INT)    AS age,
  p.gender,
  p.city,
  p.state,
  p.registered_hospital_id                                                               AS hospital_id,
  h.hospital_name,
  p.insurance_provider_id,
  ip.provider_name                                                                       AS insurance_provider_name,
  CAST(COALESCE(l.total_tests, 0) AS INT)                                                AS total_tests,
  CAST(COALESCE(l.abnormal_test_count, 0) AS INT)                                        AS abnormal_test_count,
  CAST(COALESCE(l.critical_test_count, 0) AS INT)                                        AS critical_test_count,
  l.last_test_date
FROM adb_caresync.silver.patients p
LEFT JOIN adb_caresync.silver.hospitals h
  ON p.registered_hospital_id = h.hospital_id
LEFT JOIN adb_caresync.silver.insurance_providers ip
  ON p.insurance_provider_id = ip.insurance_provider_id
LEFT JOIN lab_agg l
  ON p.patient_id = l.patient_id;
""")

# COMMAND ----------
target_table = "adb_caresync.gold.patient_360"
updated_df = spark.read.table(target_table)

records_count = updated_df.count()
print(f"Records written to {target_table} : {records_count}")
dbutils.notebook.exit(str(records_count))