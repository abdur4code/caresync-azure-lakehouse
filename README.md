# CareSync: Building a Resilient Azure Healthcare Data Platform

<!-- 
  MODERN BRAND LOGOS via https://thesvg.org/
  Note: Verify or swap any icon slug directly from https://thesvg.org/ if you want specific Azure sub-service variants.
-->
<p align="left">
  <img src="https://thesvg.org/icons/azure-data-factories/default.svg" alt="ADF" height="32" />&nbsp;&nbsp;
  <img src="https://thesvg.org/icons/databricks/default.svg" alt="Databricks" height="32" />&nbsp;&nbsp;
  <img src="https://thesvg.org/icons/postgresql/default.svg" alt="PostgreSQL" height="32">&nbsp;&nbsp;
  <img src="https://thesvg.org/icons/azure-azure-sql/default.svg" alt="Azure SQL" height="32" />&nbsp;&nbsp;
  <img src="https://thesvg.org/icons/azure-logic-apps/default.svg" alt="Logic Apps" height="30" />&nbsp;&nbsp;
  <img src="https://thesvg.org/icons/react/default.svg" alt="React" height="30" />&nbsp;&nbsp;
  <img src="https://thesvg.org/icons/tailwindcss/default.svg" alt="Tailwincss" height="26"/>&nbsp;&nbsp;
  <img src="https://thesvg.org/icons/github/dark.svg" alt="GitHub" height="30"  />&nbsp;&nbsp;
</p>

> **A green pipeline does not automatically mean a reliable data platform.**  
> **CareSync** is an end-to-end Azure data engineering project built to go beyond moving files from Point A to Point B, focusing on incremental loading, fault-tolerant retries, API-driven cloud orchestration, operational auditing, and automated alerting for simulated healthcare data.

<!-- PLACEHOLDER: Replace with your live deployed React dashboard URL -->
**Live Analytics Dashboard:** [Launch CareSync Dashboard](https://caresync-azure-lakehouse.vercel.app/)

---

<!-- PLACEHOLDER: 1 GIF / Live Architecture Flow -->
<p align="center">
  <img src="./assets/CareSync_Active_Architecture_Flow.gif" alt="CareSync Live Architecture Flow" width="100%" />
</p>
<p align="center"><em>CareSync end-to-end architecture and live data flow.</em></p>

---

## Table of Contents

- [Why CareSync Exists](#why-caresync-exists)
- [Tech Stack](#tech-stack)
- [How Data Moves Through CareSync](#how-data-moves-through-caresync)
- [Engineering Challenges: What Broke, Why & How It Was Solved](#engineering-challenges-what-broke-why--how-it-was-solved)
- [Pipeline & Job Visual Walkthrough](#pipeline--job-visual-walkthrough)
  - [Azure Data Factory (7 Pipelines)](#azure-data-factory-7-pipelines)
  - [Azure Databricks (2 Jobs)](#azure-databricks-2-jobs)
  - [Operational Alerting (Azure Logic Apps)](#operational-alerting-azure-logic-apps)
  - [End-to-End Execution Proof](#end-to-end-execution-proof)
- [Consumption Layer: The Analytics Dashboard](#consumption-layer-the-analytics-dashboard)
- [How to Set Up & Run This Project](#how-to-set-up--run-this-project)
- [Repository Structure](#repository-structure)
- [Honest Limitations & What's Next](#honest-limitations--whats-next)

---

## Why CareSync Exists

Anyone can wire up a few Azure services on an architecture diagram and run a one-off copy activity. The real test of a data platform happens in the messy middle: What happens when data comes from multiple operational sources? How do you avoid hardcoding every single table into your orchestrator? What happens if a pipeline fails halfway through a batch? And how does a team know a run succeeded (or why it broke) without manually clicking through cloud logs?

**CareSync** models a fictional healthcare data platform built to answer those questions. It ingests simulated hospital, doctor, patient, and lab datasets from **PostgreSQL (`neon_postgres`)** and **CSV files**, refines them through a **Medallion Architecture** (**Landing -> Bronze -> Silver -> Gold**), tracks every run in **Azure SQL**, and dispatches branded execution reports via **Azure Logic Apps**.

---

## Tech Stack

| Layer | Technology | Logo | Role in CareSync |
| :--- | :--- | :---: | :--- |
| **Sources** | PostgreSQL (`neon_postgres`) & CSV | <img src="https://thesvg.org/icons/postgresql/default.svg" height="26" alt="PostgreSQL" /> | Operational source records for hospitals, doctors, and patients. |
| **Orchestration** | Azure Data Factory (ADF) | <img src="https://thesvg.org/icons/azure-data-factories/default.svg" height="24" alt="ADF" /> | Metadata-driven ingestion, REST API job orchestration, polling, and error handling. |
| **Data Lake** | Azure Data Lake Storage Gen2 | <img src="./assets/Azure Data Lake Storage Gen2 (ADLS).svg" height="26" alt="ADLS Gen2" /> | Central cloud storage organized into Landing, Bronze, Silver, and Gold zones. |
| **Processing** | Azure Databricks (Serverless) | <img src="https://thesvg.org/icons/databricks/default.svg" height="24" alt="Databricks" /> | PySpark/SQL Medallion transformations, deduplication, `FULL`/`MERGE` upserts, and Gold aggregations. |
| **Governance** | Unity Catalog | <img src="https://thesvg.org/icons/gcp-data-catalog/default.svg" height="26" alt="Unity Catalog" /> | External locations, managed storage access, and catalog organization. |
| **Metadata & Audit** | Azure SQL Database | <img src="https://thesvg.org/icons/azure-azure-sql/default.svg" height="26" alt="Azure SQL" /> | Stores table configuration, watermarks, and stage-level execution audit history. |
| **Secrets** | Azure Key Vault | <img src="https://thesvg.org/icons/azure-key-vaults/default.svg" height="24" alt="Key Vault" /> | Secure runtime storage for the Databricks Personal Access Token (PAT) and credentials. |
| **Alerting** | Azure Logic Apps + Gmail | <img src="https://thesvg.org/icons/azure-logic-apps/default.svg" height="22" alt="Logic Apps Gmail" /> <img src="https://thesvg.org/icons/gmail/default.svg" height="20" alt="Logic Apps Gmail" /> | Sends CareSync-branded HTML operational run reports after pipeline execution. |
| **Frontend** | React + Tailwind CSS | <img src="https://thesvg.org/icons/react/default.svg" height="20" alt="React" /> <img src="https://thesvg.org/icons/tailwindcss/default.svg" height="16" alt="Tailwind CSS" /> | Healthcare reporting dashboard demonstrating Gold-layer consumption. |
| **Version Control** | GitHub | <img src="https://thesvg.org/icons/github/dark.svg" height="24" alt="GitHub" /> | Source control for notebooks, pipeline definitions, SQL scripts, and UI code. |

<!-- Tip: For individual Azure service SVGs (Data Factory, Key Vault, Logic Apps, Storage), search their exact slugs on https://thesvg.org/ and replace the `azure/default.svg` URLs above. -->

---

## How Data Moves Through CareSync

Instead of building rigid, one-off pipelines for every table, CareSync is **metadata-driven**. An **Azure SQL Configuration Table** acts as the brain of the system, defining source systems, file paths, target Bronze/Silver/Gold table names, load types (`FULL` for `hospitals` and `doctors`; `MERGE` with `patient_id` for `patients`), watermark columns, and active status.

Here is the lifecycle of a single run:

1. **Read Metadata & Watermarks:** ADF queries the Azure SQL Configuration Table to identify active entities and each table's last successfully processed watermark.
2. **Incremental Ingestion:** ADF iterates over the configured entities, pulling full or incremental slices from PostgreSQL and CSV files into the ADLS Gen2 Landing/Bronze path. Failure auditing lives right inside the ingestion pipeline so broken runs capture the exact failure reason.
3. **Authenticate via Key Vault:** ADF fetches the Databricks PAT securely from **Azure Key Vault** at runtime rather than hardcoding secrets in pipeline activities.
4. **Bronze & Silver Processing:** ADF calls the **Databricks Jobs REST API** to run the **Landing Bronze Silver Pipeline** (`landing_to_bronze` followed by `bronze_to_silver`), handling cleaning, duplicate checks, and `FULL`/`MERGE` upserts.
5. **Gold Layer Reporting:** Dedicated Gold notebooks generate business-ready tables:
   - `NB_hospital_daily_summary`
   - `NB_lab_test_trends`
   - `NB_patient_360`
6. **Gated Watermark & Audit Commit:** Only after downstream processing succeeds does the pipeline advance the watermark. Simultaneously, the **Azure SQL Audit Table** logs the `adf_run_id`, `table_id`, processing stage, status, `records_written`, start time, end time, and timestamp.
7. **Automated Stakeholder Notification:** ADF joins the Configuration and Audit tables into a consolidated JSON payload and calls an **Azure Logic App**, which emails a CareSync-branded operational summary via Gmail.

---

## Engineering Challenges: What Broke, Why & How It Was Solved

Building CareSync wasn't a smooth tutorial where every button turned green on the first click. Almost every valuable design choice in this repository came from hitting a real cloud roadblock, tracing the logs, and re-architecting around it.

### 1. The "Partial Failure" Watermark Trap
- **What happened:** While designing incremental loading, a critical failure scenario stood out: suppose the last good watermark is **November 14**, and the **November 15** run loads **100,000 records** into Bronze, but fails after writing only **60,000 records** to Silver.
- **Why it's dangerous:** If the watermark advances as soon as the ADF Copy Activity finishes, the system assumes November 15 is complete. On the next run, those missing 40,000 records would be silently skipped forever.
- **How it was solved:** Watermark updates were decoupled from individual copy activities and gated behind overall downstream processing success. If a run fails midway, the watermark stays at November 14. On retry, the pipeline safely re-reads the November 15 window, and **Silver-layer deduplication and idempotent `MERGE` logic** prevent the already-loaded 60,000 records from being duplicated while processing the remaining 40,000.

---

### 2. When Native ADF-Databricks Integration Hit a Compute Wall
- **What happened:** The original plan was to use ADF's native Databricks Notebook activity and dynamically pass notebook paths. That immediately failed in the available Azure student environment.
- **Root cause:** The native ADF Databricks activity required a compatible non-serverless cluster, while the environment only offered **serverless compute** and restricted creating the required cluster type.
- **How it was solved:** Instead of treating it as a dead end, the orchestration layer was rebuilt around the **Databricks Jobs REST API** invoked via **ADF Web Activities**. A Databricks Personal Access Token (PAT) was generated and stored in **Azure Key Vault**, retrieved dynamically at runtime by ADF, and passed via HTTP Authorization headers to trigger and monitor Databricks Jobs natively on serverless compute.

---

### 3. The `BLOCKED` Task Mystery (Parent Run ID vs. Child Task Run ID)
- **What happened:** Once ADF successfully triggered the Databricks job, the API returned a `runId` and `runPageUrl`, but attempts to pull the notebook's `record_count` output directly from that response failed. Even after switching to `runs/get-output`, retrieving output from `bronze_to_silver` kept failing.
- **Root cause:** Two subtle Databricks behaviors collided:
  1. In a multi-task job (`landing_to_bronze` -> `bronze_to_silver`), the **parent job `run_id`** is different from each **individual task's `run_id`**.
  2. ADF was calling `runs/get-output` while `bronze_to_silver` was still in a **`BLOCKED`** state, waiting for `landing_to_bronze` to finish under `max_concurrent_runs = 1`. Naturally, no output existed yet.
- **How it was solved:** Implemented a proper multi-step REST orchestration pattern using `runs/list`, `runs/get`, and `runs/get-output`. ADF now inspects the job run to resolve the specific **child task `run_id`**, polls its lifecycle state until it reaches completion, and only then queries `runs/get-output` to capture the notebook's returned record count (e.g., `51`).

<!-- PLACEHOLDER: Screenshot of ADF Pipeline with Web Activity Hierarchy to Retrieve Child Task Output -->
![ADF Web Activity Hierarchy for Child Task Output](./assets/adf/04_PL_Dynamic_Polling_Output.png)
*ADF Web Activity hierarchy resolving parent/child Run IDs, polling task state, and extracting notebook output.*

---

### 4. Why Different Notebooks & Tables Returned Identical Record Counts (`78` & `51`)
- **What happened:** During multi-notebook Gold testing (`NB_hospital_daily_summary`, `NB_lab_test_trends`, `NB_patient_360`), Web Activities returned the exact same record count (`78`) for different notebooks. A similar issue appeared during multi-entity Silver tests (`hospitals` FULL, `doctors` FULL, `patients` MERGE), where ADF reported `51` across all three entities.
- **Root cause:** The transformation notebooks weren't broken; the orchestration layer above them was. When `ForEach` loops ran in parallel or queued multiple runs concurrently, the output-retrieval step wasn't strictly bound to each invocation's own execution ID, causing it to read a shared or earlier run's output.
- **How it was solved:** Made execution tracking explicit in the Gold workflow so every job invocation retains its own `run_id` and feeds that exact reference into its corresponding output retrieval call. (For high-concurrency multi-entity Silver runs, enforcing strict run-to-entity correlation remains a documented focus area before production scale.)

---

### 5. The Deceptive `HTTP 202` in Azure Logic Apps (Gmail `HTTP 400`)
- **What happened:** ADF triggered the Logic App notification workflow and received an **`HTTP 202 Accepted`** response, making the pipeline look completely green. Yet no email arrived.
- **Root cause:** Inspecting the Logic App run history revealed that the downstream Gmail action threw an **`HTTP 400`** error:  
  `Provide at least one email address in 'To', 'CC' or 'Bcc'.`  
  The `recipients_email` field in the Logic App schema was defined as a **String** rather than an **Array**, creating a payload/mapping mismatch between ADF's JSON body and Gmail's `To` field.
- **How it was solved:** Isolated the bug by testing ADF's JSON expression with a minimal static payload first before re-introducing the full dynamic SQL-joined expression, then aligned the `recipients_email` schema and Gmail `To` mapping between ADF and Logic Apps. Key takeaway: an `HTTP 202` only confirms the Logic App *received* the request, never that downstream delivery succeeded.

---

## Pipeline & Job Visual Walkthrough

### Azure Data Factory (7 Pipelines)

<!-- PLACEHOLDER: 7 Screenshots of 7 ADF Pipelines. Update pipeline names/captions to match your exact ADF naming. -->

#### 1. Master Orchestration Pipeline (`PL_Master`)
Coordinates metadata lookup, ingestion, Databricks Bronze/Silver and Gold execution, audit commits, watermark updates, and notification dispatch.

![ADF Pipeline 1 - Master Orchestration](./assets/adf/01_PL_Master-orchestration.png)

#### 2. Metadata-Driven Ingestion Pipeline (`PL_Source_To_Silver_Main`)
Queries the Azure SQL Configuration Table for active entities and watermarks, extracts PostgreSQL/CSV data to ADLS Gen2, and captures failure reasons directly in the Audit Table.

![ADF Pipeline 2 - Metadata Ingestion](./assets/adf/02_PL_Source_To_Silver_Main.png)

#### 3. Key Vault & Databricks Bronze-Silver Trigger (`PL_Source_To_Silver_Inner`)
Retrieves the Databricks PAT from Azure Key Vault and invokes the `Landing Bronze Silver Pipeline` job via the Databricks Jobs REST API.

![ADF Pipeline 3 - Bronze Silver Trigger](./assets/adf/03_PL_Source_To_Silver_Inner.png)

#### 4. Dynamic `SILVER` Task Polling & Output Retrieval (`PL_Dynamic_Records_Count`)
Resolves child task Run IDs, polls task states (`runs/get`) past `BLOCKED`/`RUNNING`, and captures `record_count` via `runs/get-output`.

![ADF Pipeline 4 - Task Polling and Output](./assets/adf/04_PL_Dynamic_Polling_Output.png)

#### 5. Gold Layer Transformation Pipeline (`PL_Silver_To_Gold`)
Orchestrates the three Gold reporting notebooks (`NB_hospital_daily_summary`, `NB_lab_test_trends`, `NB_patient_360`) using one notebooks `Full_Load_Controller` pasing each 3 tables name within parameter for controlling the execution, then task run via databricks job `Full_Load_Job`.

![ADF Pipeline 5 - Gold Layer Pipeline](./assets/adf/05_PL_Silver_To_Gold.png)

#### 6. Dynamic `GOLD` Task Polling & Output Retrieval (`PL_Dynamic_Gold_Records_Count`)
Orchestrates dynamic polling of Databricks Gold-layer job executions, retrieves completed task outputs through the Databricks Jobs API, and captures record counts for downstream validation and monitoring within the CareSync pipeline.

![ADF Pipeline 6 - Audit and Watermark](./assets/adf/06_PL_Dyniamic_Gold_Polling_Output.png)

#### 7. Notification Dispatch Pipeline (`PL_LogicApp_Notification`)
Joins Configuration and Audit tables in Azure SQL to build the execution summary payload and triggers the Logic Apps HTTP endpoint.

![ADF Pipeline 7 - Logic Apps Notification](./assets/adf/07_PL_Send_Email.png)

---

### Azure Databricks (2 Jobs)

<!-- PLACEHOLDER: 2 Screenshots of 2 Databricks Jobs -->

#### 1. `Landing Bronze Silver Pipeline`
Runs sequentially on serverless compute with two tasks:
- **`landing_to_bronze`**: Loads raw ingested files from ADLS Gen2 into Bronze tables.
- **`bronze_to_silver`**: Performs schema cleansing, deduplication, `FULL`/`MERGE` upserts (e.g., on `patient_id`), and returns `records_written`.

![Databricks Job 1 - Landing Bronze Silver Pipeline](./assets/databricks/01-landing-bronze-silver-job.png)

#### 2. `Gold Reporting Pipeline`
Generates curated analytical datasets in Unity Catalog:
- `NB_hospital_daily_summary`
- `NB_lab_test_trends`
- `NB_patient_360`

![Databricks Job 2 - Gold Reporting Pipeline](./assets/databricks/02-gold-analytics-job.png)

---

### Operational Alerting (Azure Logic Apps)

An HTTP-triggered **Azure Logic App** connected to **Gmail** renders a branded HTML report showing project/environment info, overall status, pipeline name, ADF Run ID, start/end timestamps, total duration, entity-level breakdowns, and error details when applicable.

<!-- PLACEHOLDER: 1 Screenshot of Logic Apps Flow -->
![Azure Logic Apps Email Notification Flow](./assets/logic-apps/email-notification-flow.png)


#### Email Notification Output with Branded CareSync Header, Run Summary, and Entity-Level Details.
![Email Notification Output](./assets/logic-apps/Gmail%20-%20[PROD]%20CARESYNC%20_%20Pipeline%20Execution%20-%20SUCCESS.jpg)

---

### End-to-End Execution Proof

Verified end-to-end execution across ingestion, Databricks processing, SQL auditing, and Logic Apps alerting.

<!-- PLACEHOLDER: 1 Success Pipeline Green Tick Screenshot -->
![CareSync Successful Pipeline Execution](./assets/execution/Pipeline_Success_Run.png)

#### ADF Monitor shows all Activity of Gold pipeline completed successfully.
![CareSync Successful Gold Pipeline Execution](./assets/execution/Gold_Pipeline_Success_run.png)

---

## Consumption Layer: The Analytics Dashboard

To demonstrate how curated Gold tables translate into actionable reporting, CareSync includes a frontend dashboard built with **React** and **Tailwind CSS** modeled around the `hospital_daily_summary`, `lab_test_trends`, and `patient_360` schemas.

<!-- PLACEHOLDER: Replace with your live deployed React dashboard URL & repo folder link -->
- **Live Dashboard:** [Explore the CareSync Analytics Dashboard](https://caresync-azure-lakehouse.vercel.app)
- **Dashboard Source Code:** [`./dashboard`](./dashboard)

> **Full Transparency:** The React dashboard currently runs on synthetically generated JSON datasets matching the CareSync Gold-layer schemas rather than querying a live Azure endpoint. It demonstrates the end-user reporting experience without misrepresenting the current level of live frontend-to-cloud wiring.

---

## How to Set Up & Run This Project

Follow these steps to recreate the Azure pipeline or explore the analytics dashboard locally.

### Prerequisites
- An active **Microsoft Azure** subscription with access to:
  - Azure Data Lake Storage Gen2 (Hierarchical Namespace enabled)
  - Azure Data Factory
  - Azure Databricks (with Unity Catalog enabled)
  - Azure SQL Database
  - Azure Key Vault
  - Azure Logic Apps (with a Gmail connector)
- A **PostgreSQL** source database (e.g., Neon Postgres) populated with sample `hospitals`, `doctors`, and `patients` tables.
- **Node.js (v18+)** and **npm** (for running the React dashboard locally).

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/abdur4code/caresync-azure-lakehouse
cd caresync-azure-lakehouse
```

### Step 2: Configure ADLS Gen2 & Unity Catalog
1. Create an **ADLS Gen2** storage account with containers/folders for `landing`, `bronze`, `silver`, and `gold`.
2. Configure a Databricks Access Connector (Managed Identity) with `Storage Blob Data Contributor` permissions on the storage account.
3. In **Databricks Unity Catalog**, register the storage credential and create External Locations pointing to your ADLS Gen2 paths. *(Note: If File Events validation shows a warning, you can safely proceed, as it is optional for batch/incremental access.)*

### Step 3: Initialize Azure SQL Metadata & Audit Tables
1. Connect to your **Azure SQL Database** (via Azure Portal Query Editor, SSMS, or Azure Data Studio).
2. Run the DDL and seed scripts in [`./metadata_table_queries`](./metadata_table_queries/) 
   ```bash
   # Execute in order against your Azure SQL Database:
    create_control_tables.sql # Creates Configuration and Audit tables with seed data.
   ```
3. Update the seed rows in the **Configuration Table** with your actual PostgreSQL table names, CSV file paths, and target Unity Catalog table names.

### Step 4: Store Secrets in Azure Key Vault
1. In **Azure Databricks**, generate a **Personal Access Token (PAT)** under *User Settings -> Developer -> Access Tokens*.
2. Store the PAT as a secret (e.g., `databricks-pat`) inside **Azure Key Vault**.
3. Grant your **Azure Data Factory Managed Identity** `Key Vault Secrets User` (or `Get` secret) permissions on the Key Vault.

### Step 5: Import Databricks Notebooks & Create the 2 Jobs
1. Upload the notebooks from `databricks/` into your Databricks Workspace.
  
---
2. Create **Job 1 (`Landing_Bronze_Silver_Pipeline`)** on serverless compute with two sequential notebook tasks:
   - Task 1: `landing_to_bronze`
        
        Add Parameters in Task 1:
        ```JSON
            {
            "table_name": "hospitals",
            "landing_timestamp": "2026-11-09_04:08:06",
            "source_system": "neon_postgres",
            "load_type": "",
            "merge_keys": "",
            "source_file_format": ""
            }
        ```

   - Task 2: `bronze_to_silver` (depends on `landing_to_bronze`)

        Add Parameters in Task 2:
        ```JSON
            {
            "table_name": "hospitals",
            "landing_timestamp": "2026-11-09_04:08:06",
            "load_type": "",
            "merge_keys": ""
            }
        ```
---
3. Create **Job 2 (`Gold_Full_Load_Job`)** on serverless compute with one notebook tasks:
    - Task 1: `Full_Load_Controller` (which orchestrates the three Gold notebooks)
        
        Add Parameters in Task 1:
        ```JSON
            {
            "notebook_name": ""
            }
        ```

### Step 6: Set Up Azure Logic Apps Alerting
1. Create a Consumption or Standard **Azure Logic App** using the workflow definition in `logic_apps/`.
2. Connect your **Gmail** account in the Send Email action.
3. Verify the HTTP Request trigger JSON schema matches the payload sent by ADF (specifically ensuring `recipients_email` matches your Gmail `To` field mapping).
4. Copy the generated **HTTP POST URL**.

### Step 7: Deploy & Run Azure Data Factory Pipelines
1. Import the ADF templates/JSON definitions from `adf/` into your Data Factory (or connect ADF directly to your GitHub fork).
2. Update the Linked Services (PostgreSQL, ADLS Gen2, Azure SQL Database, Azure Key Vault) and pipeline parameters (Databricks Workspace URL, Job IDs, Key Vault secret name, Logic App POST URL).
3. Click **Publish All**, then trigger `PL_Master_Orchestration` via **Trigger Now** (or Debug).
4. Monitor execution in ADF Monitor, inspect logged metrics in the Azure SQL Audit Table, and verify the status email in your inbox.

### Step 8: Run the React + Tailwind Dashboard Locally
```bash
cd dashboard
npm install
npm run dev
```
Open the local URL printed in your terminal (typically `http://localhost:5173`) to explore the CareSync healthcare reporting interface.

---

## Repository Structure

```text
CareSync/
├── adf/                                    # Exported ADF pipelines, datasets, and linked services
├── databricks/
│   ├── Landing_To_Bronze.py
│   ├── Bronze_To_Silver.py
│   ├── Prepare_Calendar_Table.sql
│   └── gold/
│       ├── Full_Load_Controller.py
│       ├── NB_hospital_daily_summary.py
│       ├── NB_lab_test_trends.py
│       └── NB_patient_360.py
├── metadata_table_queries/
│   └── create_control_tables.sql           # Metadata control table DDL and seed data
├── logic_apps/                             # Logic App workflow JSON & branded HTML email template
|   ├── Logic_Apps_Workflow.json            # Logic App workflow JSON 
|   └── Logic_Apps_Input_Functions.md       # Input functions for generating HTML email templates
├── dashboard/                              # React + Tailwind CSS analytics dashboard
├── assets/
│   ├── caresync-architecture-flow.gif
│   ├── adf/                                # 7 ADF pipeline screenshots
│   ├── databricks/                         # 2 Databricks job screenshots
│   ├── logic-apps/                         # Logic Apps notification flow screenshot
│   └── execution/                          # Pipeline green-tick success screenshot
├── scripts/
|   └── build_local_dashboard_json.py       # Generates synthetic JSON for local dashboard testing
└── README.md
```

---

## Honest Limitations & What's Next

CareSync is a hands-on engineering project designed to practice real cloud platform patterns, not a production-certified clinical system. Being transparent about what is still missing is part of good engineering:

- **Synthetic Data & Compliance:** Uses simulated healthcare datasets and does not implement HIPAA/regulatory compliance controls required for real patient records.
- **Batch Over Streaming:** Built for scheduled batch and incremental watermark loads rather than real-time event streaming.
- **Live Dashboard Integration:** Next milestone is wiring the React frontend directly to live Gold tables instead of schema-matched synthetic JSON.
- **Late-Arriving Data:** Watermarks based on `updated_at` can miss backdated records; future iterations should introduce a look-back window, CDC/change tracking, or composite watermarks.
- **Concurrency & Defensive Parsing:** Strengthening run-to-entity correlation under heavy parallel multi-entity loads and adding defensive checks for unexpected or partial API payloads.
- **Security Hardening:** Replacing the Key Vault-managed Databricks PAT with Managed Identity / Service Principal OAuth and automated secret rotation.
- **Enterprise Scale & Resilience:** Adding automated data quality assertions, dead-letter handling, retry policies, data lineage, and load testing at large scale.