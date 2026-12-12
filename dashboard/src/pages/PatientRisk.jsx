import { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  Search,
  ShieldCheck,
  UserRoundX,
  Layers,
  Landmark,
  MapPin,
  Lightbulb,
  SearchX,
  Database,
  Sparkles,
  ArrowUpDown,
  X,
  Flame,
} from "lucide-react";
import { useDashboard } from "../context/DashboardContext";

/* -------------------------------------------------------------------------- */
/* White & Forest-Green Enterprise Design Tokens                              */
/* -------------------------------------------------------------------------- */
const TONE = {
  forest: {
    chip: "bg-emerald-50 text-[#0F5132] border border-emerald-200/70",
    pill: "bg-emerald-50 text-[#0A3622] border border-emerald-200/80",
    dot: "bg-[#0F5132]",
  },
  emerald: {
    chip: "bg-emerald-50 text-emerald-700 border border-emerald-200/70",
    pill: "bg-emerald-50 text-emerald-800 border border-emerald-200/80",
    dot: "bg-emerald-600",
  },
  amber: {
    chip: "bg-amber-50 text-amber-700 border border-amber-200/70",
    pill: "bg-amber-50 text-amber-800 border border-amber-200/80",
    dot: "bg-amber-500",
  },
  rose: {
    chip: "bg-rose-50 text-rose-700 border border-rose-200/70",
    pill: "bg-rose-50 text-rose-800 border border-rose-200/80",
    dot: "bg-rose-500",
  },
  slate: {
    chip: "bg-[#F3F6F4] text-slate-700 border border-emerald-950/[0.08]",
    pill: "bg-[#F3F6F4] text-slate-600 border border-emerald-950/[0.08]",
    dot: "bg-slate-500",
  },
};

const BASE_TIERS = ["ALL", "Critical", "Elevated", "Normal"];

/* -------------------------------------------------------------------------- */
/* US State Full Name Lookup & Illustrative Vector Silhouettes (100x100)      */
/* -------------------------------------------------------------------------- */
const STATE_NAMES = {
  AL: "Alabama",
  AK: "Alaska",
  AZ: "Arizona",
  AR: "Arkansas",
  CA: "California",
  CO: "Colorado",
  CT: "Connecticut",
  DE: "Delaware",
  FL: "Florida",
  GA: "Georgia",
  HI: "Hawaii",
  ID: "Idaho",
  IL: "Illinois",
  IN: "Indiana",
  IA: "Iowa",
  KS: "Kansas",
  KY: "Kentucky",
  LA: "Louisiana",
  ME: "Maine",
  MD: "Maryland",
  MA: "Massachusetts",
  MI: "Michigan",
  MN: "Minnesota",
  MS: "Mississippi",
  MO: "Missouri",
  MT: "Montana",
  NE: "Nebraska",
  NV: "Nevada",
  NH: "New Hampshire",
  NJ: "New Jersey",
  NM: "New Mexico",
  NY: "New York",
  NC: "North Carolina",
  ND: "North Dakota",
  OH: "Ohio",
  OK: "Oklahoma",
  OR: "Oregon",
  PA: "Pennsylvania",
  RI: "Rhode Island",
  SC: "South Carolina",
  SD: "South Dakota",
  TN: "Tennessee",
  TX: "Texas",
  UT: "Utah",
  VT: "Vermont",
  VA: "Virginia",
  WA: "Washington",
  WV: "West Virginia",
  WI: "Wisconsin",
  WY: "Wyoming",
  DC: "District of Columbia",
};

const STATE_NAME_TO_CODE = Object.entries(STATE_NAMES).reduce(
  (acc, [code, name]) => {
    acc[name.toLowerCase()] = code;
    return acc;
  },
  {}
);

/**
 * Stylized illustrative state silhouettes normalized inside viewBox="0 0 100 100".
 */
const STATE_PATHS = {
  AL: "M30 12 L68 12 L74 72 L62 76 L46 76 L42 88 L32 88 L28 50 Z",
  AK: "M24 22 L66 18 L76 34 L72 62 L88 78 L80 84 L62 66 L44 68 L26 78 L14 82 L28 62 L18 46 L14 34 Z",
  AZ: "M24 12 L78 12 L78 86 L46 86 L18 70 L24 44 L20 26 Z",
  AR: "M22 18 L80 18 L74 44 L66 64 L66 82 L26 82 L22 50 Z",
  CA: "M24 10 L50 10 L48 34 L78 72 L70 90 L52 88 L36 74 L24 54 L18 32 Z",
  CO: "M14 22 L86 22 L86 78 L14 78 Z",
  CT: "M16 26 L84 22 L84 62 L52 68 L22 78 L14 66 Z",
  DE: "M36 10 L50 14 L56 44 L66 86 L42 88 L34 46 Z",
  FL: "M16 18 L66 18 L74 36 L84 66 L80 88 L68 86 L62 62 L50 42 L34 36 L14 30 Z",
  GA: "M24 12 L58 12 L76 40 L76 74 L70 86 L34 86 L28 54 L20 28 Z",
  HI: "M16 26 L26 24 L26 34 L16 34 Z M34 36 L46 34 L48 44 L36 46 Z M54 46 L68 44 L70 56 L56 58 Z M72 60 L88 64 L84 82 L70 76 Z",
  ID: "M34 10 L48 10 L52 44 L74 56 L74 88 L22 88 L22 52 L32 34 Z",
  IL: "M34 12 L68 12 L72 32 L70 68 L54 88 L40 84 L28 56 L26 32 Z",
  IN: "M32 14 L70 14 L70 72 L52 86 L30 84 L32 50 Z",
  IA: "M18 22 L76 22 L86 46 L76 74 L24 74 L14 48 Z",
  KS: "M14 28 L82 28 L88 40 L86 74 L14 74 Z",
  KY: "M14 64 L32 50 L48 36 L68 34 L86 46 L76 68 L36 72 L12 72 Z",
  LA: "M22 14 L60 14 L58 46 L82 54 L84 74 L68 84 L34 80 L24 58 Z",
  ME: "M36 12 L58 12 L74 44 L54 70 L36 88 L26 70 L30 36 Z",
  MD: "M12 30 L84 30 L88 64 L72 68 L62 46 L52 62 L38 46 L14 46 Z",
  MA: "M12 36 L66 30 L76 46 L90 54 L82 66 L66 58 L14 62 Z",
  MI: "M16 28 L46 20 L60 28 L46 36 L22 36 Z M50 38 L66 38 L76 58 L80 84 L48 84 L46 60 Z",
  MN: "M24 12 L68 18 L58 42 L68 62 L76 86 L26 86 L24 50 Z",
  MS: "M34 12 L68 12 L72 78 L58 88 L46 78 L30 78 L28 46 Z",
  MO: "M22 16 L66 16 L76 46 L84 74 L74 86 L26 80 L28 46 L18 28 Z",
  MT: "M14 22 L86 24 L84 70 L40 72 L34 78 L18 66 L14 42 Z",
  NE: "M14 30 L76 30 L88 58 L86 72 L28 72 L28 58 L14 58 Z",
  NV: "M24 12 L78 12 L74 86 L62 86 L24 44 Z",
  NH: "M42 12 L58 12 L68 78 L34 86 L34 44 Z",
  NJ: "M36 12 L64 14 L68 48 L56 86 L40 82 L32 54 L40 34 Z",
  NM: "M22 14 L80 14 L80 82 L34 82 L34 88 L22 88 Z",
  NY: "M46 16 L72 16 L76 58 L90 74 L76 82 L64 70 L18 68 L22 48 L36 36 Z",
  NC: "M12 46 L42 32 L86 32 L90 54 L72 72 L46 64 L22 66 L10 56 Z",
  ND: "M14 26 L82 26 L88 74 L14 74 Z",
  OH: "M22 20 L54 24 L78 18 L82 54 L66 80 L38 82 L22 72 Z",
  OK: "M14 32 L84 32 L86 72 L42 70 L42 46 L14 46 Z",
  OR: "M20 20 L80 26 L80 78 L16 78 L16 44 Z",
  PA: "M16 26 L80 26 L88 46 L82 74 L16 74 Z",
  RI: "M34 16 L66 16 L70 72 L52 84 L34 78 Z",
  SC: "M18 26 L58 24 L84 44 L56 80 L34 62 Z",
  SD: "M14 24 L84 24 L88 76 L72 76 L14 70 Z",
  TN: "M14 38 L88 32 L74 64 L12 64 Z",
  TX: "M36 12 L58 12 L58 34 L86 40 L84 62 L62 76 L54 90 L42 74 L26 62 L14 46 L36 46 Z",
  UT: "M24 14 L64 14 L64 32 L78 32 L78 86 L24 86 Z",
  VT: "M32 14 L68 14 L60 86 L40 86 Z",
  VA: "M12 62 L44 38 L66 26 L84 42 L88 68 L12 72 Z",
  WA: "M22 20 L84 24 L84 74 L28 74 L18 54 L26 38 Z",
  WV: "M42 14 L56 26 L82 32 L64 68 L42 84 L22 68 L28 42 Z",
  WI: "M28 16 L64 26 L76 52 L72 84 L34 84 L22 52 Z",
  WY: "M16 20 L84 20 L84 80 L16 80 Z",
  DC: "M50 14 L82 46 L50 86 L18 46 Z",
};

const FALLBACK_STATE_PATH =
  "M22 24 L54 14 L82 28 L76 74 L48 86 L18 68 Z";

/* -------------------------------------------------------------------------- */
/* Formatting & Dynamic Heat Helpers                                          */
/* -------------------------------------------------------------------------- */
const fmt = (n) => (typeof n === "number" ? n.toLocaleString() : n ?? "—");
const fmtPct = (n) => (typeof n === "number" ? `${n}%` : "—");

function tierTone(tier) {
  const t = String(tier || "").toLowerCase();
  if (t === "critical") return "rose";
  if (t === "elevated") return "amber";
  if (t === "normal") return "forest";
  return "slate";
}

/**
 * Resolves a state code or name from DashboardContext into both its 2-letter
 * code and full display name, plus its SVG vector silhouette path.
 */
function resolveStateMeta(rawState) {
  const cleaned = String(rawState || "").trim();
  const upper = cleaned.toUpperCase();

  if (STATE_NAMES[upper]) {
    return {
      code: upper,
      fullName: STATE_NAMES[upper],
      path: STATE_PATHS[upper] || FALLBACK_STATE_PATH,
    };
  }

  const matchedCode = STATE_NAME_TO_CODE[cleaned.toLowerCase()];
  if (matchedCode) {
    return {
      code: matchedCode,
      fullName: STATE_NAMES[matchedCode],
      path: STATE_PATHS[matchedCode] || FALLBACK_STATE_PATH,
    };
  }

  return {
    code: upper.slice(0, 2) || "US",
    fullName: cleaned || "Unknown State",
    path: FALLBACK_STATE_PATH,
  };
}

/**
 * Computes a dynamic clinical heat palette for each state card based on its
 * relative high-risk patient count and abnormal rate within `geographic_risk`.
 */
function getStateHeatProfile(heatScore) {
  if (heatScore >= 0.78) {
    return {
      tier: "Severe Heat",
      fillStart: "#E11D48",
      fillEnd: "#9F1239",
      stroke: "#881337",
      glowBg: "bg-rose-500/12",
      badgeClass: "bg-rose-50 text-rose-700 border border-rose-200/80",
      barClass: "bg-gradient-to-r from-rose-600 to-rose-400",
      metricClass: "text-rose-700",
      dotColor: "#FB7185",
    };
  }
  if (heatScore >= 0.54) {
    return {
      tier: "High Heat",
      fillStart: "#F97316",
      fillEnd: "#C2410C",
      stroke: "#9A3412",
      glowBg: "bg-orange-500/12",
      badgeClass: "bg-orange-50 text-orange-700 border border-orange-200/80",
      barClass: "bg-gradient-to-r from-orange-500 to-amber-400",
      metricClass: "text-orange-700",
      dotColor: "#FDBA74",
    };
  }
  if (heatScore >= 0.3) {
    return {
      tier: "Elevated",
      fillStart: "#F59E0B",
      fillEnd: "#B45309",
      stroke: "#92400E",
      glowBg: "bg-amber-500/12",
      badgeClass: "bg-amber-50 text-amber-800 border border-amber-200/80",
      barClass: "bg-gradient-to-r from-amber-500 to-yellow-400",
      metricClass: "text-amber-700",
      dotColor: "#FDE68A",
    };
  }
  return {
    tier: "Controlled",
    fillStart: "#10B981",
    fillEnd: "#0F5132",
    stroke: "#0A3622",
    glowBg: "bg-emerald-500/12",
    badgeClass: "bg-emerald-50 text-[#0A3622] border border-emerald-200/80",
    barClass: "bg-gradient-to-r from-[#0A3622] to-[#10B981]",
    metricClass: "text-[#0F5132]",
    dotColor: "#6EE7B7",
  };
}

/* -------------------------------------------------------------------------- */
/* Reusable SaaS Sub-Components                                               */
/* -------------------------------------------------------------------------- */
function KpiCard({ icon: Icon, tone = "forest", label, badge, children }) {
  const t = TONE[tone] || TONE.forest;

  return (
    <div className="group rounded-2xl bg-white p-5 border border-emerald-950/[0.07] shadow-[0_2px_12px_rgba(10,54,34,0.03)] hover:border-emerald-900/20 hover:shadow-[0_8px_24px_rgba(10,54,34,0.06)] transition-all duration-200 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-[1.03] ${t.chip}`}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
          </span>
          <p className="text-[13px] font-semibold text-slate-600 leading-snug">
            {label}
          </p>
        </div>
        {badge}
      </div>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function ChartTooltip({ active, payload, label, dark = false, tag = "Cohort" }) {
  if (!active || !payload?.length) return null;

  return (
    <div
      className={`rounded-2xl px-4 py-3 text-xs backdrop-blur-md min-w-[190px] ${
        dark
          ? "bg-[#072618]/95 text-white border border-emerald-400/20 shadow-[0_14px_34px_rgba(0,0,0,0.35)]"
          : "bg-white/95 text-slate-900 border border-emerald-950/[0.08] shadow-[0_12px_32px_rgba(10,54,34,0.12)]"
      }`}
    >
      <div
        className={`flex items-center justify-between pb-2 mb-2 border-b ${
          dark ? "border-emerald-300/15" : "border-slate-100"
        }`}
      >
        <span className={`font-bold ${dark ? "text-white" : "text-slate-900"}`}>
          {label}
        </span>
        <span
          className={`text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded ${
            dark
              ? "bg-emerald-400/15 text-emerald-200"
              : "bg-emerald-50 text-[#0F5132]"
          }`}
        >
          {tag}
        </span>
      </div>
      <div className="space-y-1.5">
        {payload.map((entry) => (
          <div
            key={entry.dataKey}
            className="flex items-center justify-between gap-6"
          >
            <span
              className={`flex items-center gap-2 ${
                dark ? "text-emerald-100/80" : "text-slate-600"
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || entry.fill }}
              />
              {entry.name}
            </span>
            <span
              className={`font-semibold tabular-nums ${
                dark ? "text-white" : "text-slate-900"
              }`}
            >
              {entry.value}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Aesthetic illustrative State Map Card with full state name, dynamic heat
 * map centered in the middle at 40% proportional card size, and click-to-filter.
 */
function StateRiskCard({
  stateRow,
  maxStateHigh,
  maxStateAbn,
  isSelected,
  onSelect,
}) {
  const meta = resolveStateMeta(stateRow.state);
  const highRiskCount = Number(stateRow.high_risk_patients) || 0;
  const abnRate = Number(stateRow.weighted_abnormal_rate_pct) || 0;

  const volumeRatio = maxStateHigh > 0 ? highRiskCount / maxStateHigh : 0;
  const acuityRatio = maxStateAbn > 0 ? abnRate / maxStateAbn : 0;
  const heatScore = Math.min(Math.max(volumeRatio * 0.65 + acuityRatio * 0.35, 0), 1);
  const heat = getStateHeatProfile(heatScore);

  const gradId = `state-heat-${meta.code.replace(/[^A-Za-z0-9]/g, "")}`;

  return (
    <button
      type="button"
      onClick={() => onSelect(stateRow.state)}
      aria-pressed={isSelected}
      className={`group relative text-left rounded-2xl p-4 border transition-all duration-200 flex flex-col justify-between min-h-[248px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5132] ${
        isSelected
          ? "bg-emerald-50/60 border-[#0F5132] ring-2 ring-[#0F5132]/15 shadow-[0_10px_28px_rgba(10,54,34,0.10)]"
          : "bg-[#FAFDFB] hover:bg-white border-emerald-950/[0.08] hover:border-emerald-900/20 shadow-[0_2px_10px_rgba(10,54,34,0.025)] hover:shadow-[0_10px_26px_rgba(10,54,34,0.07)]"
      }`}
    >
      {/* Top Row: Full State Name + Code + Dynamic Heat Tier Pill */}
      <div className="flex items-start justify-between gap-2 w-full">
        <div className="min-w-0">
          <p
            className="text-[14.5px] font-bold text-slate-900 leading-tight truncate"
            title={meta.fullName}
          >
            {meta.fullName}
          </p>
          <span className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-slate-400">
            <span>{meta.code}</span>
            {isSelected && (
              <span className="rounded bg-[#0F5132] px-1.5 py-0.2 text-[9px] text-white uppercase tracking-wider">
                Filtered
              </span>
            )}
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold shrink-0 ${heat.badgeClass}`}
        >
          <Flame className="h-2.5 w-2.5" />
          {heat.tier}
        </span>
      </div>

      {/* Middle Zone: Illustrative State Map centered at 40% size of the card */}
      <div className="relative my-3 flex-1 flex items-center justify-center w-full">
        <div
          className={`relative w-[40%] aspect-square flex items-center justify-center rounded-2xl ${heat.glowBg} p-2 transition-transform duration-300 group-hover:scale-105`}
        >
          <svg
            viewBox="0 0 100 100"
            className="w-full h-full drop-shadow-[0_4px_10px_rgba(10,54,34,0.16)]"
            role="img"
            aria-label={`${meta.fullName} risk heat map`}
          >
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={heat.fillStart} stopOpacity="0.95" />
                <stop offset="100%" stopColor={heat.fillEnd} stopOpacity="0.92" />
              </linearGradient>
            </defs>
            <path
              d={meta.path}
              fill={`url(#${gradId})`}
              stroke={heat.stroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <circle cx="52" cy="48" r="4.2" fill="#FFFFFF" fillOpacity="0.92" />
            <circle cx="52" cy="48" r="2.2" fill={heat.stroke} />
          </svg>
        </div>
      </div>

      {/* Bottom Row: High-Risk Count, Abnormal Rate & Dynamic Heat Bar */}
      <div className="w-full pt-2.5 border-t border-emerald-950/[0.06]">
        <div className="flex items-baseline justify-between gap-2">
          <p className={`text-xl font-bold tabular-nums leading-none ${heat.metricClass}`}>
            {fmt(highRiskCount)}
            <span className="ml-1 text-[11px] font-medium text-slate-500">
              high-risk
            </span>
          </p>
          <span className="text-[11.5px] font-semibold text-slate-600 tabular-nums">
            {fmtPct(abnRate)} abn.
          </span>
        </div>

        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EAF0EC]">
          <div
            className={`h-full rounded-full transition-all duration-500 ${heat.barClass}`}
            style={{ width: `${Math.max(volumeRatio * 100, 6)}%` }}
          />
        </div>
      </div>
    </button>
  );
}

/**
 * Prevents Cumulative Layout Shift while DashboardContext loads.
 */
function PatientRiskSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <div className="h-7 w-72 rounded-lg bg-emerald-950/[0.07]" />
          <div className="h-4 w-96 max-w-full rounded bg-emerald-950/[0.05]" />
        </div>
        <div className="h-9 w-80 rounded-full bg-emerald-50 border border-emerald-200/60" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-36 rounded-2xl bg-white border border-emerald-950/[0.06]"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="h-96 rounded-3xl bg-[#0F4C32]/15 border border-emerald-950/[0.06]" />
        <div className="h-96 rounded-3xl bg-white border border-emerald-950/[0.06]" />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Patient 360 Risk Page                                                      */
/* -------------------------------------------------------------------------- */
export default function PatientRisk() {
  const { data } = useDashboard();

  const patientData = data?.page_patient_risk;
  const summaryCards = patientData?.summary_cards;
  const ageCohorts = patientData?.age_cohorts || [];
  const payerExposure = patientData?.payer_exposure || [];
  const geographicRisk = patientData?.geographic_risk || [];
  const maskedWatchlist = patientData?.masked_watchlist || [];
  const patientInsights = patientData?.patient_insights || [];

  const [tierFilter, setTierFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedState, setSelectedState] = useState("ALL");

  // Interactive series toggles for the dark forest-green Age Cohort hero card
  const [visibleCohortSeries, setVisibleCohortSeries] = useState({
    weighted_abnormal_rate_pct: true,
    weighted_critical_rate_pct: true,
  });

  // Sortable watchlist columns
  const [sortConfig, setSortConfig] = useState({
    key: "critical_test_count",
    direction: "desc",
  });

  // Dynamic peak cohort telemetry for the dark forest-green hero strip
  const cohortHighlights = useMemo(() => {
    if (!ageCohorts.length) {
      return { peakAbnormal: null, peakCritical: null, avgAbnormal: null };
    }
    const peakAbnormal = ageCohorts.reduce(
      (best, row) =>
        !best ||
        (Number(row.weighted_abnormal_rate_pct) || 0) >
          (Number(best.weighted_abnormal_rate_pct) || 0)
          ? row
          : best,
      null
    );
    const peakCritical = ageCohorts.reduce(
      (best, row) =>
        !best ||
        (Number(row.weighted_critical_rate_pct) || 0) >
          (Number(best.weighted_critical_rate_pct) || 0)
          ? row
          : best,
      null
    );
    const avgAbnormal = Number(
      (
        ageCohorts.reduce(
          (sum, row) => sum + (Number(row.weighted_abnormal_rate_pct) || 0),
          0
        ) / ageCohorts.length
      ).toFixed(1)
    );
    return { peakAbnormal, peakCritical, avgAbnormal };
  }, [ageCohorts]);

  // Top 8 insurers sorted dynamically by abnormal rate
  const topPayers = useMemo(() => payerExposure.slice(0, 8), [payerExposure]);

  // Dynamic geographic lookup for top state & heat scaling
  const stateExtremes = useMemo(() => {
    const maxStateHigh = Math.max(
      ...geographicRisk.map((s) => Number(s.high_risk_patients) || 0),
      1
    );
    const maxStateAbn = Math.max(
      ...geographicRisk.map((s) => Number(s.weighted_abnormal_rate_pct) || 0),
      0.0001
    );
    const topStateRow =
      geographicRisk.find((s) => s.state === summaryCards?.highest_risk_state) ||
      geographicRisk.reduce(
        (best, row) =>
          !best ||
          (Number(row.high_risk_patients) || 0) >
            (Number(best.high_risk_patients) || 0)
            ? row
            : best,
        null
      );
    return { maxStateHigh, maxStateAbn, topStateRow };
  }, [geographicRisk, summaryCards]);

  // Watchlist filtered by search query and optional selected state (pre-tier filter)
  const preTierWatchlist = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return maskedWatchlist.filter((p) => {
      const stateMeta = resolveStateMeta(p.state);
      const matchesState =
        selectedState === "ALL" ||
        String(p.state).toLowerCase() === String(selectedState).toLowerCase();

      const matchesQuery =
        !q ||
        String(p.patient_code || "").toLowerCase().includes(q) ||
        String(p.hospital_name || "").toLowerCase().includes(q) ||
        String(p.insurance_provider_name || "").toLowerCase().includes(q) ||
        String(p.state || "").toLowerCase().includes(q) ||
        stateMeta.fullName.toLowerCase().includes(q) ||
        String(p.risk_tier || "").toLowerCase().includes(q);

      return matchesState && matchesQuery;
    });
  }, [maskedWatchlist, searchTerm, selectedState]);

  // Dynamically computed tier options & live counts for All tiers, Critical, Elevated, Normal
  const dynamicTierOptions = useMemo(() => {
    const countsByTier = new Map();
    preTierWatchlist.forEach((p) => {
      const normalized = String(p.risk_tier || "").trim();
      if (!normalized) return;
      const key = normalized.toLowerCase();
      countsByTier.set(key, (countsByTier.get(key) || 0) + 1);
    });

    // Preserve All tiers, Critical, Elevated, Normal order + include any unexpected tiers from context
    const orderedKeys = [...BASE_TIERS];
    preTierWatchlist.forEach((p) => {
      const tier = String(p.risk_tier || "").trim();
      if (
        tier &&
        !orderedKeys.some((k) => k.toLowerCase() === tier.toLowerCase())
      ) {
        orderedKeys.push(tier);
      }
    });

    return orderedKeys.map((tier) => ({
      id: tier,
      label: tier === "ALL" ? "All tiers" : tier,
      count:
        tier === "ALL"
          ? preTierWatchlist.length
          : countsByTier.get(tier.toLowerCase()) || 0,
    }));
  }, [preTierWatchlist]);

  // Final filtered & sorted watchlist synchronized with tierFilter, searchTerm, and selectedState
  const filteredWatchlist = useMemo(() => {
    const rows = preTierWatchlist.filter((p) => {
      if (tierFilter === "ALL") return true;
      return (
        String(p.risk_tier || "").toLowerCase() ===
        String(tierFilter).toLowerCase()
      );
    });

    const sorted = [...rows];
    sorted.sort((a, b) => {
      const aVal = a?.[sortConfig.key];
      const bVal = b?.[sortConfig.key];
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortConfig.direction === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      const numA = Number(aVal) || 0;
      const numB = Number(bVal) || 0;
      return sortConfig.direction === "asc" ? numA - numB : numB - numA;
    });
    return sorted;
  }, [preTierWatchlist, tierFilter, sortConfig]);

  if (!summaryCards) {
    return <PatientRiskSkeleton />;
  }

  const highRiskPct = summaryCards.total_patients
    ? Number(
        (
          (Number(summaryCards.high_risk_patients) /
            Number(summaryCards.total_patients)) *
          100
        ).toFixed(1)
      )
    : 0;

  const topStateMeta = resolveStateMeta(summaryCards.highest_risk_state);
  const topPayerRecord =
    payerExposure.find(
      (p) => p.insurance_provider_name === summaryCards.highest_risk_payer
    ) || topPayers[0];

  const toggleCohortSeries = (key) => {
    setVisibleCohortSeries((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!Object.values(next).some(Boolean)) return prev;
      return next;
    });
  };

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "desc" ? "asc" : "desc",
    }));
  };

  const handleStateToggle = (stateCode) => {
    setSelectedState((prev) => (prev === stateCode ? "ALL" : stateCode));
  };

  const clearFilters = () => {
    setTierFilter("ALL");
    setSearchTerm("");
    setSelectedState("ALL");
  };

  const hasActiveFilters =
    tierFilter !== "ALL" || searchTerm.trim() !== "" || selectedState !== "ALL";

  return (
    <div className="space-y-7 pb-4">
      {/* ------------------------------------------------------------------ */}
      {/* Page Header & Unity Catalog Governance Pill                        */}
      {/* ------------------------------------------------------------------ */}
      <header className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[#0F5132] text-[11px] font-semibold tracking-wide uppercase mb-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            Patient 360 · Gold Mart
          </div>
          <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 leading-tight">
            Patient 360 &amp; Payer Risk
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 max-w-2xl">
            Cohort vulnerability, insurer exposure, geographic risk heat, and a privacy-safe follow-up queue.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-[11.5px] font-mono font-medium text-slate-600 border border-emerald-950/[0.08] shadow-[0_1px_3px_rgba(10,54,34,0.02)]">
            <Database className="h-3.5 w-3.5 text-emerald-700" />
            patient_360
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-[#0A3622] border border-emerald-200/80">
            <ShieldCheck className="h-4 w-4 text-[#0F5132] shrink-0" />
            <span>PII redacted at Gold export · Tokenized IDs only</span>
          </span>
        </div>
      </header>

      {/* ------------------------------------------------------------------ */}
      {/* Dynamic KPI Grid                                                   */}
      {/* ------------------------------------------------------------------ */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* 1. High-risk patients */}
        <KpiCard
          icon={UserRoundX}
          tone="rose"
          label="High-risk patients"
          badge={
            <span
              className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums shrink-0 ${TONE.rose.pill}`}
            >
              {highRiskPct}%
            </span>
          }
        >
          <p className="text-[28px] font-bold tracking-tight text-rose-600 tabular-nums leading-none">
            {fmt(summaryCards.high_risk_patients)}
            <span className="ml-1.5 text-xs font-medium text-slate-500">
              of {fmt(summaryCards.total_patients)}
            </span>
          </p>
          <div className="mt-3.5 h-2 overflow-hidden rounded-full bg-[#EDF3EF]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-rose-600 to-rose-400 transition-all duration-500"
              style={{ width: `${Math.min(highRiskPct, 100)}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {highRiskPct}% of profiled patients require clinical triage
          </p>
        </KpiCard>

        {/* 2. Highest-risk age cohort */}
        <KpiCard
          icon={Layers}
          tone="forest"
          label="Highest-risk cohort"
          badge={
            cohortHighlights.peakAbnormal && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums shrink-0 ${TONE.forest.pill}`}
              >
                {fmtPct(cohortHighlights.peakAbnormal.weighted_abnormal_rate_pct)}
              </span>
            )
          }
        >
          <p className="text-[24px] font-bold tracking-tight text-slate-900 leading-tight truncate">
            {summaryCards.highest_risk_age_cohort}
          </p>
          <p className="mt-3.5 pt-2.5 border-t border-slate-100 text-xs text-slate-500">
            Age cohort with peak adverse diagnostic outcomes
          </p>
        </KpiCard>

        {/* 3. Top payer exposure */}
        <KpiCard
          icon={Landmark}
          tone="amber"
          label="Top payer exposure"
          badge={
            topPayerRecord && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums shrink-0 ${TONE.amber.pill}`}
              >
                {fmtPct(topPayerRecord.weighted_abnormal_rate_pct)}
              </span>
            )
          }
        >
          <p
            className="text-[20px] font-bold tracking-tight leading-snug text-slate-900 truncate"
            title={summaryCards.highest_risk_payer}
          >
            {summaryCards.highest_risk_payer}
          </p>
          <p className="mt-3.5 pt-2.5 border-t border-slate-100 text-xs text-slate-500">
            Highest weighted abnormal rate across payers
          </p>
        </KpiCard>

        {/* 4. Top follow-up state */}
        <KpiCard
          icon={MapPin}
          tone="emerald"
          label="Top follow-up state"
          badge={
            <span
              className={`rounded-full px-2 py-0.5 text-[10.5px] font-mono font-semibold shrink-0 ${TONE.emerald.pill}`}
            >
              {topStateMeta.code}
            </span>
          }
        >
          <p className="text-[24px] font-bold tracking-tight text-[#0F5132] leading-tight truncate">
            {topStateMeta.fullName}
          </p>
          <p className="mt-3.5 pt-2.5 border-t border-slate-100 text-xs text-slate-500">
            {stateExtremes.topStateRow
              ? `${fmt(stateExtremes.topStateRow.high_risk_patients)} high-risk · ${fmtPct(stateExtremes.topStateRow.weighted_abnormal_rate_pct)} abnormal`
              : "Most patients requiring active follow-up"}
          </p>
        </KpiCard>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Primary Charts Row                                                 */}
      {/* ------------------------------------------------------------------ */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* DARK FOREST-GREEN HERO CARD: Clean Matte Executive Style (No BG Rings) */}
        <div className="rounded-3xl bg-gradient-to-b from-[#0D3824] via-[#0A2D1D] to-[#072115] p-6 sm:p-7 text-white shadow-[0_18px_42px_-12px_rgba(7,33,21,0.38)] border border-emerald-400/15 flex flex-col justify-between">
          {/* Header & Segmented Series Toggles */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-[10.5px] font-mono font-semibold uppercase tracking-[0.14em] text-emerald-300/85">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Cohort Stratification Telemetry
              </div>
              <h3 className="mt-1.5 text-xl font-bold tracking-tight text-white">
                Abnormal and critical rate by age cohort
              </h3>
              <p className="mt-1 text-sm text-emerald-100/70">
                Weighted diagnostic outcomes across {ageCohorts.length} life stages
              </p>
            </div>

            {/* Segmented Control for Chart Series */}
            <div className="inline-flex items-center gap-1 rounded-xl bg-black/25 p-1 border border-white/[0.08] self-start shrink-0">
              {[
                {
                  key: "weighted_abnormal_rate_pct",
                  label: "Abnormal",
                  color: "#FBBF24",
                },
                {
                  key: "weighted_critical_rate_pct",
                  label: "Critical",
                  color: "#FB7185",
                },
              ].map((series) => {
                const active = visibleCohortSeries[series.key];
                return (
                  <button
                    key={series.key}
                    type="button"
                    onClick={() => toggleCohortSeries(series.key)}
                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? "bg-white/[0.13] text-white shadow-sm"
                        : "text-emerald-100/45 hover:text-emerald-100/80"
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: series.color,
                        opacity: active ? 1 : 0.4,
                      }}
                    />
                    <span>{series.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Inline Dynamic Telemetry Strip */}
          <div className="mt-5 grid grid-cols-3 divide-x divide-white/[0.08] rounded-2xl bg-white/[0.04] border border-white/[0.08] px-2 py-3">
            <div className="px-3">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-100/65">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                Peak abnormal
              </span>
              <p className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-white tabular-nums">
                {fmtPct(cohortHighlights.peakAbnormal?.weighted_abnormal_rate_pct)}
                <span className="ml-1.5 text-[11px] font-normal text-emerald-100/60">
                  {cohortHighlights.peakAbnormal?.age_cohort}
                </span>
              </p>
            </div>

            <div className="px-3">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-100/65">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                Peak critical
              </span>
              <p className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-white tabular-nums">
                {fmtPct(cohortHighlights.peakCritical?.weighted_critical_rate_pct)}
                <span className="ml-1.5 text-[11px] font-normal text-emerald-100/60">
                  {cohortHighlights.peakCritical?.age_cohort}
                </span>
              </p>
            </div>

            <div className="px-3">
              <span className="block text-[11px] font-medium text-emerald-100/65 truncate">
                Cohort mean abn.
              </span>
              <p className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-emerald-300 tabular-nums">
                {fmtPct(cohortHighlights.avgAbnormal)}
              </p>
            </div>
          </div>

          {/* Grouped Bar Chart */}
          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={ageCohorts}
                margin={{ top: 10, right: 6, left: -10, bottom: 0 }}
                barGap={5}
              >
                <defs>
                  <linearGradient
                    id="caresync-cohort-abn"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#FBBF24" stopOpacity={0.96} />
                    <stop offset="100%" stopColor="#D97706" stopOpacity={0.68} />
                  </linearGradient>
                  <linearGradient
                    id="caresync-cohort-crit"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#FB7185" stopOpacity={0.96} />
                    <stop offset="100%" stopColor="#E11D48" stopOpacity={0.68} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  stroke="rgba(255, 255, 255, 0.08)"
                  strokeDasharray="3 6"
                />
                <XAxis
                  dataKey="age_cohort"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11.5, fill: "#9ED9BE", fontWeight: 500 }}
                  dy={10}
                />
                <YAxis
                  unit="%"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#9ED9BE" }}
                />
                <Tooltip
                  content={<ChartTooltip dark tag="Age Cohort" />}
                  cursor={{ fill: "rgba(158, 217, 190, 0.08)", radius: 8 }}
                />

                {visibleCohortSeries.weighted_abnormal_rate_pct && (
                  <Bar
                    dataKey="weighted_abnormal_rate_pct"
                    name="Abnormal rate"
                    fill="url(#caresync-cohort-abn)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={24}
                  />
                )}

                {visibleCohortSeries.weighted_critical_rate_pct && (
                  <Bar
                    dataKey="weighted_critical_rate_pct"
                    name="Critical rate"
                    fill="url(#caresync-cohort-crit)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={24}
                  />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* WHITE SAAS CARD: Payer Risk Exposure */}
        <div className="rounded-3xl bg-white p-6 border border-emerald-950/[0.07] shadow-[0_2px_14px_rgba(10,54,34,0.03)] flex flex-col justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="text-lg font-bold tracking-tight text-slate-900">
                Payer risk exposure
              </h3>
              <p className="mt-0.5 text-sm text-slate-500">
                Top {topPayers.length} insurers by abnormal rate for value-based care reviews
              </p>
            </div>
            {topPayerRecord && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 text-[11px] font-semibold text-[#0F5132] tabular-nums shrink-0 self-start">
                Max: {fmtPct(topPayerRecord.weighted_abnormal_rate_pct)}
              </span>
            )}
          </div>

          <div className="mt-5 h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topPayers}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 4, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="caresync-payer-bar"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="0"
                  >
                    <stop offset="0%" stopColor="#0A3622" stopOpacity={0.92} />
                    <stop offset="100%" stopColor="#10B981" stopOpacity={0.88} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  horizontal={false}
                  stroke="#E5ECE8"
                  strokeDasharray="4 4"
                />
                <XAxis
                  type="number"
                  unit="%"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11.5, fill: "#64748B" }}
                />
                <YAxis
                  type="category"
                  dataKey="insurance_provider_name"
                  width={148}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11.5, fill: "#0F172A", fontWeight: 500 }}
                />
                <Tooltip
                  content={<ChartTooltip tag="Payer" />}
                  cursor={{ fill: "rgba(15, 81, 50, 0.05)", radius: 6 }}
                />
                <Bar
                  dataKey="weighted_abnormal_rate_pct"
                  name="Abnormal rate"
                  radius={[0, 8, 8, 0]}
                  maxBarSize={22}
                >
                  {topPayers.map((entry, idx) => (
                    <Cell
                      key={entry.insurance_provider_name || idx}
                      fill={
                        idx === 0
                          ? "#0A3622"
                          : "url(#caresync-payer-bar)"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Gold-Layer Patient Insights                                        */}
      {/* ------------------------------------------------------------------ */}
      {patientInsights.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#0F5132]" />
            <h3 className="text-lg font-bold tracking-tight text-slate-900">
              Population risk intelligence
            </h3>
            <span className="rounded-full bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 text-[11px] font-semibold text-[#0F5132] tabular-nums">
              {patientInsights.length}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {patientInsights.map((ins, i) => (
              <article
                key={ins.headline || i}
                className="relative overflow-hidden rounded-2xl bg-white p-5 border border-emerald-950/[0.07] shadow-[0_2px_12px_rgba(10,54,34,0.03)] hover:border-emerald-900/15 hover:shadow-[0_8px_24px_rgba(10,54,34,0.06)] transition-all duration-200 flex flex-col justify-between"
              >
                <span
                  className="absolute left-0 top-5 bottom-5 w-1 rounded-r-full bg-[#0F5132]"
                  aria-hidden="true"
                />

                <div className="pl-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${TONE.forest.chip}`}
                    >
                      <Lightbulb className="h-[18px] w-[18px]" strokeWidth={2} />
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums ${TONE.forest.pill}`}
                    >
                      {ins.metric}
                    </span>
                  </div>
                  <h4 className="mt-4 text-[15px] font-bold leading-snug text-slate-900">
                    {ins.headline}
                  </h4>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">
                    {ins.detail}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* Risk by State (Full Names + Centered 40% Illustrative Heat Maps)   */}
      {/* ------------------------------------------------------------------ */}
      <section className="rounded-3xl bg-white p-6 border border-emerald-950/[0.07] shadow-[0_2px_14px_rgba(10,54,34,0.03)]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h3 className="text-lg font-bold tracking-tight text-slate-900">
              Risk by state
            </h3>
            <p className="mt-0.5 text-sm text-slate-500">
              Dynamic regional heat across {geographicRisk.length} states. Click any state card to filter the follow-up watchlist below.
            </p>
          </div>

          {/* Dynamic Heat Legend */}
          <div className="flex flex-wrap items-center gap-3 text-[11.5px] text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
              Controlled
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              Elevated
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
              High Heat
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
              Severe Heat
            </span>

            {selectedState !== "ALL" && (
              <button
                type="button"
                onClick={() => setSelectedState("ALL")}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-[#0F5132] hover:bg-emerald-100/80 transition-colors"
              >
                <span>{resolveStateMeta(selectedState).fullName}</span>
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {geographicRisk.map((st) => (
            <StateRiskCard
              key={st.state}
              stateRow={st}
              maxStateHigh={stateExtremes.maxStateHigh}
              maxStateAbn={stateExtremes.maxStateAbn}
              isSelected={selectedState === st.state}
              onSelect={handleStateToggle}
            />
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Priority Follow-Up Watchlist (Dynamic Live Counts per Risk Tier)   */}
      {/* ------------------------------------------------------------------ */}
      <section className="overflow-hidden rounded-3xl bg-white border border-emerald-950/[0.07] shadow-[0_2px_14px_rgba(10,54,34,0.03)]">
        <div className="flex flex-col gap-4 px-6 py-5 xl:flex-row xl:items-center xl:justify-between border-b border-emerald-950/[0.06]">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-lg font-bold tracking-tight text-slate-900">
                Priority follow-up watchlist
              </h3>
              <span className="rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F5132] tabular-nums">
                {fmt(filteredWatchlist.length)} / {fmt(maskedWatchlist.length)}
              </span>
              {selectedState !== "ALL" && (
                <button
                  type="button"
                  onClick={() => setSelectedState("ALL")}
                  className="inline-flex items-center gap-1 rounded-full bg-[#F5F9F6] border border-emerald-900/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F5132] hover:bg-emerald-50 transition-colors"
                >
                  <span>State: {resolveStateMeta(selectedState).fullName}</span>
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
            <p className="mt-0.5 text-sm text-slate-500">
              Showing {fmt(filteredWatchlist.length)} of {fmt(maskedWatchlist.length)} highest-acuity tokenized patient records.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Search Input */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                aria-label="Search watchlist"
                placeholder="Search ID, hospital, payer or state..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl bg-[#FAFDFB] py-2.5 pl-10 pr-8 text-sm text-slate-900 border border-emerald-950/[0.1] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#0F5132] focus:ring-4 focus:ring-emerald-500/15 transition-all sm:w-72"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Dynamic Risk Tier Tabs: All tiers, Critical, Elevated, Normal */}
            <div
              role="group"
              aria-label="Filter by risk tier"
              className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#F3F7F4] p-1 border border-emerald-950/[0.07]"
            >
              {dynamicTierOptions.map((opt) => {
                const active =
                  String(tierFilter).toLowerCase() ===
                  String(opt.id).toLowerCase();
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTierFilter(opt.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5132] ${
                      active
                        ? "bg-[#0F5132] text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-900 hover:bg-white/70"
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold tabular-nums ${
                        active
                          ? "bg-white/20 text-emerald-50"
                          : "bg-white text-slate-600 border border-emerald-950/[0.06]"
                      }`}
                    >
                      {fmt(opt.count)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="max-h-[30rem] overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10">
              <tr className="border-b border-emerald-950/[0.06] bg-[#F7FAF8] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {[
                  { key: "patient_code", label: "Patient ID", align: "left", pad: "px-6" },
                  { key: "age", label: "Age & location", align: "left", pad: "px-4" },
                  { key: "hospital_name", label: "Hospital", align: "left", pad: "px-4" },
                  {
                    key: "insurance_provider_name",
                    label: "Insurance payer",
                    align: "left",
                    pad: "px-4",
                  },
                  { key: "total_tests", label: "Tests", align: "right", pad: "px-4" },
                  {
                    key: "abnormal_test_count",
                    label: "Abnormal",
                    align: "right",
                    pad: "px-4",
                  },
                  {
                    key: "critical_test_count",
                    label: "Critical",
                    align: "right",
                    pad: "px-4",
                  },
                  { key: "risk_tier", label: "Risk tier", align: "left", pad: "px-6" },
                ].map((col) => {
                  const isSorted = sortConfig.key === col.key;
                  return (
                    <th key={col.key} className={`${col.pad} py-3.5`}>
                      <button
                        type="button"
                        onClick={() => handleSort(col.key)}
                        className={`inline-flex items-center gap-1.5 hover:text-[#0F5132] transition-colors ${
                          col.align === "right" ? "ml-auto flex-row-reverse" : ""
                        } ${isSorted ? "text-[#0F5132]" : ""}`}
                      >
                        <span>{col.label}</span>
                        <ArrowUpDown className="h-3 w-3 opacity-60" />
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-emerald-950/[0.05]">
              {filteredWatchlist.map((p) => {
                const tone = TONE[tierTone(p.risk_tier)];
                const stMeta = resolveStateMeta(p.state);
                return (
                  <tr
                    key={p.patient_code}
                    className="transition-colors hover:bg-[#F8FBF9]"
                  >
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center rounded-lg bg-[#F3F7F4] border border-emerald-950/[0.07] px-2.5 py-1 font-mono text-xs font-bold text-[#0A3622]">
                        {p.patient_code}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="block font-medium text-slate-900">
                        {p.age} y, {p.gender}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {stMeta.fullName} ({stMeta.code})
                      </span>
                    </td>
                    <td className="px-4 py-4 font-medium text-slate-800">
                      {p.hospital_name}
                    </td>
                    <td className="px-4 py-4 text-slate-600">
                      {p.insurance_provider_name}
                    </td>
                    <td className="px-4 py-4 text-right font-medium tabular-nums text-slate-700">
                      {fmt(p.total_tests)}
                    </td>
                    <td className="px-4 py-4 text-right font-semibold tabular-nums text-amber-700">
                      {fmt(p.abnormal_test_count)}
                    </td>
                    <td className="px-4 py-4 text-right font-semibold tabular-nums text-rose-600">
                      {fmt(p.critical_test_count)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${tone.pill}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
                        {p.risk_tier}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredWatchlist.length === 0 && (
            <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200/70 text-[#0F5132]">
                <SearchX className="h-6 w-6" />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  No patients match these filters
                </p>
                <p className="mt-0.5 text-sm text-slate-500">
                  Try adjusting your search query, state selection, or risk tier filter.
                </p>
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-xl bg-[#0F5132] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0A3622] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2"
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}