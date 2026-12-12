import { useState, useEffect, useRef, useCallback } from "react";
import {
  AzureAzureSql,
  AzureDataFactories,
  AzureKeyVaults,
  AzureLogicApps,
  Postgresql,
} from "@thesvg/react";
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Check,
  HardDrive,
  BookOpen,
  RefreshCw,
  Lock,
  LayoutDashboard,
  FlaskConical,
  Building2,
  Users,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Sparkles,
  Layers,
  Briefcase,
  Code2,
  ChevronDown,
  ChevronUp,
  Info,
  Activity,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Inline SVG logos (Simple Icons CC0) for tools outside @thesvg/react */
/* ------------------------------------------------------------------ */
const LOGOS = {
  databricks: {
    hex: "#FF3621",
    path: "M.95 14.184L12 20.403l9.919-5.55v2.21L12 22.662l-10.484-5.96-.565.308v.77L12 24l11.05-6.218v-4.317l-.515-.309L12 19.118l-9.867-5.653v-2.21L12 16.805l11.05-6.218V6.32l-.515-.308L12 11.974 2.647 6.681 12 1.388l7.76 4.368.668-.411v-.566L12 0 .95 6.27v.72L12 13.207l9.919-5.55v2.26L12 15.52 1.516 9.56l-.565.308Z",
  },
  apachespark: {
    hex: "#E25A1C",
    path: "M10.812 0c-.425.013-.845.215-1.196.605a3.593 3.593 0 00-.493.722c-.355.667-.425 1.415-.556 2.143a551.9 551.9 0 00-.726 4.087c-.027.16-.096.227-.244.273C5.83 8.386 4.06 8.94 2.3 9.514c-.387.125-.773.289-1.114.506-1.042.665-1.196 1.753-.415 2.71.346.422.79.715 1.284.936 1.1.49 2.202.976 3.3 1.47.019.01.036.013.053.019h-.004l1.306.535c0 .023.002.045 0 .073-.2 2.03-.39 4.063-.58 6.095-.04.419-.012.831.134 1.23.317.87 1.065 1.148 1.881.701.372-.204.666-.497.937-.818 1.372-1.623 2.746-3.244 4.113-4.872.111-.133.205-.15.363-.098.349.117.697.231 1.045.347h.001c.02.012.045.02.073.03l.142.042c1.248.416 2.68.775 3.929 1.19.4.132.622.164 1.045.098.311-.048.592-.062.828-.236.602-.33.995-.957.988-1.682-.005-.427-.154-.813-.35-1.186-.82-1.556-1.637-3.113-2.461-4.666-.078-.148-.076-.243.037-.375 1.381-1.615 2.756-3.236 4.133-4.855.272-.32.513-.658.653-1.058.308-.878-.09-1.57-1-1.741a2.783 2.783 0 00-1.235.069c-1.974.521-3.947 1.041-5.918 1.57-.175.047-.26.015-.355-.144a353.08 353.08 0 00-2.421-4.018 4.61 4.61 0 00-.652-.849c-.371-.37-.802-.549-1.227-.536zm.172 3.703a.592.592 0 01.189.211c.87 1.446 1.742 2.89 2.609 4.338.07.118.135.16.277.121 1.525-.41 3.052-.813 4.579-1.217.367-.098.735-.193 1.103-.289a.399.399 0 01-.1.2c-1.259 1.48-2.516 2.962-3.779 4.438-.11.13-.12.22-.04.37.937 1.803 1.768 3.309 2.498 4.76l-3.696-1.019c-.538-.18-1.077-.358-1.615-.539-.163-.055-.25-.03-.36.1-1.248 1.488-2.504 2.97-3.759 4.454a.398.398 0 01-.18.132c.035-.378.068-.757.104-1.136.149-1.572.297-3.144.451-4.716-.03-.318.117-.405-.322-.545-1.493-.593-3.346-1.321-4.816-1.905a.595.595 0 01.24-.134c1.797-.57 3.595-1.14 5.394-1.705.127-.04.199-.092.211-.233.013-.148.05-.294.076-.441.241-1.363.483-2.726.726-4.088.068-.386.14-.771.21-1.157z",
  },
  github: {
    hex: "#181717",
    path: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  },
  vercel: {
    hex: "#0F172A",
    path: "m12 1.608 12 20.784H0Z",
  },
  react: {
    hex: "#0284C7",
    path: "M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278zm-.005 1.09v.006c.225 0 .406.044.558.127.666.382.955 1.835.73 3.704-.054.46-.142.945-.25 1.44-.96-.236-2.006-.417-3.107-.534-.66-.905-1.345-1.727-2.035-2.447 1.592-1.48 3.087-2.292 4.105-2.295zm-9.77.02c1.012 0 2.514.808 4.11 2.28-.686.72-1.37 1.537-2.02 2.442-1.107.117-2.154.298-3.113.538-.112-.49-.195-.964-.254-1.42-.23-1.868.054-3.32.714-3.707.19-.09.4-.127.563-.132zm4.882 3.05c.455.468.91.992 1.36 1.564-.44-.02-.89-.034-1.345-.034-.46 0-.915.01-1.36.034.44-.572.895-1.096 1.345-1.565zM12 8.1c.74 0 1.477.034 2.202.093.406.582.802 1.203 1.183 1.86.372.64.71 1.29 1.018 1.946-.308.655-.646 1.31-1.013 1.95-.38.66-.773 1.288-1.18 1.87-.728.063-1.466.098-2.21.098-.74 0-1.477-.035-2.202-.093-.406-.582-.802-1.204-1.183-1.86-.372-.64-.71-1.29-1.018-1.946.303-.657.646-1.313 1.013-1.954.38-.66.773-1.286 1.18-1.868.728-.064 1.466-.098 2.21-.098zm-3.635.254c-.24.377-.48.763-.704 1.16-.225.39-.435.782-.635 1.174-.265-.656-.49-1.31-.676-1.947.64-.15 1.315-.283 2.015-.386zm7.26 0c.695.103 1.365.23 2.006.387-.18.632-.405 1.282-.66 1.933-.2-.39-.41-.783-.64-1.174-.225-.392-.465-.774-.705-1.146zm3.063.675c.484.15.944.317 1.375.498 1.732.74 2.852 1.708 2.852 2.476-.005.768-1.125 1.74-2.857 2.475-.42.18-.88.342-1.355.493-.28-.958-.646-1.956-1.1-2.98.45-1.017.81-2.01 1.085-2.964zm-13.395.004c.278.96.645 1.957 1.1 2.98-.45 1.017-.812 2.01-1.086 2.964-.484-.15-.944-.318-1.37-.5-1.732-.737-2.852-1.706-2.852-2.474 0-.768 1.12-1.742 2.852-2.476.42-.18.88-.342 1.356-.494zm11.678 4.28c.265.657.49 1.312.676 1.948-.64.157-1.316.29-2.016.39.24-.375.48-.762.705-1.158.225-.39.435-.788.636-1.18zm-9.945.02c.2.392.41.783.64 1.175.23.39.465.772.705 1.143-.695-.102-1.365-.23-2.006-.386.18-.63.406-1.282.66-1.933zM17.92 16.32c.112.493.2.968.254 1.423.23 1.868-.054 3.32-.714 3.708-.147.09-.338.128-.563.128-1.012 0-2.514-.807-4.11-2.28.686-.72 1.37-1.536 2.02-2.44 1.107-.118 2.154-.3 3.113-.54zm-11.83.01c.96.234 2.006.415 3.107.532.66.905 1.345 1.727 2.035 2.446-1.595 1.483-3.092 2.295-4.11 2.295-.22-.005-.406-.05-.553-.132-.666-.38-.955-1.834-.73-3.703.054-.46.142-.944.25-1.438zm4.56.64c.44.02.89.034 1.345.034.46 0 .915-.01 1.36-.034-.44.572-.895 1.095-1.345 1.565-.455-.47-.91-.993-1.36-1.565z",
  },
  tailwindcss: {
    hex: "#06B6D4",
    path: "M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z",
  },
  python: {
    hex: "#3776AB",
    path: "M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095m9.656 4.364v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088",
  },
};

/* ------------------------------------------------------------------ */
/* Logical canvas geometry & theme tokens                              */
/* ------------------------------------------------------------------ */
const CANVAS_W = 1588;
const CANVAS_H = 748;
const STEP_MS = 5000;

const ZONE_STYLES = {
  orchestration: {
    hex: "#4F46E5",
    pill: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80",
    zoneBg: "bg-indigo-50/40 border-indigo-200/80",
    activeRing: "ring-2 ring-indigo-500 border-indigo-400 shadow-lg shadow-indigo-500/10",
    port: "border-indigo-500 bg-indigo-500",
  },
  sources: {
    hex: "#2563EB",
    pill: "bg-blue-50 text-blue-700 ring-1 ring-blue-200/80",
    zoneBg: "bg-blue-50/35 border-blue-200/80",
    activeRing: "ring-2 ring-blue-500 border-blue-400 shadow-lg shadow-blue-500/10",
    port: "border-blue-500 bg-blue-500",
  },
  bronze: {
    hex: "#EA580C",
    pill: "bg-orange-50 text-orange-700 ring-1 ring-orange-200/80",
    zoneBg: "bg-orange-50/40 border-orange-200/80",
    activeRing: "ring-2 ring-orange-500 border-orange-400 shadow-lg shadow-orange-500/10",
    port: "border-orange-500 bg-orange-500",
  },
  silver: {
    hex: "#475569",
    pill: "bg-slate-100 text-slate-700 ring-1 ring-slate-300/80",
    zoneBg: "bg-slate-100/55 border-slate-300/80",
    activeRing: "ring-2 ring-slate-600 border-slate-500 shadow-lg shadow-slate-500/10",
    port: "border-slate-600 bg-slate-600",
  },
  gold: {
    hex: "#CA8A04",
    pill: "bg-amber-50 text-amber-800 ring-1 ring-amber-300/80",
    zoneBg: "bg-amber-50/45 border-amber-200/90",
    activeRing: "ring-2 ring-amber-500 border-amber-400 shadow-lg shadow-amber-500/10",
    port: "border-amber-500 bg-amber-500",
  },
  consumption: {
    hex: "#059669",
    pill: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80",
    zoneBg: "bg-emerald-50/40 border-emerald-200/80",
    activeRing: "ring-2 ring-emerald-500 border-emerald-400 shadow-lg shadow-emerald-500/10",
    port: "border-emerald-500 bg-emerald-500",
  },
  governance: {
    hex: "#334155",
    pill: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
    zoneBg: "bg-slate-50/90 border-slate-200/90",
    activeRing: "ring-2 ring-slate-600 border-slate-400 shadow-md",
    port: "border-slate-500 bg-slate-500",
  },
  all: {
    hex: "#0F172A",
    pill: "bg-slate-900 text-white ring-1 ring-slate-800",
    zoneBg: "bg-slate-50 border-slate-300",
    activeRing: "ring-2 ring-slate-900",
    port: "border-emerald-500 bg-emerald-500",
  },
};

/* ------------------------------------------------------------------ */
/* 7-Step Walkthrough (Steps 1-6 + Step 7 "Final" Full-Pipeline View)  */
/* ------------------------------------------------------------------ */
const WORKFLOW_STEPS = [
  {
    step: 1,
    zone: "orchestration",
    short: "Plan",
    title: "Metadata Lookup & Audit Control",
    plain:
      "Before moving any healthcare data, the orchestrator checks which tables are active and where the last run left off, while logging execution status.",
    detail:
      "Azure Data Factory executes a Lookup activity against Azure SQL Database to read table configs and watermark values, loops via ForEach, and authenticates Databricks using a PAT stored in Azure Key Vault.",
    impact: "Metadata-driven control avoids hardcoded pipelines and tracks every run's success or failure.",
  },
  {
    step: 2,
    zone: "sources",
    short: "Extract",
    title: "Multi-Source Clinical Extraction",
    plain:
      "Patient, doctor, and hospital records are pulled from transactional databases and daily CSV drops alongside reference lookups.",
    detail:
      "ADF extracts incremental clinical rows from PostgreSQL alongside CSV drops staged in ADLS Gen2 and static ICD-10 / hospital reference datasets.",
    impact: "Unifies relational EHR tables and flat CSV files into a single standardized ingestion path.",
  },
  {
    step: 3,
    zone: "bronze",
    short: "Land",
    title: "Bronze Layer Raw Ingestion",
    plain:
      "Incoming source records land untouched in the Bronze layer so raw clinical data is always preserved and traceable.",
    detail:
      "ADF Copy and Databricks notebooks land raw source records into Bronze Delta tables inside Unity Catalog, preserving full fidelity for downstream processing.",
    impact: "Creates a reliable raw baseline that can be reprocessed anytime business rules evolve.",
  },
  {
    step: 4,
    zone: "silver",
    short: "Clean",
    title: "Silver Cleansing & Watermark Upsert",
    plain:
      "Raw healthcare records are cleaned, deduplicated, and incrementally merged so only new or updated patient and hospital records are processed.",
    detail:
      "Databricks PySpark notebooks enforce schemas, remove duplicate rows, and run watermark-driven incremental loading with insert/update (MERGE) logic into Silver Delta tables.",
    impact: "Faster incremental runs with clean, duplicate-free clinical records ready for analytics.",
  },
  {
    step: 5,
    zone: "gold",
    short: "Curate",
    title: "Gold Analytical Datasets & KPIs",
    plain:
      "Clean Silver data is modeled into three business-ready Gold datasets structured specifically for healthcare executive reporting.",
    detail:
      "Databricks SQL notebooks aggregate Silver tables into Gold analytical marts (lab_test_trends, hospital_daily_summary, patient_360) governed under Unity Catalog.",
    impact: "Consistent, pre-aggregated healthcare KPIs aligned across every dashboard view.",
  },
  {
    step: 6,
    zone: "consumption",
    short: "Deliver",
    title: "Analytics Dashboard & Automated Alerts",
    plain:
      "Gold-layer schemas power the interactive CareSync dashboard for stakeholders, while automated alerts report pipeline status.",
    detail:
      "The React & Tailwind CSS dashboard on Vercel renders four healthcare analytics views modeled on Gold schemas (currently powered by synthetically generated JSON for demo), alongside Azure Logic Apps status alerts.",
    impact: "Stakeholders get clear visibility into lab trends, hospital operations, and patient risk.",
  },
  {
    step: 7,
    zone: "all",
    short: "Final",
    title: "Full End-to-End Pipeline Active",
    plain:
      "Every stage works together in one continuous flow — from PostgreSQL and CSV sources through Bronze, Silver, and Gold to executive healthcare insights.",
    detail:
      "Full Azure-native orchestration: ADF & Azure SQL coordinate watermarked incremental loads through Databricks Unity Catalog Medallion layers, secured by Azure Key Vault, tracked in GitHub, and surfaced via React/Tailwind and Logic Apps.",
    impact: "Scalable, auditable, end-to-end healthcare analytics ready for stakeholder decisions.",
  },
];

/* ------------------------------------------------------------------ */
/* Nodes positioned on the 1588 × 748 logical canvas                   */
/* ------------------------------------------------------------------ */
const NODES = [
  // Step 1: Control Plane
  {
    id: "adf",
    zone: "orchestration",
    step: 1,
    x: 360,
    y: 52,
    w: 268,
    h: 64,
    BrandComponent: AzureDataFactories,
    title: "Azure Data Factory",
    subtitle: "Lookup, ForEach & orchestration",
    plain: "Coordinates ingestion and Databricks notebooks across every configured table.",
    detail: "Runs Lookup activity for watermarks, iterates tables via ForEach, triggers Copy & Databricks notebooks, and writes audit logs.",
    ports: ["right", "bottom"],
  },
  {
    id: "control-db",
    zone: "orchestration",
    step: 1,
    x: 652,
    y: 52,
    w: 268,
    h: 64,
    BrandComponent: AzureAzureSql,
    title: "Azure SQL Database",
    subtitle: "Configs, watermarks & audit logs",
    plain: "Stores pipeline settings, last-loaded timestamps, and run success/failure records.",
    detail: "Control & monitoring database storing ingestion metadata, watermark cursors, and pipeline execution audit history.",
    ports: ["left"],
  },

  // Step 2: Data Sources
  {
    id: "src-pg",
    zone: "sources",
    step: 2,
    x: 42,
    y: 224,
    w: 230,
    h: 86,
    BrandComponent: Postgresql,
    title: "PostgreSQL",
    subtitle: "Patient, doctor & hospital DB",
    badge: "Incremental",
    plain: "Primary clinical database storing patient, doctor, and hospital operational records.",
    detail: "Transactional PostgreSQL source queried incrementally by ADF using watermark timestamps from Azure SQL.",
    ports: ["right"],
  },
  {
    id: "src-csv",
    zone: "sources",
    step: 2,
    x: 42,
    y: 334,
    w: 230,
    h: 86,
    azureTile: true,
    icon: HardDrive,
    title: "ADLS Gen2 / CSV Files",
    subtitle: "Healthcare CSV batch drops",
    badge: "CSV Source",
    plain: "Batch CSV extracts containing supplemental patient, doctor, and hospital data.",
    detail: "Cloud landing zone storing raw healthcare CSV files ingested via metadata-driven ADF pipelines.",
    ports: ["right"],
  },
  {
    id: "src-ref",
    zone: "sources",
    step: 2,
    x: 42,
    y: 444,
    w: 230,
    h: 86,
    icon: BookOpen,
    title: "Reference Lookups",
    subtitle: "ICD-10 & hospital master",
    badge: "Reference",
    plain: "Standardized diagnosis codes and static healthcare directory tables.",
    detail: "Reference lookup datasets enriching clinical encounters and lab categorizations.",
    ports: ["right"],
  },

  // Step 3: Bronze Layer
  {
    id: "bronze-adf",
    zone: "bronze",
    step: 3,
    x: 370,
    y: 256,
    w: 186,
    h: 102,
    BrandComponent: AzureDataFactories,
    title: "ADF Ingestion",
    subtitle: "Metadata-driven raw copy",
    badge: "ForEach Copy",
    plain: "Moves new source records reliably into the Bronze landing zone.",
    detail: "ADF ForEach pipeline dynamically copies configured PostgreSQL tables and CSV sources into raw storage.",
    ports: ["left", "right"],
  },
  {
    id: "bronze-raw",
    zone: "bronze",
    step: 3,
    x: 370,
    y: 394,
    w: 186,
    h: 102,
    logo: "databricks",
    title: "Bronze Delta Tables",
    subtitle: "Raw ingested source data",
    badge: "Unity Catalog",
    plain: "Stores incoming healthcare data as-is before any transformations.",
    detail: "Databricks Bronze Delta tables registered in Unity Catalog holding untouched source snapshots.",
    ports: ["left", "right"],
  },

  // Step 4: Silver Layer (Cleaned & Deduped + Incremental Watermark Upsert)
  {
    id: "silver-pyspark",
    zone: "silver",
    step: 4,
    x: 616,
    y: 256,
    w: 186,
    h: 102,
    logo: "apachespark",
    title: "PySpark Cleansing",
    subtitle: "Clean & deduplicate rows",
    badge: "Validated",
    plain: "Standardizes formats and removes duplicate patient, doctor, and hospital records.",
    detail: "Databricks PySpark notebooks enforce schemas, normalize clinical fields, and deduplicate source batches.",
    ports: ["left", "right", "bottom"],
  },
  {
    id: "silver-watermark",
    zone: "silver",
    step: 4,
    x: 616,
    y: 394,
    w: 186,
    h: 102,
    icon: RefreshCw,
    variant: "watermark",
    title: "Watermark Upsert",
    subtitle: "Incremental insert / update",
    badge: "Watermark Load",
    plain: "Processes only new or changed records since the previous run — no full reloads.",
    detail: "Incremental loading with a watermark strategy performing Delta MERGE insert/update processing into Silver tables.",
    ports: ["left", "right", "top"],
  },

  // Step 5: Gold Layer
  {
    id: "gold-sql",
    zone: "gold",
    step: 5,
    x: 862,
    y: 234,
    w: 170,
    h: 94,
    logo: "databricks",
    title: "Databricks SQL",
    subtitle: "KPI & trend aggregations",
    badge: "Analytics",
    plain: "Aggregates cleaned records into healthcare metrics and period-over-period trends.",
    detail: "Databricks notebooks compute analytical aggregations, operational metrics, and SQL window deltas.",
    ports: ["left", "bottom"],
  },
  {
    id: "gold-marts",
    zone: "gold",
    step: 5,
    x: 862,
    y: 352,
    w: 170,
    h: 196,
    logo: "databricks",
    title: "Gold KPI Marts",
    subtitle: "Consumption-ready tables",
    badge: "Unity Catalog",
    marts: ["lab_test_trends", "hospital_daily_summary", "patient_360"],
    plain: "Three curated analytical datasets built directly for executive dashboards.",
    detail: "Curated Gold-layer Delta tables in Unity Catalog serving the schema contract for healthcare analytics.",
    ports: ["left", "top", "right"],
  },

  // Step 6: Delivery / Consumption (Genie & AI/BI removed)
  {
    id: "cons-vercel",
    zone: "consumption",
    step: 6,
    x: 1120,
    y: 244,
    w: 176,
    h: 112,
    logo: "vercel",
    secondaryLogos: ["react", "tailwindcss"],
    title: "React Dashboard",
    subtitle: "Gold-schema JSON demo",
    badge: "Vercel · React",
    plain: "Modern web dashboard built around the Gold datasets for healthcare stakeholders.",
    detail: "React & Tailwind CSS app deployed on Vercel. Current demo reads synthetically generated JSON matching Gold schemas (not live-wired to Azure).",
    ports: ["left", "right"],
  },
  {
    id: "cons-alerts",
    zone: "consumption",
    step: 6,
    x: 1120,
    y: 400,
    w: 176,
    h: 112,
    BrandComponent: AzureLogicApps,
    title: "Logic Apps Alerts",
    subtitle: "Run status notifications",
    badge: "Monitoring",
    plain: "Sends automated notifications when pipeline runs complete or need attention.",
    detail: "Azure Logic Apps workflow triggered by ADF to dispatch email alerts on pipeline completion or failure.",
    ports: ["left"],
  },

  // Business Outcomes (KPI Dashboard Pages)
  {
    id: "kpi-exec",
    zone: "consumption",
    step: 6,
    x: 1362,
    y: 218,
    w: 186,
    h: 74,
    icon: LayoutDashboard,
    variant: "kpi",
    title: "Executive Overview",
    subtitle: "All 3 Gold marts",
    plain: "Network-wide KPIs, quarterly trends, and automated executive highlights.",
    detail: "Combines hospital volume, lab surveillance rates, and high-risk cohorts in one executive summary.",
    ports: ["left"],
  },
  {
    id: "kpi-lab",
    zone: "consumption",
    step: 6,
    x: 1362,
    y: 304,
    w: 186,
    h: 74,
    icon: FlaskConical,
    variant: "kpi",
    title: "Lab Surveillance",
    subtitle: "lab_test_trends",
    plain: "Tracks abnormal and critical test spikes with month-over-month deltas.",
    detail: "Built around the gold.lab_test_trends analytical dataset schema.",
    ports: ["left"],
  },
  {
    id: "kpi-ops",
    zone: "consumption",
    step: 6,
    x: 1362,
    y: 390,
    w: 186,
    h: 74,
    icon: Building2,
    variant: "kpi",
    title: "Hospital Operations",
    subtitle: "hospital_daily_summary",
    plain: "Monitors daily throughput, doctor workload, and weekend volume gaps.",
    detail: "Built around the gold.hospital_daily_summary analytical dataset schema.",
    ports: ["left"],
  },
  {
    id: "kpi-risk",
    zone: "consumption",
    step: 6,
    x: 1362,
    y: 476,
    w: 186,
    h: 74,
    icon: Users,
    variant: "kpi",
    title: "Patient Risk",
    subtitle: "patient_360",
    plain: "Identifies high-risk cohorts, payer exposure, and follow-up watchlists.",
    detail: "Built around the gold.patient_360 analytical dataset schema.",
    ports: ["left"],
  },

  // Cross-Cutting Governance & Source Control (CI/CD removed)
  {
    id: "gov-unity",
    zone: "governance",
    step: null,
    x: 48,
    y: 650,
    w: 468,
    h: 58,
    logo: "databricks",
    title: "Unity Catalog",
    subtitle: "Medallion table catalog, access governance & lineage",
    plain: "Organizes Bronze, Silver, and Gold tables with centralized governance.",
    detail: "Databricks Unity Catalog manages table permissions, schemas, and lineage across the Medallion lakehouse.",
    ports: [],
  },
  {
    id: "gov-kv",
    zone: "governance",
    step: null,
    x: 560,
    y: 650,
    w: 468,
    h: 58,
    BrandComponent: AzureKeyVaults,
    title: "Azure Key Vault",
    subtitle: "Secures Databricks PAT & credentials used by ADF",
    plain: "Keeps access tokens and connection secrets safely out of code.",
    detail: "Stores the Databricks Personal Access Token (PAT) retrieved securely at runtime by Azure Data Factory.",
    ports: [],
  },
  {
    id: "gov-github",
    zone: "governance",
    step: null,
    x: 1072,
    y: 650,
    w: 468,
    h: 58,
    logo: "github",
    secondaryLogos: ["python"],
    title: "GitHub Repository",
    subtitle: "Version control for notebooks, SQL scripts & React UI",
    plain: "Central repository tracking all pipeline code and dashboard commits.",
    detail: "Hosts committed Databricks PySpark/SQL notebooks, Azure pipeline definitions, and the React/Tailwind dashboard source.",
    ports: [],
  },
];

/* ------------------------------------------------------------------ */
/* SVG Connector definitions (pixel-aligned coordinates)               */
/* ------------------------------------------------------------------ */
const smoothH = (x1, y1, x2, y2) => {
  const mx = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
};

const EDGES = [
  // Control plane: Azure SQL <-> ADF
  {
    id: "e-ctrl-lookup",
    d: `M 652 84 L 628 84`,
    dashed: true,
    activeSteps: [1],
    color: ZONE_STYLES.orchestration.hex,
  },
  // ADF -> Sources (Lookup & ForEach trigger)
  {
    id: "e-adf-src",
    d: `M 494 116 L 494 134 Q 494 142 486 142 L 165 142 Q 157 142 157 150 L 157 176`,
    dashed: true,
    activeSteps: [1, 2],
    color: ZONE_STYLES.orchestration.hex,
    label: { x: 312, y: 142, text: "Lookup & ForEach" },
  },
  // ADF -> Databricks Medallion Lakehouse (Notebook orchestration)
  {
    id: "e-adf-medallion",
    d: `M 494 116 L 494 134 Q 494 142 502 142 L 692 142 Q 700 142 700 150 L 700 162`,
    dashed: true,
    activeSteps: [1, 3, 4, 5],
    color: ZONE_STYLES.orchestration.hex,
    label: { x: 604, y: 142, text: "Notebook jobs" },
  },

  // Sources -> Bronze
  {
    id: "e-pg-bronze",
    d: smoothH(272, 267, 370, 307),
    activeSteps: [2, 3],
    color: ZONE_STYLES.bronze.hex,
  },
  {
    id: "e-csv-bronze",
    d: smoothH(272, 377, 370, 445),
    activeSteps: [2, 3],
    color: ZONE_STYLES.bronze.hex,
  },
  {
    id: "e-ref-bronze",
    d: smoothH(272, 487, 370, 445),
    activeSteps: [2, 3],
    color: ZONE_STYLES.bronze.hex,
  },

  // Bronze -> Silver (Clean & Deduplicate + Watermark Upsert)
  {
    id: "e-b1-s1",
    d: smoothH(556, 307, 616, 307),
    activeSteps: [3, 4],
    color: ZONE_STYLES.silver.hex,
  },
  {
    id: "e-b2-s2",
    d: smoothH(556, 445, 616, 445),
    activeSteps: [3, 4],
    color: ZONE_STYLES.silver.hex,
  },
  // Silver internal flow: PySpark Cleansing -> Watermark Upsert
  {
    id: "e-s1-s2",
    d: `M 709 358 L 709 394`,
    activeSteps: [4],
    color: ZONE_STYLES.silver.hex,
    label: { x: 760, y: 376, text: "Upsert merge" },
  },

  // Silver -> Gold
  {
    id: "e-s1-g1",
    d: smoothH(802, 307, 862, 281),
    activeSteps: [4, 5],
    color: ZONE_STYLES.gold.hex,
  },
  {
    id: "e-s2-g2",
    d: smoothH(802, 445, 862, 450),
    activeSteps: [4, 5],
    color: ZONE_STYLES.gold.hex,
  },
  {
    id: "e-g1-g2",
    d: `M 947 328 L 947 352`,
    activeSteps: [5],
    color: ZONE_STYLES.gold.hex,
  },

  // Gold -> Delivery (React Dashboard + Logic Apps Alerts)
  {
    id: "e-g-vercel",
    d: smoothH(1032, 420, 1120, 300),
    activeSteps: [5, 6],
    color: ZONE_STYLES.consumption.hex,
  },
  {
    id: "e-g-alerts",
    d: smoothH(1032, 420, 1120, 456),
    dashed: true,
    activeSteps: [6],
    color: ZONE_STYLES.consumption.hex,
  },

  // Delivery -> Business KPIs
  {
    id: "e-c-kpi1",
    d: smoothH(1296, 300, 1362, 255),
    activeSteps: [6],
    color: ZONE_STYLES.consumption.hex,
  },
  {
    id: "e-c-kpi2",
    d: smoothH(1296, 300, 1362, 341),
    activeSteps: [6],
    color: ZONE_STYLES.consumption.hex,
  },
  {
    id: "e-c-kpi3",
    d: smoothH(1296, 300, 1362, 427),
    activeSteps: [6],
    color: ZONE_STYLES.consumption.hex,
  },
  {
    id: "e-c-kpi4",
    d: smoothH(1296, 300, 1362, 513),
    activeSteps: [6],
    color: ZONE_STYLES.consumption.hex,
  },

  // Cross-cutting upward links (animate on Step 7 "Final")
  {
    id: "e-gov-1",
    d: `M 463 616 L 463 584`,
    dashed: true,
    activeSteps: [],
    color: "#64748B",
  },
  {
    id: "e-gov-2",
    d: `M 709 616 L 709 584`,
    dashed: true,
    activeSteps: [],
    color: "#64748B",
  },
  {
    id: "e-gov-3",
    d: `M 947 616 L 947 584`,
    dashed: true,
    activeSteps: [],
    color: "#64748B",
  },
  {
    id: "e-gov-4",
    d: `M 1208 616 L 1208 568`,
    dashed: true,
    activeSteps: [],
    color: "#64748B",
  },
];

/* ------------------------------------------------------------------ */
/* Helper UI Components                                                */
/* ------------------------------------------------------------------ */
function BrandLogo({ name, className = "h-full w-full" }) {
  const item = LOGOS[name];
  if (!item) return null;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d={item.path} fill={item.hex} />
    </svg>
  );
}

function NodeIcon({ node, compact = false }) {
  const Icon = node.icon;
  const BrandComp = node.BrandComponent;
  const sizeClass = compact ? "h-8 w-8 rounded-lg" : "h-9 w-9 rounded-xl";

  if (BrandComp) {
    return (
      <span
        className={`flex ${sizeClass} shrink-0 items-center justify-center bg-white p-1.5 ring-1 ring-slate-200/90 shadow-2xs`}
      >
        <BrandComp className="h-full w-full" aria-hidden="true" />
      </span>
    );
  }
  if (node.logo) {
    return (
      <span
        className={`flex ${sizeClass} shrink-0 items-center justify-center bg-white p-1.5 ring-1 ring-slate-200/90 shadow-2xs`}
      >
        <BrandLogo name={node.logo} />
      </span>
    );
  }
  if (node.azureTile && Icon) {
    return (
      <span
        className={`flex ${sizeClass} shrink-0 items-center justify-center text-white shadow-2xs`}
        style={{ background: "#0078D4" }}
      >
        <Icon className={compact ? "h-4 w-4" : "h-4.5 w-4.5"} />
      </span>
    );
  }
  if (node.variant === "watermark" && Icon) {
    return (
      <span
        className={`flex ${sizeClass} shrink-0 items-center justify-center bg-sky-50 text-sky-600 ring-1 ring-sky-200/90`}
      >
        <Icon className="h-4.5 w-4.5" />
      </span>
    );
  }
  if (node.variant === "kpi" && Icon) {
    return (
      <span
        className={`flex ${sizeClass} shrink-0 items-center justify-center bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80`}
      >
        <Icon className="h-4 w-4" />
      </span>
    );
  }
  return (
    <span
      className={`flex ${sizeClass} shrink-0 items-center justify-center bg-slate-100 text-slate-600 ring-1 ring-slate-200/80`}
    >
      {Icon && <Icon className={compact ? "h-4 w-4" : "h-4.5 w-4.5"} />}
    </span>
  );
}

function PortDot({ side, active, zone }) {
  const pos = {
    left: "-left-[5px] top-1/2 -translate-y-1/2",
    right: "-right-[5px] top-1/2 -translate-y-1/2",
    top: "-top-[5px] left-1/2 -translate-x-1/2",
    bottom: "-bottom-[5px] left-1/2 -translate-x-1/2",
  }[side];

  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute ${pos} h-2.5 w-2.5 rounded-full border-2 transition-colors ${
        active
          ? `${ZONE_STYLES[zone].port} ring-2 ring-white`
          : "border-slate-300 bg-white"
      }`}
    />
  );
}

function CanvasNode({ node, isZoneActive, isSelected, onSelect }) {
  const z = ZONE_STYLES[node.zone];
  const compact = node.h <= 64;

  return (
    <button
      type="button"
      data-node="true"
      onClick={(e) => {
        e.stopPropagation();
        onSelect(node);
      }}
      style={{
        left: node.x,
        top: node.y,
        width: node.w,
        height: node.h,
      }}
      className={`group absolute flex flex-col justify-center rounded-xl border bg-white px-3 py-2.5 text-left transition-all duration-200 focus:outline-none ${
        isSelected
          ? `${z.activeRing} z-20 scale-[1.015]`
          : isZoneActive
          ? `${z.activeRing} z-10`
          : "border-slate-200/90 shadow-xs hover:border-slate-300 hover:shadow-md"
      }`}
    >
      {/* Connection ports */}
      {node.ports.map((side) => (
        <PortDot
          key={side}
          side={side}
          active={isZoneActive || isSelected}
          zone={node.zone}
        />
      ))}

      <div className="flex w-full items-center gap-2.5">
        <NodeIcon node={node} compact={compact} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1.5">
            <p className="truncate text-[13px] font-semibold leading-tight text-slate-900">
              {node.title}
            </p>
            {node.secondaryLogos && (
              <span className="flex shrink-0 items-center gap-1">
                {node.secondaryLogos.map((l) => (
                  <span
                    key={l}
                    className="flex h-4 w-4 items-center justify-center rounded bg-slate-50 p-0.5 ring-1 ring-slate-200/80"
                  >
                    <BrandLogo name={l} />
                  </span>
                ))}
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-[11px] leading-snug text-slate-500">
            {node.subtitle}
          </p>
        </div>
      </div>

      {/* Badge row for medium cards */}
      {node.badge && !node.marts && node.h >= 84 && (
        <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-1.5">
          <span className="inline-flex items-center rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
            {node.badge}
          </span>
          <span className="text-[10px] font-medium text-slate-400 opacity-0 transition-opacity group-hover:opacity-100">
            Inspect →
          </span>
        </div>
      )}

      {/* Gold Marts pill list */}
      {node.marts && (
        <div className="mt-2.5 space-y-1.5 border-t border-amber-100 pt-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-700">
            Curated Tables
          </p>
          <ul className="space-y-1">
            {node.marts.map((mart) => (
              <li
                key={mart}
                className="truncate rounded-md bg-amber-50/70 px-2 py-1 font-mono text-[10px] font-medium text-slate-700 ring-1 ring-amber-200/70"
              >
                {mart}
              </li>
            ))}
          </ul>
        </div>
      )}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Main Architecture Canvas Page                                       */
/* ------------------------------------------------------------------ */
export default function Architecture() {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [viewMode, setViewMode] = useState("executive"); // 'executive' | 'technical'
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [playing, setPlaying] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return true;
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  // Pan & Zoom state
  const viewportRef = useRef(null);
  const [transform, setTransform] = useState({ x: 24, y: 20, scale: 0.85 });
  const [isDragging, setIsDragging] = useState(false);
  const dragOrigin = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  // Fit entire logical canvas inside viewport
  const fitToView = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    if (!width || !height) return;
    const padX = 36;
    const padY = 36;
    const scaleX = (width - padX) / CANVAS_W;
    const scaleY = (height - padY) / CANVAS_H;
    const scale = Math.max(0.35, Math.min(1.08, Math.min(scaleX, scaleY)));
    const x = (width - CANVAS_W * scale) / 2;
    const y = Math.max(16, (height - CANVAS_H * scale) / 2);
    setTransform({ x, y, scale });
  }, []);

  useEffect(() => {
    fitToView();
    const el = viewportRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => fitToView());
    ro.observe(el);
    return () => ro.disconnect();
  }, [fitToView]);

  // Auto-play walkthrough timer
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setSelectedNodeId(null);
      setActiveStepIdx((prev) => (prev + 1) % WORKFLOW_STEPS.length);
    }, STEP_MS);
    return () => clearInterval(timer);
  }, [playing]);

  const currentStep = WORKFLOW_STEPS[activeStepIdx];
  const isFinalAllActive = currentStep.zone === "all";
  const selectedNode = NODES.find((n) => n.id === selectedNodeId) || null;
  const activeStepNumber = currentStep.step;

  const isZoneLit = (zone) => isFinalAllActive || currentStep.zone === zone;

  // Pointer handlers for canvas pan
  const handlePointerDown = (e) => {
    if (e.target.closest("[data-node]") || e.target.closest("[data-ui]")) return;
    setIsDragging(true);
    dragOrigin.current = {
      x: e.clientX,
      y: e.clientY,
      tx: transform.x,
      ty: transform.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragOrigin.current.x;
    const dy = e.clientY - dragOrigin.current.y;
    setTransform((prev) => ({
      ...prev,
      x: dragOrigin.current.tx + dx,
      y: dragOrigin.current.ty + dy,
    }));
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  // Zoom anchored to viewport center
  const zoomBy = (factor) => {
    const el = viewportRef.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    setTransform((prev) => {
      const nextScale = Math.max(0.35, Math.min(1.6, prev.scale * factor));
      const ratio = nextScale / prev.scale;
      const cx = width / 2;
      const cy = height / 2;
      return {
        scale: nextScale,
        x: cx - (cx - prev.x) * ratio,
        y: cy - (cy - prev.y) * ratio,
      };
    });
  };

  const handleWheel = (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    zoomBy(e.deltaY < 0 ? 1.1 : 0.9);
  };

  const handleNodeSelect = (node) => {
    setPlaying(false);
    setSelectedNodeId(node.id);
    setInspectorOpen(true);
    if (node.step) {
      setActiveStepIdx(node.step - 1);
    }
  };

  const handleStepSelect = (idx) => {
    setPlaying(false);
    setSelectedNodeId(null);
    setActiveStepIdx(idx);
  };

  return (
    <div className="flex flex-col gap-4">
      <style>{`
        @keyframes caresync-flow {
          from { stroke-dashoffset: 24; }
          to { stroke-dashoffset: 0; }
        }
        .animate-edge-flow {
          animation: caresync-flow 0.9s linear infinite;
        }
      `}</style>

      {/* ---------------- Top Control Header ---------------- */}
      <header className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-white">
              <Layers className="h-4 w-4" />
            </span>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
              CareSync End-to-End Architecture
            </h2>
            <span className="hidden rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200/80 sm:inline-flex">
              Azure Medallion Lakehouse
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Interactive overview showing how clinical data flows from PostgreSQL and CSV sources to healthcare KPIs. Click any node or step to inspect.
          </p>
        </div>

        {/* Audience Toggle & Playback Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Audience explanation mode"
            className="inline-flex rounded-xl bg-slate-100 p-1 ring-1 ring-slate-200/70"
          >
            <button
              type="button"
              onClick={() => setViewMode("executive")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                viewMode === "executive"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Briefcase className="h-3.5 w-3.5" />
              Stakeholder
            </button>
            <button
              type="button"
              onClick={() => setViewMode("technical")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                viewMode === "technical"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              Technical
            </button>
          </div>

          <div className="hidden h-6 w-px bg-slate-200 sm:block" />

          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? "Pause" : "Walkthrough"}
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedNodeId(null);
              setActiveStepIdx((p) => (p + 1) % WORKFLOW_STEPS.length);
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            title="Next stage"
          >
            <SkipForward className="h-3.5 w-3.5" />
            Next
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedNodeId(null);
              setActiveStepIdx(0);
              setPlaying(true);
            }}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-1.5 text-slate-600 transition hover:bg-slate-50"
            title="Restart walkthrough"
            aria-label="Restart walkthrough"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* ---------------- 7-Step Stepper Strip ---------------- */}
      <nav
        aria-label="Pipeline walkthrough stages"
        className="flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-slate-200/90 bg-white px-3 py-2 shadow-xs"
      >
        {WORKFLOW_STEPS.map((s, idx) => {
          const isActive = idx === activeStepIdx;
          const isDone = idx < activeStepIdx;
          const isFinal = s.zone === "all";
          return (
            <button
              key={s.step}
              type="button"
              onClick={() => handleStepSelect(idx)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${
                isActive
                  ? isFinal
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-slate-900 text-white shadow-xs"
                  : isDone
                  ? "bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100/70"
                  : isFinal
                  ? "bg-slate-50 text-slate-700 ring-1 ring-slate-200/80 hover:bg-slate-100"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold ${
                  isActive
                    ? isFinal
                      ? "bg-white text-emerald-700"
                      : "bg-white text-slate-900"
                    : isDone
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-200 text-slate-700"
                }`}
              >
                {isFinal ? (
                  <Activity className="h-3 w-3" />
                ) : isDone ? (
                  <Check className="h-3 w-3" />
                ) : (
                  s.step
                )}
              </span>
              <span>{s.short}</span>
            </button>
          );
        })}

        <div className="ml-auto hidden items-center gap-4 pl-4 text-[11px] text-slate-500 xl:flex">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded-full bg-slate-600" />
            Data flow
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 border-t-2 border-dashed border-indigo-500" />
            Orchestration & Monitoring
          </span>
        </div>
      </nav>

      {/* ---------------- Interactive Light-Theme Canvas ---------------- */}
      <section
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        onClick={() => setSelectedNodeId(null)}
        aria-label="Interactive CareSync architecture canvas"
        className={`relative h-[640px] w-full overflow-hidden rounded-3xl border border-slate-200/90 bg-[#F8FAFC] shadow-inner select-none ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        style={{
          backgroundImage: "radial-gradient(#CBD5E1 1.15px, transparent 1.15px)",
          backgroundSize: "22px 22px",
        }}
      >
        {/* Live Full-Flow Banner when Step 7 ("Final") is active */}
        {isFinalAllActive && (
          <div
            data-ui="true"
            className="pointer-events-none absolute top-4 left-1/2 z-30 -translate-x-1/2"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 shadow-sm backdrop-blur-xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500 motion-safe:animate-pulse" />
              End-to-End Architecture Active · All Stages Connected
            </span>
          </div>
        )}

        {/* Transformed Logical Canvas Layer */}
        <div
          style={{
            width: CANVAS_W,
            height: CANVAS_H,
            transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
            transformOrigin: "0 0",
          }}
          className="relative"
        >
          {/* ---------- Swimlane & Group Containers ---------- */}
          {/* Control Plane */}
          <div
            style={{ left: 340, top: 20, width: 600, height: 112 }}
            className={`absolute rounded-2xl border transition-all ${
              isZoneLit("orchestration")
                ? `${ZONE_STYLES.orchestration.zoneBg} ring-2 ring-indigo-300/70`
                : "border-slate-200/80 bg-white/65"
            }`}
          >
            <div className="flex items-center justify-between px-4 pt-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
                Step 1 · Control Plane & Monitoring
              </span>
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-600">
                Metadata & Audit
              </span>
            </div>
          </div>

          {/* Data Sources Column */}
          <div
            style={{ left: 24, top: 176, width: 266, height: 392 }}
            className={`absolute rounded-2xl border transition-all ${
              isZoneLit("sources")
                ? `${ZONE_STYLES.sources.zoneBg} ring-2 ring-blue-300/70`
                : "border-slate-200/80 bg-white/65"
            }`}
          >
            <div className="flex items-center justify-between px-4 pt-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                Step 2 · Data Sources
              </span>
              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-600">
                Healthcare
              </span>
            </div>
          </div>

          {/* Medallion Lakehouse Outer Container */}
          <div
            style={{ left: 338, top: 162, width: 724, height: 422 }}
            className={`absolute rounded-3xl border bg-white/55 backdrop-blur-[2px] transition-all ${
              isFinalAllActive ? "border-slate-400/90 shadow-md" : "border-slate-300/80"
            }`}
          >
            <div className="flex items-center justify-between px-5 pt-2.5">
              <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                <span className="h-3.5 w-3.5">
                  <BrandLogo name="databricks" />
                </span>
                Azure Databricks Medallion Lakehouse
              </span>
              <span className="text-[10px] font-medium text-slate-500">
                Unity Catalog · Delta Lake
              </span>
            </div>
          </div>

          {/* Bronze Layer Inner Zone */}
          <div
            style={{ left: 356, top: 198, width: 214, height: 368 }}
            className={`absolute rounded-2xl border transition-all ${
              isZoneLit("bronze")
                ? `${ZONE_STYLES.bronze.zoneBg} ring-2 ring-orange-300/70`
                : "border-orange-200/60 bg-orange-50/20"
            }`}
          >
            <div className="flex items-center justify-between px-3.5 pt-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-orange-700">
                Step 3 · Bronze
              </span>
              <span className="rounded-full bg-orange-100/80 px-2 py-0.5 text-[10px] font-semibold text-orange-700">
                Raw
              </span>
            </div>
          </div>

          {/* Silver Layer Inner Zone */}
          <div
            style={{ left: 602, top: 198, width: 214, height: 368 }}
            className={`absolute rounded-2xl border transition-all ${
              isZoneLit("silver")
                ? `${ZONE_STYLES.silver.zoneBg} ring-2 ring-slate-400/60`
                : "border-slate-200/80 bg-slate-100/35"
            }`}
          >
            <div className="flex items-center justify-between px-3.5 pt-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-700">
                Step 4 · Silver
              </span>
              <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                Incremental
              </span>
            </div>
          </div>

          {/* Gold Layer Inner Zone */}
          <div
            style={{ left: 848, top: 198, width: 198, height: 368 }}
            className={`absolute rounded-2xl border transition-all ${
              isZoneLit("gold")
                ? `${ZONE_STYLES.gold.zoneBg} ring-2 ring-amber-300/80`
                : "border-amber-200/70 bg-amber-50/25"
            }`}
          >
            <div className="flex items-center justify-between px-3.5 pt-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">
                Step 5 · Gold
              </span>
              <span className="rounded-full bg-amber-100/90 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                Curated
              </span>
            </div>
          </div>

          {/* Consumption / Delivery Layer */}
          <div
            style={{ left: 1106, top: 176, width: 204, height: 392 }}
            className={`absolute rounded-2xl border transition-all ${
              isZoneLit("consumption")
                ? `${ZONE_STYLES.consumption.zoneBg} ring-2 ring-emerald-300/70`
                : "border-slate-200/80 bg-white/65"
            }`}
          >
            <div className="flex items-center justify-between px-3.5 pt-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                Step 6 · Delivery
              </span>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                Consume
              </span>
            </div>
          </div>

          {/* Business Outcomes / KPI Pages */}
          <div
            style={{ left: 1348, top: 176, width: 214, height: 392 }}
            className={`absolute rounded-2xl border transition-all ${
              isZoneLit("consumption")
                ? `${ZONE_STYLES.consumption.zoneBg} ring-2 ring-emerald-300/70`
                : "border-emerald-200/60 bg-emerald-50/20"
            }`}
          >
            <div className="flex items-center justify-between px-3.5 pt-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
                Business KPIs
              </span>
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
            </div>
          </div>

          {/* Bottom Cross-Cutting Governance & Source Control Bar */}
          <div
            style={{ left: 24, top: 616, width: 1540, height: 108 }}
            className={`absolute rounded-2xl border transition-all ${
              isFinalAllActive
                ? "border-slate-300 bg-white/95 ring-2 ring-slate-300/70"
                : "border-slate-200/90 bg-white/80"
            }`}
          >
            <div className="flex items-center justify-between px-5 pt-2.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <Lock className="h-3.5 w-3.5 text-slate-500" />
                Cross-Cutting · Security, Governance & Source Control
              </span>
              <span className="text-[11px] text-slate-400">
                Applied across every pipeline stage
              </span>
            </div>
          </div>

          {/* ---------- SVG Edges & Animated Data Flow ---------- */}
          <svg
            width={CANVAS_W}
            height={CANVAS_H}
            viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
            className="pointer-events-none absolute inset-0 overflow-visible"
          >
            <defs>
              <marker
                id="arrow-muted"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#CBD5E1" />
              </marker>
            </defs>

            {EDGES.map((edge) => {
              const isActive =
                isFinalAllActive || edge.activeSteps.includes(activeStepNumber);
              return (
                <g key={edge.id}>
                  {/* Base static path */}
                  <path
                    d={edge.d}
                    fill="none"
                    stroke={isActive ? edge.color : "#CBD5E1"}
                    strokeWidth={isActive ? 2.4 : 1.75}
                    strokeOpacity={isActive ? 0.32 : 0.9}
                    strokeDasharray={edge.dashed ? "5 5" : undefined}
                    strokeLinecap="round"
                    markerEnd={isActive ? undefined : "url(#arrow-muted)"}
                  />

                  {/* Animated flow overlay when active */}
                  {isActive && (
                    <path
                      d={edge.d}
                      fill="none"
                      stroke={edge.color}
                      strokeWidth={2.5}
                      strokeDasharray="6 6"
                      strokeLinecap="round"
                      className="animate-edge-flow"
                    />
                  )}

                  {/* Optional edge pill label */}
                  {edge.label && (
                    <g transform={`translate(${edge.label.x}, ${edge.label.y})`}>
                      <rect
                        x="-50"
                        y="-10"
                        width="100"
                        height="20"
                        rx="10"
                        fill="#FFFFFF"
                        stroke={isActive ? edge.color : "#E2E8F0"}
                        strokeWidth="1"
                      />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="10"
                        fontWeight="600"
                        fill={isActive ? edge.color : "#64748B"}
                      >
                        {edge.label.text}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          {/* ---------- Interactive Architecture Nodes ---------- */}
          {NODES.map((node) => (
            <CanvasNode
              key={node.id}
              node={node}
              isZoneActive={isZoneLit(node.zone)}
              isSelected={selectedNodeId === node.id}
              onSelect={handleNodeSelect}
            />
          ))}
        </div>

        {/* ---------------- Floating Bottom-Left Zoom Controls ---------------- */}
        <div
          data-ui="true"
          className="absolute bottom-4 left-4 z-30 flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white/95 p-1 shadow-md backdrop-blur-xs"
        >
          <button
            type="button"
            onClick={() => zoomBy(0.88)}
            className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            title="Zoom out"
            aria-label="Zoom out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="w-11 text-center font-mono text-[11px] font-semibold text-slate-600">
            {Math.round(transform.scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => zoomBy(1.14)}
            className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            title="Zoom in"
            aria-label="Zoom in"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <div className="mx-0.5 h-4 w-px bg-slate-200" />
          <button
            type="button"
            onClick={fitToView}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            title="Fit architecture to screen"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Fit
          </button>
        </div>

        {/* ---------------- Floating Bottom-Right Inspector ---------------- */}
        <aside
          data-ui="true"
          className="absolute right-4 bottom-4 z-30 w-[348px] max-w-[calc(100%-2rem)] overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-lg backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setInspectorOpen((o) => !o)}
            className="flex w-full items-center justify-between gap-2 border-b border-slate-100 px-4 py-2.5 text-left transition hover:bg-slate-50/80"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span
                className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  ZONE_STYLES[selectedNode ? selectedNode.zone : currentStep.zone].pill
                }`}
              >
                {selectedNode
                  ? selectedNode.step
                    ? `Step ${selectedNode.step}`
                    : "Governance"
                  : isFinalAllActive
                  ? "Final · Live Flow"
                  : `Step ${currentStep.step} of ${WORKFLOW_STEPS.length}`}
              </span>
              <span className="truncate text-xs font-semibold text-slate-900">
                {selectedNode ? selectedNode.title : currentStep.title}
              </span>
            </div>
            {inspectorOpen ? (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
            ) : (
              <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
            )}
          </button>

          {inspectorOpen && (
            <div className="space-y-2.5 px-4 py-3 text-xs">
              <p className="leading-relaxed text-slate-700">
                {selectedNode
                  ? viewMode === "executive"
                    ? selectedNode.plain
                    : selectedNode.detail
                  : viewMode === "executive"
                  ? currentStep.plain
                  : currentStep.detail}
              </p>

              {!selectedNode && currentStep.impact && (
                <div className="flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200/70">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                  <p className="text-[11px] leading-snug text-slate-600">
                    <span className="font-semibold text-slate-800">Business value: </span>
                    {currentStep.impact}
                  </p>
                </div>
              )}

              {selectedNode && (
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-slate-400">
                    Showing {viewMode === "executive" ? "stakeholder" : "technical"} view
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedNodeId(null)}
                    className="text-[11px] font-semibold text-slate-700 underline decoration-slate-300 underline-offset-2 hover:text-slate-900"
                  >
                    Back to stage summary
                  </button>
                </div>
              )}
            </div>
          )}
        </aside>
      </section>
    </div>
  );
}