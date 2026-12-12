dbutils.widgets.text("notebook_name", "")

notebook_name = dbutils.widgets.get("notebook_name")

# COMMAND ----------
notebook_mapping = {
    "hospital_daily_summary": "/Workspace/caresync-repo/caresync_adb/gold/NB_hospital_daily_summary",
    "lab_test_trends": "/Workspace/caresync-repo/caresync_adb/gold/NB_lab_test_trends",
    "patient_360": "/Workspace/caresync-repo/caresync_adb/gold/NB_patient_360"
}

if notebook_name not in notebook_mapping:
    raise ValueError(f"Invalid notebook: {notebook_name}")

selected_notebook = notebook_mapping[notebook_name]

result = dbutils.notebook.run(
    selected_notebook,
    0
)

records_count = int(result)

# COMMAND ----------
print(f"Notebook: {notebook_name}")
print(f"Record count: {records_count}")

dbutils.notebook.exit(str(records_count))