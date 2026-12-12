import { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Cell,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  FlaskConical,
  Building2,
  CalendarDays,
  HeartPulse,
  ChevronDown,
  Lightbulb,
  Database,
  ArrowUpDown,
  Sparkles,
  X,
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

/* -------------------------------------------------------------------------- */
/* Formatting & Classification Helpers                                        */
/* -------------------------------------------------------------------------- */
const isRate = (key) => /rate_pct$/.test(String(key || ""));
const isWeekend = (name = "") => /^(sat|sun)/i.test(String(name));
const fmt = (n) => (typeof n === "number" ? n.toLocaleString() : n ?? "—");
const fmtPct = (n) => (typeof n === "number" ? `${n}%` : "—");

/**
 * Maps facility capacity tiers to our white-and-forest-green design tokens.
 */
function tierTone(tier) {
  if (tier === "High Load") return "rose";
  if (tier === "Balanced") return "forest";
  return "slate";
}

const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

/**
 * Formats an ISO date string (YYYY-MM-DD) safely into a short label (e.g., "Nov 14").
 */
function formatShortDate(dateStr) {
  if (!dateStr) return "—";
  const parts = String(dateStr).slice(0, 10).split("-");
  if (parts.length !== 3) return String(dateStr).slice(5);
  const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(dt.getTime())) return String(dateStr).slice(5);
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/**
 * Extracts the weekday name (Monday–Sunday) from an ISO date string without timezone drift.
 */
function getWeekdayName(dateStr) {
  if (!dateStr) return null;
  const parts = String(dateStr).slice(0, 10).split("-");
  if (parts.length !== 3) return null;
  const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(dt.getTime())) return null;
  return WEEKDAY_NAMES[dt.getDay()];
}

/* -------------------------------------------------------------------------- */
/* Reusable SaaS Sub-Components                                               */
/* -------------------------------------------------------------------------- */
function KpiCard({
  icon: Icon,
  tone = "forest",
  label,
  value,
  valueClass = "text-slate-900",
  badge,
  note,
}) {
  const t = TONE[tone] || TONE.forest;

  return (
    <div className="group rounded-2xl bg-white p-5 border border-emerald-950/[0.07] shadow-[0_2px_12px_rgba(10,54,34,0.03)] hover:border-emerald-900/20 hover:shadow-[0_8px_24px_rgba(10,54,34,0.06)] transition-all duration-200 flex flex-col justify-between">
      <div>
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

        <p
          className={`mt-4 truncate text-[26px] font-bold tracking-tight tabular-nums leading-tight ${valueClass}`}
          title={String(value)}
        >
          {value}
        </p>
      </div>

      <div className="mt-3.5 pt-2.5 border-t border-slate-100 text-xs text-slate-500 truncate">
        {note || "Live hospital telemetry"}
      </div>
    </div>
  );
}

function ChartTooltip({ active, payload, label, dark = false, tag = "Daily" }) {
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
                style={{
                  backgroundColor: entry.stroke || entry.color || entry.fill,
                }}
              />
              {entry.name}
            </span>
            <span
              className={`font-semibold tabular-nums ${
                dark ? "text-white" : "text-slate-900"
              }`}
            >
              {isRate(entry.dataKey)
                ? `${entry.value}%`
                : Number(entry.value).toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BarValue({
  value,
  max,
  suffix = "",
  barClass,
  textClass = "text-slate-900",
}) {
  const pct = Math.min(Math.max(((Number(value) || 0) / max) * 100, 0), 100);
  return (
    <div className="flex items-center justify-end gap-3">
      <div className="hidden h-2 w-20 overflow-hidden rounded-full bg-[#EDF3EF] xl:block">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`w-14 text-right font-semibold tabular-nums ${textClass}`}>
        {value}
        {suffix}
      </span>
    </div>
  );
}

/**
 * Prevents Cumulative Layout Shift while DashboardContext initializes.
 */
function OpsLoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <div className="h-7 w-72 rounded-lg bg-emerald-950/[0.07]" />
          <div className="h-4 w-96 max-w-full rounded bg-emerald-950/[0.05]" />
        </div>
        <div className="h-11 w-64 rounded-xl bg-white border border-emerald-950/[0.06]" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-36 rounded-2xl bg-white border border-emerald-950/[0.06]"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3 h-96 rounded-3xl bg-[#0F4C32]/15 border border-emerald-950/[0.06]" />
        <div className="lg:col-span-2 h-96 rounded-3xl bg-white border border-emerald-950/[0.06]" />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Hospital Operations Page                                                   */
/* -------------------------------------------------------------------------- */
export default function HospitalOperations() {
  const { data } = useDashboard();

  const opsData = data?.page_hospital_operations;
  const summaryCards = opsData?.summary_cards;
  const dayOfWeekLoad = opsData?.day_of_week_load || [];
  const hospitalLeaderboard = opsData?.hospital_leaderboard || [];
  const dailyTimeline = opsData?.daily_timeline || [];
  const opsInsights = opsData?.ops_insights || [];
  const hospitals = data?.global_filters?.hospitals || [];

  const [selectedHospital, setSelectedHospital] = useState("ALL");
  const [tierFilter, setTierFilter] = useState("ALL");

  // Interactive series toggles for the dark forest-green hero chart
  const [visibleSeries, setVisibleSeries] = useState({
    total_tests: true,
    active_doctor_count: true,
  });

  // Sortable columns for the Hospital Capacity Leaderboard
  const [sortConfig, setSortConfig] = useState({
    key: "total_tests",
    direction: "desc",
  });

  // Active facility record from hospital_leaderboard when a specific hospital is focused
  const activeHospitalRecord = useMemo(() => {
    if (selectedHospital === "ALL") return null;
    return (
      hospitalLeaderboard.find((h) => h.hospital_name === selectedHospital) ||
      null
    );
  }, [hospitalLeaderboard, selectedHospital]);

  // Daily timeline aggregated across the network or filtered to the active facility
  const filteredTimeline = useMemo(() => {
    if (selectedHospital === "ALL") {
      const map = new Map();
      dailyTimeline.forEach((r) => {
        const cur = map.get(r.summary_date) || {
          summary_date: r.summary_date,
          total_tests: 0,
          active_doctor_count: 0,
        };
        cur.total_tests += Number(r.total_tests) || 0;
        cur.active_doctor_count += Number(r.active_doctor_count) || 0;
        map.set(r.summary_date, cur);
      });
      return Array.from(map.values());
    }
    return dailyTimeline.filter((r) => r.hospital_name === selectedHospital);
  }, [dailyTimeline, selectedHospital]);

  // Dynamic hero telemetry derived live from filteredTimeline
  const timelineStats = useMemo(() => {
    if (!filteredTimeline.length) {
      return { avgTests: null, avgDoctors: null, peakDay: null };
    }
    let sumTests = 0;
    let sumDoctors = 0;
    let peakDay = filteredTimeline[0];

    filteredTimeline.forEach((row) => {
      const tests = Number(row.total_tests) || 0;
      const docs = Number(row.active_doctor_count) || 0;
      sumTests += tests;
      sumDoctors += docs;
      if (tests > (Number(peakDay?.total_tests) || 0)) {
        peakDay = row;
      }
    });

    return {
      avgTests: Math.round(sumTests / filteredTimeline.length),
      avgDoctors: Number((sumDoctors / filteredTimeline.length).toFixed(1)),
      peakDay,
    };
  }, [filteredTimeline]);

  // Dynamic weekday volume & acuity synchronized with the active Facility Scope
  const filteredDayOfWeekLoad = useMemo(() => {
    if (selectedHospital === "ALL") {
      return dayOfWeekLoad;
    }

    // Use pre-scoped hospital rows directly if present in day_of_week_load
    const scopedRows = dayOfWeekLoad.filter(
      (row) => row.hospital_name === selectedHospital
    );
    if (scopedRows.length > 0) {
      return scopedRows;
    }

    if (!filteredTimeline.length) {
      return dayOfWeekLoad;
    }

    const orderedDays = dayOfWeekLoad.length
      ? dayOfWeekLoad.map((d) => d.day_name)
      : [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ];

    const buckets = new Map();
    orderedDays.forEach((dayName) => {
      buckets.set(String(dayName).slice(0, 3).toLowerCase(), {
        day_name: dayName,
        total_tests: 0,
        abnormal_tests_sum: 0,
        weighted_rate_numerator: 0,
        rate_weight_sum: 0,
        has_abnormal_counts: false,
        has_abnormal_rates: false,
      });
    });

    filteredTimeline.forEach((row) => {
      const rawDay = row.day_name || getWeekdayName(row.summary_date);
      if (!rawDay) return;
      const key = String(rawDay).slice(0, 3).toLowerCase();
      const bucket = buckets.get(key);
      if (!bucket) return;

      const tests = Number(row.total_tests) || 0;
      bucket.total_tests += tests;

      const abnCount =
        row.abnormal_tests ?? row.total_abnormal_tests ?? row.abnormal_count;
      const abnRate =
        row.weighted_abnormal_rate_pct ?? row.abnormal_rate_pct;

      if (
        abnCount !== undefined &&
        abnCount !== null &&
        Number.isFinite(Number(abnCount))
      ) {
        bucket.abnormal_tests_sum += Number(abnCount);
        bucket.has_abnormal_counts = true;
      } else if (
        abnRate !== undefined &&
        abnRate !== null &&
        Number.isFinite(Number(abnRate))
      ) {
        const weight = tests > 0 ? tests : 1;
        bucket.weighted_rate_numerator += Number(abnRate) * weight;
        bucket.rate_weight_sum += weight;
        bucket.has_abnormal_rates = true;
      }
    });

    // Proportional acuity fallback if daily_timeline rows do not include per-day abnormal columns
    const networkTotalTests = dayOfWeekLoad.reduce(
      (sum, d) => sum + (Number(d.total_tests) || 0),
      0
    );
    const networkWeightedAbn =
      networkTotalTests > 0
        ? dayOfWeekLoad.reduce(
            (sum, d) =>
              sum +
              (Number(d.weighted_abnormal_rate_pct) || 0) *
                (Number(d.total_tests) || 0),
            0
          ) / networkTotalTests
        : 0;

    const facilityAbn = Number(
      activeHospitalRecord?.weighted_abnormal_rate_pct
    );
    const acuityScale =
      Number.isFinite(facilityAbn) && networkWeightedAbn > 0
        ? facilityAbn / networkWeightedAbn
        : 1;

    const networkByKey = new Map(
      dayOfWeekLoad.map((d) => [
        String(d.day_name).slice(0, 3).toLowerCase(),
        d,
      ])
    );

    return orderedDays.map((dayName) => {
      const key = String(dayName).slice(0, 3).toLowerCase();
      const bucket = buckets.get(key);
      let weightedAbnRate = 0;

      if (bucket.has_abnormal_counts) {
        weightedAbnRate =
          bucket.total_tests > 0
            ? Number(
                ((bucket.abnormal_tests_sum / bucket.total_tests) * 100).toFixed(2)
              )
            : 0;
      } else if (bucket.has_abnormal_rates) {
        weightedAbnRate =
          bucket.rate_weight_sum > 0
            ? Number(
                (bucket.weighted_rate_numerator / bucket.rate_weight_sum).toFixed(2)
              )
            : 0;
      } else {
        const baseRate =
          Number(networkByKey.get(key)?.weighted_abnormal_rate_pct) || 0;
        weightedAbnRate = Number(
          Math.min(Math.max(baseRate * acuityScale, 0), 100).toFixed(2)
        );
      }

      return {
        day_name: dayName,
        total_tests: bucket.total_tests,
        weighted_abnormal_rate_pct: weightedAbnRate,
      };
    });
  }, [selectedHospital, dayOfWeekLoad, filteredTimeline, activeHospitalRecord]);

  // Dynamic peak weekday & highest acuity weekday from filteredDayOfWeekLoad
  const weekdayHighlights = useMemo(() => {
    if (!filteredDayOfWeekLoad.length) {
      return { busiest: null, highestAcuity: null };
    }
    const busiest = filteredDayOfWeekLoad.reduce(
      (best, row) =>
        !best || (Number(row.total_tests) || 0) > (Number(best.total_tests) || 0)
          ? row
          : best,
      null
    );
    const highestAcuity = filteredDayOfWeekLoad.reduce(
      (best, row) =>
        !best ||
        (Number(row.weighted_abnormal_rate_pct) || 0) >
          (Number(best.weighted_abnormal_rate_pct) || 0)
          ? row
          : best,
      null
    );
    return { busiest, highestAcuity };
  }, [filteredDayOfWeekLoad]);

  // Highest acuity facility record for network-wide KPI card
  const highestAcuityHospitalRecord = useMemo(() => {
    if (!hospitalLeaderboard.length) return null;
    return (
      hospitalLeaderboard.find(
        (h) => h.hospital_name === summaryCards?.highest_abnormal_hospital
      ) ||
      hospitalLeaderboard.reduce(
        (best, row) =>
          !best ||
          (Number(row.weighted_abnormal_rate_pct) || 0) >
            (Number(best.weighted_abnormal_rate_pct) || 0)
            ? row
            : best,
        null
      )
    );
  }, [hospitalLeaderboard, summaryCards]);

  // Dynamic capacity tier options derived directly from hospital_leaderboard
  const availableTiers = useMemo(() => {
    const counts = new Map();
    hospitalLeaderboard.forEach((h) => {
      if (!h.capacity_tier) return;
      counts.set(h.capacity_tier, (counts.get(h.capacity_tier) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([tier, count]) => ({
      tier,
      count,
    }));
  }, [hospitalLeaderboard]);

  // Filtered and sorted leaderboard rows
  const sortedLeaderboard = useMemo(() => {
    const rows =
      tierFilter === "ALL"
        ? [...hospitalLeaderboard]
        : hospitalLeaderboard.filter((h) => h.capacity_tier === tierFilter);

    rows.sort((a, b) => {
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
    return rows;
  }, [hospitalLeaderboard, tierFilter, sortConfig]);

  if (!summaryCards) {
    return <OpsLoadingSkeleton />;
  }

  const scopeLabel =
    selectedHospital === "ALL" ? "All network hospitals" : selectedHospital;

  const maxPerDoctor = Math.max(
    ...hospitalLeaderboard.map((h) => Number(h.tests_per_doctor) || 0),
    0.0001
  );
  const maxAbn = Math.max(
    ...hospitalLeaderboard.map((h) => Number(h.weighted_abnormal_rate_pct) || 0),
    0.0001
  );

  // Share of total operational tests for the focused facility
  const facilityVolumeSharePct =
    activeHospitalRecord && summaryCards.total_operational_tests
      ? Number(
          (
            (Number(activeHospitalRecord.total_tests) /
              Number(summaryCards.total_operational_tests)) *
            100
          ).toFixed(1)
        )
      : null;

  const toggleSeries = (key) => {
    setVisibleSeries((prev) => {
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

  return (
    <div className="space-y-7 pb-4">
      {/* ------------------------------------------------------------------ */}
      {/* Page Header & Active Facility Dropdown                             */}
      {/* ------------------------------------------------------------------ */}
      <header className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[#0F5132] text-[11px] font-semibold tracking-wide uppercase mb-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            Hospital Ops · Gold Mart
          </div>
          <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 leading-tight">
            Hospital Operations &amp; Capacity
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 max-w-2xl">
            Daily diagnostic throughput, physician workload, and weekend acuity across{" "}
            {fmt(hospitalLeaderboard.length)} network facilities.
          </p>
        </div>

        {/* Right Controls: Gold Source Badge + Facility Scope Selector */}
        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-[11.5px] font-mono font-medium text-slate-600 border border-emerald-950/[0.08] shadow-[0_1px_3px_rgba(10,54,34,0.02)] self-start sm:self-end sm:mb-0.5">
            <Database className="h-3.5 w-3.5 text-emerald-700" />
            hospital_daily_summary
          </span>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="hosp-select"
              className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5"
            >
              <Building2 className="h-3.5 w-3.5 text-[#0F5132]" />
              Facility Scope ({hospitals.length})
            </label>
            <div className="relative">
              <select
                id="hosp-select"
                value={selectedHospital}
                onChange={(e) => setSelectedHospital(e.target.value)}
                className="w-full min-w-[16.5rem] appearance-none rounded-xl bg-white py-2.5 pl-4 pr-10 text-sm font-semibold text-slate-900 border border-emerald-950/[0.12] shadow-[0_2px_10px_rgba(10,54,34,0.04)] hover:border-[#0F5132]/40 focus:outline-none focus:border-[#0F5132] focus:ring-4 focus:ring-emerald-500/15 transition-all cursor-pointer"
              >
                <option value="ALL">All network hospitals</option>
                {hospitals.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0F5132]" />
            </div>
          </div>
        </div>
      </header>

      {/* ------------------------------------------------------------------ */}
      {/* Dynamic KPI Grid (Synchronizes with Selected Facility or Network)  */}
      {/* ------------------------------------------------------------------ */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* 1. Operational Tests */}
        <KpiCard
          icon={FlaskConical}
          tone="forest"
          label={activeHospitalRecord ? "Facility tests" : "Operational tests"}
          value={fmt(
            activeHospitalRecord
              ? activeHospitalRecord.total_tests
              : summaryCards.total_operational_tests
          )}
          badge={
            activeHospitalRecord && facilityVolumeSharePct !== null ? (
              <span
                className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums shrink-0 ${TONE.forest.pill}`}
              >
                {facilityVolumeSharePct}% share
              </span>
            ) : (
              <span
                className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums shrink-0 ${TONE.forest.pill}`}
              >
                {hospitalLeaderboard.length} sites
              </span>
            )
          }
          note={
            activeHospitalRecord
              ? `of ${fmt(summaryCards.total_operational_tests)} total network tests`
              : "Processed across the entire network"
          }
        />

        {/* 2. Avg Daily Tests / Physician Workload */}
        <KpiCard
          icon={Building2}
          tone="emerald"
          label={
            activeHospitalRecord
              ? "Avg daily tests"
              : "Avg daily tests / hospital"
          }
          value={fmt(
            activeHospitalRecord
              ? activeHospitalRecord.avg_daily_tests
              : summaryCards.avg_daily_tests_per_hospital
          )}
          valueClass="text-[#0F5132]"
          badge={
            activeHospitalRecord ? (
              <span
                className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums shrink-0 ${TONE.emerald.pill}`}
              >
                {activeHospitalRecord.tests_per_doctor} / doc
              </span>
            ) : (
              timelineStats.avgDoctors !== null && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums shrink-0 ${TONE.emerald.pill}`}
                >
                  {timelineStats.avgDoctors} avg docs
                </span>
              )
            )
          }
          note={
            activeHospitalRecord
              ? `${activeHospitalRecord.tests_per_doctor} tests per active physician`
              : `Network daily mean (${fmt(timelineStats.avgTests)} tests/day total)`
          }
        />

        {/* 3. Peak Throughput Day */}
        <KpiCard
          icon={CalendarDays}
          tone="slate"
          label={activeHospitalRecord ? "Peak operating day" : "Peak throughput day"}
          value={
            activeHospitalRecord && timelineStats.peakDay
              ? formatShortDate(timelineStats.peakDay.summary_date)
              : summaryCards.busiest_day_of_week
          }
          badge={
            activeHospitalRecord && timelineStats.peakDay ? (
              <span
                className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums shrink-0 ${TONE.amber.pill}`}
              >
                {fmt(timelineStats.peakDay.total_tests)} tests
              </span>
            ) : (
              weekdayHighlights.busiest && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums shrink-0 ${TONE.slate.pill}`}
                >
                  {fmt(weekdayHighlights.busiest.total_tests)}
                </span>
              )
            )
          }
          note={
            activeHospitalRecord
              ? `${activeHospitalRecord.volume_surge_days} volume surge days logged`
              : weekdayHighlights.busiest
              ? `Highest volume day · ${fmtPct(weekdayHighlights.busiest.weighted_abnormal_rate_pct)} abnormal`
              : "Busiest weekday across network"
          }
        />

        {/* 4. Highest Acuity Facility / Selected Facility Acuity */}
        <KpiCard
          icon={HeartPulse}
          tone="rose"
          label={
            activeHospitalRecord ? "Facility abnormal rate" : "Highest acuity facility"
          }
          value={
            activeHospitalRecord
              ? fmtPct(activeHospitalRecord.weighted_abnormal_rate_pct)
              : summaryCards.highest_abnormal_hospital
          }
          valueClass={
            activeHospitalRecord
              ? "text-rose-600"
              : "text-rose-600 text-[20px] leading-snug"
          }
          badge={
            activeHospitalRecord ? (
              <span
                className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold shrink-0 ${
                  TONE[tierTone(activeHospitalRecord.capacity_tier)].pill
                }`}
              >
                {activeHospitalRecord.capacity_tier}
              </span>
            ) : (
              highestAcuityHospitalRecord && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums shrink-0 ${TONE.rose.pill}`}
                >
                  {fmtPct(highestAcuityHospitalRecord.weighted_abnormal_rate_pct)}
                </span>
              )
            )
          }
          note={
            activeHospitalRecord
              ? `${activeHospitalRecord.hospital_name} · ${activeHospitalRecord.volume_surge_days} surge days`
              : highestAcuityHospitalRecord
              ? `Highest abnormal rate · ${highestAcuityHospitalRecord.capacity_tier}`
              : "Highest abnormal rate in the network"
          }
        />
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Primary Charts Row                                                 */}
      {/* ------------------------------------------------------------------ */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* DARK FOREST-GREEN HERO CARD: Clean Matte Executive Style (No BG Rings) */}
        <div className="lg:col-span-3 rounded-3xl bg-gradient-to-b from-[#0D3824] via-[#0A2D1D] to-[#072115] p-6 sm:p-7 text-white shadow-[0_18px_42px_-12px_rgba(7,33,21,0.38)] border border-emerald-400/15 flex flex-col justify-between">
          {/* Header & Segmented Series Toggles */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-[10.5px] font-mono font-semibold uppercase tracking-[0.14em] text-emerald-300/85">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Operational Capacity Telemetry
              </div>
              <h3 className="mt-1.5 text-xl font-bold tracking-tight text-white">
                Daily throughput and active doctors
              </h3>
              <p className="mt-1 text-sm text-emerald-100/70">
                {scopeLabel} · {filteredTimeline.length}-day operating window
              </p>
            </div>

            {/* Segmented Control for Chart Series */}
            <div className="inline-flex items-center gap-1 rounded-xl bg-black/25 p-1 border border-white/[0.08] self-start">
              {[
                {
                  key: "total_tests",
                  label: "Daily tests",
                  color: "#34D399",
                },
                {
                  key: "active_doctor_count",
                  label: "Active doctors",
                  color: "#FBBF24",
                },
              ].map((series) => {
                const active = visibleSeries[series.key];
                return (
                  <button
                    key={series.key}
                    type="button"
                    onClick={() => toggleSeries(series.key)}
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

          {/* Inline Executive Telemetry Strip (100% Dynamic from filteredTimeline) */}
          <div className="mt-5 grid grid-cols-3 divide-x divide-white/[0.08] rounded-2xl bg-white/[0.04] border border-white/[0.08] px-2 py-3">
            <div className="px-3">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-100/65">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Avg daily tests
              </span>
              <p className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-white tabular-nums">
                {fmt(timelineStats.avgTests)}
              </p>
            </div>

            <div className="px-3">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-100/65">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                Avg active doctors
              </span>
              <p className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-white tabular-nums">
                {timelineStats.avgDoctors ?? "—"}
              </p>
            </div>

            <div className="px-3">
              <span className="block text-[11px] font-medium text-emerald-100/65 truncate">
                Peak ({formatShortDate(timelineStats.peakDay?.summary_date)})
              </span>
              <p className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-emerald-300 tabular-nums">
                {fmt(timelineStats.peakDay?.total_tests)}
                <span className="ml-1 text-xs font-medium text-emerald-100/55">
                  tests
                </span>
              </p>
            </div>
          </div>

          {/* Dual-Axis Composed Chart */}
          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={filteredTimeline}
                margin={{ top: 10, right: 6, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="caresync-ops-bar"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#34D399" stopOpacity={0.92} />
                    <stop offset="100%" stopColor="#059669" stopOpacity={0.45} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  stroke="rgba(255, 255, 255, 0.08)"
                  strokeDasharray="3 6"
                />
                <XAxis
                  dataKey="summary_date"
                  tickFormatter={(v) => String(v || "").slice(5)}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#9ED9BE", fontWeight: 500 }}
                  dy={10}
                />
                <YAxis
                  yAxisId="left"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#9ED9BE" }}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#FCD34D" }}
                />
                <Tooltip
                  content={<ChartTooltip dark tag="Daily" />}
                  cursor={{ fill: "rgba(158, 217, 190, 0.08)", radius: 6 }}
                />

                {visibleSeries.total_tests && (
                  <Bar
                    yAxisId="left"
                    dataKey="total_tests"
                    name="Daily tests"
                    fill="url(#caresync-ops-bar)"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={20}
                  />
                )}

                {visibleSeries.active_doctor_count && (
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="active_doctor_count"
                    name="Active doctors"
                    stroke="#FBBF24"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{
                      r: 5.5,
                      fill: "#FBBF24",
                      stroke: "#FFFFFF",
                      strokeWidth: 2,
                    }}
                  />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* WHITE SAAS CARD: Volume & Acuity by Weekday */}
        <div className="lg:col-span-2 rounded-3xl bg-white p-6 border border-emerald-950/[0.07] shadow-[0_2px_14px_rgba(10,54,34,0.03)] flex flex-col justify-between">
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold tracking-tight text-slate-900">
                  Volume and acuity by weekday
                </h3>
                <p className="mt-0.5 text-sm text-slate-500">
                  {scopeLabel} · Weekday vs. weekend cadence
                </p>
              </div>
              {weekdayHighlights.highestAcuity && (
                <span className="rounded-full bg-rose-50 border border-rose-200/80 px-2.5 py-1 text-[11px] font-semibold text-rose-700 tabular-nums shrink-0">
                  Peak {String(weekdayHighlights.highestAcuity.day_name).slice(0, 3)}:{" "}
                  {fmtPct(
                    weekdayHighlights.highestAcuity.weighted_abnormal_rate_pct
                  )}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0F5132]" />
                Weekday tests
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <span className="h-2.5 w-2.5 rounded-full bg-[#6EE7B7]" />
                Weekend tests
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
                Abnormal rate
              </span>
            </div>
          </div>

          <div className="mt-5 h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={filteredDayOfWeekLoad}
                margin={{ top: 10, right: 4, left: -10, bottom: 0 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="#E5ECE8"
                  strokeDasharray="4 4"
                />
                <XAxis
                  dataKey="day_name"
                  tickFormatter={(v) => String(v || "").slice(0, 3)}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#64748B", fontWeight: 500 }}
                  dy={10}
                />
                <YAxis
                  yAxisId="left"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#64748B" }}
                  tickFormatter={(v) =>
                    v >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : v
                  }
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  unit="%"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#64748B" }}
                />
                <Tooltip
                  content={<ChartTooltip tag="Weekday" />}
                  cursor={{ fill: "rgba(15, 81, 50, 0.05)", radius: 8 }}
                />
                <Bar
                  yAxisId="left"
                  dataKey="total_tests"
                  name="Total tests"
                  radius={[7, 7, 2, 2]}
                  maxBarSize={30}
                >
                  {filteredDayOfWeekLoad.map((d, i) => (
                    <Cell
                      key={d.day_name || i}
                      fill={isWeekend(d.day_name) ? "#6EE7B7" : "#0F5132"}
                    />
                  ))}
                </Bar>
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="weighted_abnormal_rate_pct"
                  name="Abnormal rate"
                  stroke="#E11D48"
                  strokeWidth={2.75}
                  dot={{
                    r: 4,
                    fill: "#FFFFFF",
                    stroke: "#E11D48",
                    strokeWidth: 2.5,
                  }}
                  activeDot={{
                    r: 6,
                    fill: "#E11D48",
                    stroke: "#FFFFFF",
                    strokeWidth: 2,
                  }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Gold-Layer Operational Insights                                    */}
      {/* ------------------------------------------------------------------ */}
      {opsInsights.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#0F5132]" />
            <h3 className="text-lg font-bold tracking-tight text-slate-900">
              Operational capacity insights
            </h3>
            <span className="rounded-full bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 text-[11px] font-semibold text-[#0F5132] tabular-nums">
              {opsInsights.length}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {opsInsights.map((ins, i) => (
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
      {/* Interactive Hospital Capacity Leaderboard                          */}
      {/* ------------------------------------------------------------------ */}
      <section className="overflow-hidden rounded-3xl bg-white border border-emerald-950/[0.07] shadow-[0_2px_14px_rgba(10,54,34,0.03)]">
        <div className="flex flex-col gap-3 px-6 py-5 lg:flex-row lg:items-center lg:justify-between border-b border-emerald-950/[0.06]">
          <div>
            <h3 className="text-lg font-bold tracking-tight text-slate-900">
              Hospital capacity leaderboard
            </h3>
            <p className="text-sm text-slate-500">
              Select a facility to synchronize KPIs and daily telemetry above. Click again to return to network view.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Dynamic Capacity Tier Filter Pills */}
            <div className="inline-flex flex-wrap items-center gap-1 rounded-full bg-[#F5F9F6] p-1 border border-emerald-950/[0.07]">
              <button
                type="button"
                onClick={() => setTierFilter("ALL")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                  tierFilter === "ALL"
                    ? "bg-[#0F5132] text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                All
                <span
                  className={`text-[10px] px-1.5 rounded-full tabular-nums ${
                    tierFilter === "ALL"
                      ? "bg-white/20 text-emerald-50"
                      : "bg-white text-slate-500"
                  }`}
                >
                  {hospitalLeaderboard.length}
                </span>
              </button>

              {availableTiers.map(({ tier, count }) => {
                const active = tierFilter === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setTierFilter(tier)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                      active
                        ? "bg-[#0F5132] text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {tier}
                    <span
                      className={`text-[10px] px-1.5 rounded-full tabular-nums ${
                        active
                          ? "bg-white/20 text-emerald-50"
                          : "bg-white text-slate-500"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedHospital !== "ALL" && (
              <button
                type="button"
                onClick={() => setSelectedHospital("ALL")}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-[#0F5132] hover:bg-emerald-100/80 transition-colors"
              >
                <span>Focused: {selectedHospital}</span>
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-emerald-950/[0.06] bg-[#F7FAF8] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {[
                  { key: "hospital_name", label: "Hospital", align: "left", pad: "px-6" },
                  { key: "total_tests", label: "Total tests", align: "right", pad: "px-4" },
                  { key: "avg_daily_tests", label: "Avg daily", align: "right", pad: "px-4" },
                  {
                    key: "tests_per_doctor",
                    label: "Tests / doctor",
                    align: "right",
                    pad: "px-4",
                  },
                  {
                    key: "weighted_abnormal_rate_pct",
                    label: "Abnormal rate",
                    align: "right",
                    pad: "px-4",
                  },
                  {
                    key: "volume_surge_days",
                    label: "Surge days",
                    align: "right",
                    pad: "px-4",
                  },
                  {
                    key: "capacity_tier",
                    label: "Capacity tier",
                    align: "left",
                    pad: "px-6",
                  },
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
              {sortedLeaderboard.map((h) => {
                const active = h.hospital_name === selectedHospital;
                const tone = TONE[tierTone(h.capacity_tier)];
                return (
                  <tr
                    key={h.hospital_id}
                    onClick={() =>
                      setSelectedHospital(active ? "ALL" : h.hospital_name)
                    }
                    className={`cursor-pointer transition-colors ${
                      active ? "bg-emerald-50/75" : "hover:bg-[#F8FBF9]"
                    }`}
                  >
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-3 font-semibold text-slate-900">
                        <span
                          className={`h-2.5 w-2.5 rounded-full transition-colors ${
                            active
                              ? "bg-[#0F5132] ring-4 ring-emerald-200/80"
                              : "bg-slate-300"
                          }`}
                        />
                        <span>{h.hospital_name}</span>
                        {active && (
                          <span className="hidden sm:inline-flex rounded-full bg-white border border-emerald-200 px-2 py-0.5 text-[10px] font-mono font-semibold text-[#0F5132]">
                            ACTIVE
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right font-medium tabular-nums text-slate-700">
                      {fmt(h.total_tests)}
                    </td>
                    <td className="px-4 py-4 text-right font-medium tabular-nums text-slate-700">
                      {fmt(h.avg_daily_tests)}
                    </td>
                    <td className="px-4 py-4">
                      <BarValue
                        value={h.tests_per_doctor}
                        max={maxPerDoctor}
                        barClass="bg-[#0F5132]"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <BarValue
                        value={h.weighted_abnormal_rate_pct}
                        max={maxAbn}
                        suffix="%"
                        barClass="bg-amber-500"
                        textClass="text-amber-700"
                      />
                    </td>
                    <td className="px-4 py-4 text-right">
                      <span
                        className={`inline-flex min-w-[2.1rem] justify-center rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${
                          h.volume_surge_days > 0
                            ? TONE.amber.pill
                            : TONE.forest.pill
                        }`}
                      >
                        {h.volume_surge_days}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${tone.pill}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
                        {h.capacity_tier}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}