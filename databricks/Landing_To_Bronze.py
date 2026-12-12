# MAGIC %md
# MAGIC ### Landing To Bronze Layer Ingestion

# COMMAND ----------
dbutils.widgets.text("source_system", "", "Source System")
dbutils.widgets.text("table_name", "", "Table Name")
dbutils.widgets.text("landing_timestamp", "", "Landing Timestamp")
dbutils.widgets.text("source_file_format", "", "Source File Format")

source_system = dbutils.widgets.get("source_system")
table_name = dbutils.widgets.get("table_name")
landing_timestamp = dbutils.widgets.get("landing_timestamp")
source_file_format = dbutils.widgets.get("source_file_format")

# COMMAND ----------
import os

landing_path = f'/Volumes/adb_caresync/landing/landing_volume/{source_system}/{table_name}/{landing_timestamp}/'

# os.path.exists returns False if the folder or any parent directory is missing
if not os.path.exists(landing_path):
    print(f"No new files are received. Path does not exist: {landing_path}")
    dbutils.notebook.exit(f"No new files received for {source_system}/{table_name}/{landing_timestamp}")

# COMMAND ----------
if source_file_format.lower() == 'csv':
    landing_df = spark.read.format('csv').option('header', 'true').option('inferSchema', 'true').load(landing_path)
else:
    landing_df = spark.read.format('parquet').load(landing_path)

# COMMAND ----------
from pyspark.sql.functions import lit, current_timestamp

updated_df = landing_df.withColumn("landing_timestamp", lit(landing_timestamp)) \
                       .withColumn("insert_timestamp", current_timestamp())

# COMMAND ----------
updated_df.write.mode("append").saveAsTable(f"adb_caresync.bronze.{table_name}")