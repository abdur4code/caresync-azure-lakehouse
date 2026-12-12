# Databricks notebook source
# MAGIC %md
# MAGIC ### Bronze To Silver Layer Ingestion

# COMMAND ----------

dbutils.widgets.text("landing_timestamp", "", "Landing Timestamp")
dbutils.widgets.text("table_name", "", "Table Name")
dbutils.widgets.text("merge_keys", "", "Merge Keys")
dbutils.widgets.text("load_type", "", "Load Type")

landing_timestamp = dbutils.widgets.get("landing_timestamp")
table_name = dbutils.widgets.get("table_name")
merge_keys = dbutils.widgets.get("merge_keys")
load_type = dbutils.widgets.get("load_type")

print("=" * 80)
print("STEP 1: Reading input parameters")
print("=" * 80)
print(f"  landing_timestamp : '{landing_timestamp}'")
print(f"  table_name        : '{table_name}'")
print(f"  load_type         : '{load_type}'")
print(f"  merge_keys        : '{merge_keys}'")

# COMMAND ----------

source_table = f"adb_caresync.bronze.{table_name}"
source_filter = f"landing_timestamp = '{landing_timestamp}'"

print("=" * 80)
print("STEP 2: Reading data from Bronze layer")
print("=" * 80)
print(f"  Source table : {source_table}")
print(f"  Filter       : {source_filter}")

bronze_df = spark.read.table(source_table).filter(source_filter)

print(f"  Columns      : {bronze_df.columns}")
print(f"  Rows read    : {bronze_df.count()}")

# COMMAND ----------

from pyspark.sql.functions import current_timestamp
print("=" * 80)
print("STEP 3: Adding audit columns")
print("=" * 80)
print("  Setting 'insert_timestamp' and 'updated_timestamp' to current_timestamp()")

updated_df = bronze_df.withColumn("insert_timestamp", current_timestamp()).withColumn("updated_timestamp", current_timestamp())

print(f"  Final columns : {updated_df.columns}")

# COMMAND ----------

target_table = f"adb_caresync.silver.{table_name}"
load_type = load_type.strip().upper()

print("=" * 80)
print("STEP 4: Writing data to Silver layer")
print("=" * 80)
print(f"  Target table : {target_table}")
print(f"  Load type    : {load_type if load_type else '<empty>'}")

if load_type == "FULL":
    print("  Mode         : FULL -> overwriting the entire target table with the current batch")
    updated_df.write.mode("overwrite").saveAsTable(target_table)
    print(f"  Done         : {target_table} overwritten successfully")

elif load_type == "APPEND":
    print("  Mode         : APPEND -> adding current batch rows to the end of the target table")
    updated_df.write.mode("append").saveAsTable(target_table)
    print(f"  Done         : rows appended to {target_table} successfully")

elif load_type == "MERGE":
    print("  Mode         : MERGE -> update existing records and insert new ones by merge keys")
    keys = [k.strip() for k in merge_keys.split(",") if k.strip()]
    print(f"  Merge keys   : {keys}")
    if not keys:
        raise ValueError("merge_keys must be provided (comma-separated) when load type is MERGE")
    missing = [k for k in keys if k not in updated_df.columns]
    if missing:
        raise ValueError(f"merge_keys not found in source data: {missing}")
    print("  Validation   : all merge keys exist in the source data")

    if not spark.catalog.tableExists(target_table):
        print(f"  Target check : {target_table} does not exist -> creating it from the current batch")
        updated_df.write.mode("overwrite").saveAsTable(target_table)
        print(f"  Done         : {target_table} created successfully")
    else:
        print(f"  Target check : {target_table} exists -> running MERGE")
        source_df = updated_df.dropDuplicates(keys)
        print(f"  Dedup        : removed duplicate rows on keys {keys} so each key matches at most once")
        source_df.createOrReplaceTempView("silver_merge_source")
        print("  Temp view    : source data registered as 'silver_merge_source'")

        merge_condition = " AND ".join([f"t.`{k}` <=> s.`{k}`" for k in keys])
        update_set = ", ".join([f"t.`{c}` = s.`{c}`" for c in source_df.columns if c != "insert_timestamp"])
        insert_columns = ", ".join(source_df.columns)
        insert_values = ", ".join([f"s.`{c}`" for c in source_df.columns])

        merge_query = f"""
            MERGE INTO {target_table} AS t
            USING silver_merge_source AS s
            ON {merge_condition}
            WHEN MATCHED THEN UPDATE SET {update_set}
            WHEN NOT MATCHED THEN INSERT ({insert_columns}) VALUES ({insert_values})
        """

        print(f"  Match on     : {merge_condition}")
        print("  On update    : all columns refreshed except 'insert_timestamp' (original insert time kept)")
        print("  MERGE query prepared:")
        print("-" * 80)
        print(merge_query)
        print("-" * 80)

        merge_result = spark.sql(merge_query)
        print("  Done         : MERGE completed. Result metrics:")
        display(merge_result)

else:
    print("  Error        : load type not recognised, nothing was written")
    raise ValueError(f"Unsupported load type '{load_type}'. Expected FULL, APPEND or MERGE.")

# COMMAND ----------

records_count = updated_df.count()

print("=" * 80)
print("STEP 5: Finishing")
print("=" * 80)
print(f"  Records processed in this batch : {records_count}")
print("  Exiting notebook and returning the record count to the caller")
dbutils.notebook.exit(str(records_count))

