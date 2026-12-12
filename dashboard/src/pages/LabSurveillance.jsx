import { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import {
  Activity,
  ShieldAlert,
  TrendingUp,
  Layers,
  ChevronDown,
  Lightbulb,
  FlaskConical,
  Database,
  ArrowUpDown,
  Sparkles,
} from "lucide-react";
import { useDashboard } from "../context/DashboardContext";

/* -------------------------------------------------------------------------- */
/* White & Forest-Green Enterprise Design Tokens (shared with Executive)      */
/* -------------------------------------------------------------------------- */
const TONE = {
  forest: {
    chip: "bg-emerald-50 text-[#0F5132] border border-emerald-200/70",
    pill: "bg-emerald-50 text-[#0A3622] border border-emerald-200/80",
    bar: "bg-[#0F5132]",
  },
  emerald: {
    chip: "bg-emerald-50 text-emerald-700 border border-emerald-200/70",
    pill: "bg-emerald-50 text-emerald-800 border border-emerald-200/80",
    bar: "bg-emerald-600",
  },
  amber: {
    chip: "bg-amber-50 text-amber-700 border border-amber-200/70",
    pill: "bg-amber-50 text-amber-800 border border-amber-200/80",
    bar: "bg-amber-500",
  },
  rose: {
    chip: "bg-rose-50 text-rose-700 border border-rose-200/70",
    pill: "bg-rose-50 text-rose-800 border border-rose-200/80",
    bar: "bg-rose-500",
  },
  slate: {
    chip: "bg-[#F3F6F4] text-slate-700 border border-emerald-950/[0.08]",
    pill: "bg-[#F3F6F4] text-slate-600 border border-emerald-950/[0.08]",
    bar: "bg-slate-500",
  },
};

/* -------------------------------------------------------------------------- */
/* Formatting Helpers                                                         */
/* -------------------------------------------------------------------------- */
const fmt = (n) => (typeof n === "number" ? n.toLocaleString() : n ?? "—");
const fmtPct = (n) => (typeof n === "number" ? `${n}%` : "—");

/* -------------------------------------------------------------------------- */
/* Reusable SaaS Sub-Components                                               */
/* -------------------------------------------------------------------------- */
function SummaryCard({
  icon: Icon,
  tone = "forest",
  label,
  title,
  value,
  valueClass = "text-slate-900",
  note,
  badge,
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
          className="mt-4 truncate text-[14px] font-semibold text-slate-700 tracking-tight"
          title={title}
        >
          {title}
        </p>

        {value !== undefined && value !== null && (
          <p
            className={`mt-1 text-[28px] font-bold tracking-tight tabular-nums leading-none ${valueClass}`}
          >
            {value}
          </p>
        )}
      </div>

      <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
        <span className="truncate">{note || "Active panel telemetry"}</span>
      </div>
    </div>
  );
}

function ChartTooltip({ active, payload, label, dark = false }) {
  if (!active || !payload?.length) return null;

  return (
    <div
      className={`rounded-2xl px-4 py-3 text-xs backdrop-blur-md min-w-[185px] ${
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
          Monthly
        </span>
      </div>
      <div className="space-y-1.5">
        {payload.map((entry) => {
          const val = entry.value;
          const formatted =
            entry.dataKey === "abnormal_rate_change_pct" && val > 0
              ? `+${val}%`
              : `${val}%`;
          return (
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
                    backgroundColor: entry.color || entry.stroke || entry.fill,
                  }}
                />
                {entry.name}
              </span>
              <span
                className={`font-semibold tabular-nums ${
                  dark ? "text-white" : "text-slate-900"
                }`}
              >
                {formatted}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RateCell({ value, max, barClass, textClass }) {
  const pct = Math.min(Math.max(((Number(value) || 0) / max) * 100, 0), 100);
  return (
    <div className="flex items-center justify-end gap-3">
      <div className="hidden h-2 w-24 overflow-hidden rounded-full bg-[#EDF3EF] md:block">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`w-14 text-right font-semibold tabular-nums ${textClass}`}>
        {fmtPct(value)}
      </span>
    </div>
  );
}

/**
 * Prevents Cumulative Layout Shift while DashboardContext initializes.
 */
function LabLoadingSkeleton() {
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
            className="h-40 rounded-2xl bg-white border border-emerald-950/[0.06]"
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
/* Lab Surveillance Page                                                      */
/* -------------------------------------------------------------------------- */
export default function LabSurveillance() {
  const { data } = useDashboard();

  const labData = data?.page_lab_surveillance;
  const summaryCards = labData?.summary_cards;
  const testBenchmarks = labData?.test_benchmarks || [];
  const monthlyTrends = labData?.monthly_trends || [];
  const labInsights = labData?.lab_insights || [];
  const testNames = data?.global_filters?.test_names || [];

  // Dynamically defaults to the first panel available in DashboardContext
  const [selectedTestState, setSelectedTestState] = useState("");
  const selectedTest =
    selectedTestState && testNames.includes(selectedTestState)
      ? selectedTestState
      : testNames[0] || "";

  // Interactive chart series toggles on the Dark Forest-Green hero chart
  const [visibleLines, setVisibleLines] = useState({
    abnormal_rate_pct: true,
    critical_rate_pct: true,
  });

  // Dynamic sorting for the Panel Benchmarks table
  const [sortConfig, setSortConfig] = useState({
    key: "weighted_abnormal_rate_pct",
    direction: "desc",
  });

  // Filtered monthly trends for the active diagnostic panel
  const filteredTrends = useMemo(
    () => monthlyTrends.filter((row) => row.test_name === selectedTest),
    [monthlyTrends, selectedTest]
  );

  // Month-over-month deltas excluding null baseline entries
  const deltaTrends = useMemo(
    () =>
      filteredTrends.filter(
        (row) =>
          row.abnormal_rate_change_pct !== null &&
          row.abnormal_rate_change_pct !== undefined
      ),
    [filteredTrends]
  );

  // Active panel benchmark record derived dynamically from test_benchmarks
  const activeBenchmark = useMemo(
    () => testBenchmarks.find((row) => row.test_name === selectedTest) || null,
    [testBenchmarks, selectedTest]
  );

  // Aggregate volume across all tracked panels
  const totalNetworkPanelTests = useMemo(
    () =>
      testBenchmarks.reduce((sum, row) => sum + (Number(row.total_tests) || 0), 0),
    [testBenchmarks]
  );

  // Dynamic peak abnormal month for the currently selected diagnostic panel
  const peakAbnormalMonth = useMemo(() => {
    if (!filteredTrends.length) return null;
    return filteredTrends.reduce((best, row) => {
      if (!best) return row;
      return (Number(row.abnormal_rate_pct) || 0) >
        (Number(best.abnormal_rate_pct) || 0)
        ? row
        : best;
    }, null);
  }, [filteredTrends]);

  // Dynamic peak critical month for the currently selected diagnostic panel
  const peakCriticalMonth = useMemo(() => {
    if (!filteredTrends.length) return null;
    return filteredTrends.reduce((best, row) => {
      if (!best) return row;
      return (Number(row.critical_rate_pct) || 0) >
        (Number(best.critical_rate_pct) || 0)
        ? row
        : best;
    }, null);
  }, [filteredTrends]);

  // Dynamic steepest upward MoM spike for the currently selected diagnostic panel
  const steepestSpikeMonth = useMemo(() => {
    if (!deltaTrends.length) return null;
    return deltaTrends.reduce((best, row) => {
      if (!best) return row;
      return (Number(row.abnormal_rate_change_pct) || -Infinity) >
        (Number(best.abnormal_rate_change_pct) || -Infinity)
        ? row
        : best;
    }, null);
  }, [deltaTrends]);

  // Dynamic peak absolute MoM shift for the MoM change chart header
  const selectedPeakDelta = useMemo(() => {
    if (!deltaTrends.length) return null;
    return deltaTrends.reduce((best, row) => {
      if (!best) return row;
      return Math.abs(row.abnormal_rate_change_pct) >
        Math.abs(best.abnormal_rate_change_pct)
        ? row
        : best;
    }, null);
  }, [deltaTrends]);

  // Latest monthly datapoint & share of network volume for the active panel
  const latestTrendPoint = useMemo(
    () => (filteredTrends.length ? filteredTrends[filteredTrends.length - 1] : null),
    [filteredTrends]
  );

  const activeVolumeSharePct = useMemo(() => {
    if (!activeBenchmark || !totalNetworkPanelTests) return null;
    return Number(
      ((Number(activeBenchmark.total_tests) / totalNetworkPanelTests) * 100).toFixed(1)
    );
  }, [activeBenchmark, totalNetworkPanelTests]);

  // Sorted benchmark rows
  const sortedBenchmarks = useMemo(() => {
    const rows = [...testBenchmarks];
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
  }, [testBenchmarks, sortConfig]);

  if (!summaryCards) {
    return <LabLoadingSkeleton />;
  }

  const maxAbn = Math.max(
    ...testBenchmarks.map((r) => Number(r.weighted_abnormal_rate_pct) || 0),
    0.0001
  );
  const maxCrit = Math.max(
    ...testBenchmarks.map((r) => Number(r.weighted_critical_rate_pct) || 0),
    0.0001
  );

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "desc" ? "asc" : "desc",
    }));
  };

  const toggleLine = (key) => {
    setVisibleLines((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!Object.values(next).some(Boolean)) return prev;
      return next;
    });
  };

  return (
    <div className="space-y-7 pb-4">
      {/* ------------------------------------------------------------------ */}
      {/* Page Header & Active Diagnostic Panel Dropdown                     */}
      {/* ------------------------------------------------------------------ */}
      <header className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[#0F5132] text-[11px] font-semibold tracking-wide uppercase mb-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            Lab Surveillance · Gold Mart
          </div>
          <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 leading-tight">
            Clinical Lab Surveillance
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 max-w-2xl">
            Monthly abnormal and critical rates across each diagnostic panel, with real-time month-over-month volatility tracking.
          </p>
        </div>

        {/* Right-Hand Controls: Gold Source Pill + Active Diagnostic Panel Selector */}
        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-[11.5px] font-mono font-medium text-slate-600 border border-emerald-950/[0.08] shadow-[0_1px_3px_rgba(10,54,34,0.02)] self-start sm:self-end sm:mb-0.5">
            <Database className="h-3.5 w-3.5 text-emerald-700" />
            lab_test_trends
          </span>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="panel-select"
              className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5"
            >
              <FlaskConical className="h-3.5 w-3.5 text-[#0F5132]" />
              Active Diagnostic Panel ({testNames.length})
            </label>
            <div className="relative">
              <select
                id="panel-select"
                value={selectedTest}
                onChange={(e) => setSelectedTestState(e.target.value)}
                className="w-full min-w-[16.5rem] appearance-none rounded-xl bg-white py-2.5 pl-4 pr-10 text-sm font-semibold text-slate-900 border border-emerald-950/[0.12] shadow-[0_2px_10px_rgba(10,54,34,0.04)] hover:border-[#0F5132]/40 focus:outline-none focus:border-[#0F5132] focus:ring-4 focus:ring-emerald-500/15 transition-all cursor-pointer"
              >
                {testNames.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0F5132]" />
            </div>
          </div>
        </div>
      </header>

      {/* ------------------------------------------------------------------ */}
      {/* Dynamic Summary Cards (All 4 sync live with Active Panel selector) */}
      {/* ------------------------------------------------------------------ */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={Activity}
          tone="amber"
          label="Highest abnormal rate"
          title={selectedTest}
          value={fmtPct(
            peakAbnormalMonth?.abnormal_rate_pct ??
              activeBenchmark?.weighted_abnormal_rate_pct
          )}
          valueClass="text-amber-700"
          badge={
            peakAbnormalMonth?.month_name && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold shrink-0 ${TONE.amber.pill}`}
              >
                {String(peakAbnormalMonth.month_name).slice(0, 3)}
              </span>
            )
          }
          note={
            activeBenchmark
              ? `Weighted avg ${fmtPct(activeBenchmark.weighted_abnormal_rate_pct)} · Peak in ${peakAbnormalMonth?.month_name || "period"}`
              : "Active panel peak"
          }
        />

        <SummaryCard
          icon={ShieldAlert}
          tone="rose"
          label="Highest critical rate"
          title={selectedTest}
          value={fmtPct(
            peakCriticalMonth?.critical_rate_pct ??
              activeBenchmark?.weighted_critical_rate_pct
          )}
          valueClass="text-rose-600"
          badge={
            peakCriticalMonth?.month_name && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold shrink-0 ${TONE.rose.pill}`}
              >
                {String(peakCriticalMonth.month_name).slice(0, 3)}
              </span>
            )
          }
          note={
            activeBenchmark
              ? `Weighted avg ${fmtPct(activeBenchmark.weighted_critical_rate_pct)} · Peak in ${peakCriticalMonth?.month_name || "period"}`
              : "Highest clinical alert share"
          }
        />

        <SummaryCard
          icon={TrendingUp}
          tone="forest"
          label="Steepest MoM spike"
          title={selectedTest}
          value={
            steepestSpikeMonth
              ? `${steepestSpikeMonth.abnormal_rate_change_pct > 0 ? "+" : ""}${steepestSpikeMonth.abnormal_rate_change_pct}%`
              : "—"
          }
          valueClass={
            steepestSpikeMonth?.abnormal_rate_change_pct > 0
              ? "text-[#0F5132]"
              : "text-emerald-700"
          }
          badge={
            steepestSpikeMonth?.month_name && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold shrink-0 ${TONE.forest.pill}`}
              >
                {String(steepestSpikeMonth.month_name).slice(0, 3)}
              </span>
            )
          }
          note={
            steepestSpikeMonth
              ? `Recorded in ${steepestSpikeMonth.month_name} · ${activeBenchmark?.spike_months_count ?? 0} spike mo.`
              : "No monthly delta recorded"
          }
        />

        <SummaryCard
          icon={Layers}
          tone="emerald"
          label="Panel volume"
          title={`${fmt(summaryCards.total_test_types)} panels tracked`}
          value={fmt(activeBenchmark?.total_tests ?? totalNetworkPanelTests)}
          valueClass="text-slate-900"
          badge={
            activeVolumeSharePct !== null && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums shrink-0 ${TONE.emerald.pill}`}
              >
                {activeVolumeSharePct}% share
              </span>
            )
          }
          note={
            activeBenchmark
              ? `of ${fmt(totalNetworkPanelTests)} total · ±${activeBenchmark.avg_abs_mom_volatility_pct}% vol.`
              : `${filteredTrends.length}-month longitudinal window`
          }
        />
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Primary Surveillance Charts Row                                    */}
      {/* ------------------------------------------------------------------ */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* DARK FOREST-GREEN HERO CARD: Clean Executive Layout (No BG Rings) */}
        <div className="lg:col-span-3 rounded-3xl bg-gradient-to-b from-[#0D3824] via-[#0A2D1D] to-[#072115] p-6 sm:p-7 text-white shadow-[0_18px_42px_-12px_rgba(7,33,21,0.38)] border border-emerald-400/15 flex flex-col justify-between">
          {/* Top Header & Segmented Series Toggles */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-[10.5px] font-mono font-semibold uppercase tracking-[0.14em] text-emerald-300/85">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Longitudinal Acuity Telemetry
              </div>
              <h3 className="mt-1.5 text-xl font-bold tracking-tight text-white">
                Abnormal and critical rate
              </h3>
              <p className="mt-1 text-sm text-emerald-100/70">
                {selectedTest} · Share of monthly processed tests
              </p>
            </div>

            {/* Sleek Segmented Control for Chart Series */}
            <div className="inline-flex items-center gap-1 rounded-xl bg-black/25 p-1 border border-white/[0.08] self-start">
              {[
                {
                  key: "abnormal_rate_pct",
                  label: "Abnormal",
                  color: "#FBBF24",
                },
                {
                  key: "critical_rate_pct",
                  label: "Critical",
                  color: "#FB7185",
                },
              ].map((series) => {
                const active = visibleLines[series.key];
                return (
                  <button
                    key={series.key}
                    type="button"
                    onClick={() => toggleLine(series.key)}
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

          {/* Inline Executive Metric Strip (Updates live with selectedTest) */}
          <div className="mt-5 grid grid-cols-3 divide-x divide-white/[0.08] rounded-2xl bg-white/[0.04] border border-white/[0.08] px-2 py-3">
            <div className="px-3">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-100/65">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                Weighted abnormal
              </span>
              <p className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-white tabular-nums">
                {fmtPct(activeBenchmark?.weighted_abnormal_rate_pct)}
              </p>
            </div>

            <div className="px-3">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-100/65">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                Weighted critical
              </span>
              <p className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-white tabular-nums">
                {fmtPct(activeBenchmark?.weighted_critical_rate_pct)}
              </p>
            </div>

            <div className="px-3">
              <span className="block text-[11px] font-medium text-emerald-100/65 truncate">
                Latest ({latestTrendPoint?.month_name ? String(latestTrendPoint.month_name).slice(0, 3) : "—"})
              </span>
              <p className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-emerald-300 tabular-nums">
                {fmtPct(latestTrendPoint?.abnormal_rate_pct)}
                <span className="ml-1.5 text-xs font-medium text-emerald-100/55">
                  / {fmtPct(latestTrendPoint?.critical_rate_pct)}
                </span>
              </p>
            </div>
          </div>

          {/* Smooth Gradient Area Chart */}
          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={filteredTrends}
                margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="caresync-abn-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FBBF24" stopOpacity={0.24} />
                    <stop offset="100%" stopColor="#FBBF24" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="caresync-crit-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FB7185" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#FB7185" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  vertical={false}
                  stroke="rgba(255, 255, 255, 0.08)"
                  strokeDasharray="3 6"
                />
                <XAxis
                  dataKey="month_name"
                  tickFormatter={(v) => String(v || "").slice(0, 3)}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#9ED9BE", fontWeight: 500 }}
                  dy={10}
                />
                <YAxis
                  unit="%"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#9ED9BE" }}
                />
                <Tooltip
                  content={<ChartTooltip dark />}
                  cursor={{
                    stroke: "rgba(158, 217, 190, 0.28)",
                    strokeWidth: 1,
                    strokeDasharray: "3 3",
                  }}
                />

                {visibleLines.abnormal_rate_pct && (
                  <Area
                    type="monotone"
                    dataKey="abnormal_rate_pct"
                    name="Abnormal rate"
                    stroke="#FBBF24"
                    strokeWidth={2.75}
                    fill="url(#caresync-abn-fill)"
                    dot={{
                      r: 4,
                      fill: "#0A2D1D",
                      stroke: "#FBBF24",
                      strokeWidth: 2.25,
                    }}
                    activeDot={{
                      r: 6,
                      fill: "#FBBF24",
                      stroke: "#FFFFFF",
                      strokeWidth: 2,
                    }}
                  />
                )}

                {visibleLines.critical_rate_pct && (
                  <Area
                    type="monotone"
                    dataKey="critical_rate_pct"
                    name="Critical rate"
                    stroke="#FB7185"
                    strokeWidth={2.75}
                    fill="url(#caresync-crit-fill)"
                    dot={{
                      r: 4,
                      fill: "#0A2D1D",
                      stroke: "#FB7185",
                      strokeWidth: 2.25,
                    }}
                    activeDot={{
                      r: 6,
                      fill: "#FB7185",
                      stroke: "#FFFFFF",
                      strokeWidth: 2,
                    }}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* WHITE SAAS CARD: Month-over-Month Change Bars */}
        <div className="lg:col-span-2 rounded-3xl bg-white p-6 border border-emerald-950/[0.07] shadow-[0_2px_14px_rgba(10,54,34,0.03)] flex flex-col justify-between">
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold tracking-tight text-slate-900">
                  Month-over-month change
                </h3>
                <p className="mt-0.5 text-sm text-slate-500">
                  Abnormal rate shift · {selectedTest}
                </p>
              </div>

              {selectedPeakDelta && (
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums shrink-0 ${
                    selectedPeakDelta.abnormal_rate_change_pct > 0
                      ? TONE.amber.pill
                      : TONE.forest.pill
                  }`}
                >
                  Peak {String(selectedPeakDelta.month_name).slice(0, 3)}:{" "}
                  {selectedPeakDelta.abnormal_rate_change_pct > 0 ? "+" : ""}
                  {selectedPeakDelta.abnormal_rate_change_pct}%
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                Increase (spike)
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0F5132]" />
                Improvement
              </span>
              {activeBenchmark && (
                <span className="ml-auto font-mono text-[11px] text-slate-500 tabular-nums">
                  Avg ±{activeBenchmark.avg_abs_mom_volatility_pct}%
                </span>
              )}
            </div>
          </div>

          <div className="mt-5 h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={deltaTrends}
                margin={{ top: 10, right: 6, left: -8, bottom: 0 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="#E5ECE8"
                  strokeDasharray="4 4"
                />
                <XAxis
                  dataKey="month_name"
                  tickFormatter={(v) => String(v || "").slice(0, 3)}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#64748B", fontWeight: 500 }}
                  dy={10}
                />
                <YAxis
                  unit="%"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#64748B" }}
                />
                <Tooltip
                  content={<ChartTooltip />}
                  cursor={{ fill: "rgba(15, 81, 50, 0.05)", radius: 8 }}
                />
                <ReferenceLine y={0} stroke="#94A3B8" strokeWidth={1.2} />
                <Bar
                  dataKey="abnormal_rate_change_pct"
                  name="MoM change"
                  radius={[6, 6, 6, 6]}
                  maxBarSize={28}
                >
                  {deltaTrends.map((entry, idx) => (
                    <Cell
                      key={entry.month_name || idx}
                      fill={
                        entry.abnormal_rate_change_pct > 0 ? "#F59E0B" : "#0F5132"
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
      {/* Gold-Layer Lab Insights                                            */}
      {/* ------------------------------------------------------------------ */}
      {labInsights.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#0F5132]" />
            <h3 className="text-lg font-bold tracking-tight text-slate-900">
              Diagnostic surveillance highlights
            </h3>
            <span className="rounded-full bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 text-[11px] font-semibold text-[#0F5132] tabular-nums">
              {labInsights.length}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {labInsights.map((ins, i) => (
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
      {/* Interactive Panel Benchmarks Table                                 */}
      {/* ------------------------------------------------------------------ */}
      <section className="overflow-hidden rounded-3xl bg-white border border-emerald-950/[0.07] shadow-[0_2px_14px_rgba(10,54,34,0.03)]">
        <div className="flex flex-col gap-2 px-6 py-5 sm:flex-row sm:items-center sm:justify-between border-b border-emerald-950/[0.06]">
          <div>
            <h3 className="text-lg font-bold tracking-tight text-slate-900">
              Panel benchmarks
            </h3>
            <p className="text-sm text-slate-500">
              Click any panel row to synchronize the longitudinal charts above, or click column headers to sort.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#F5F9F6] border border-emerald-900/10 px-3 py-1.5 text-xs font-semibold text-[#0F5132] self-start sm:self-auto">
            <span className="h-2 w-2 rounded-full bg-[#0F5132]" />
            Inspecting: {selectedTest}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-emerald-950/[0.06] bg-[#F7FAF8] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {[
                  { key: "test_name", label: "Test panel", align: "left", pad: "px-6" },
                  { key: "total_tests", label: "Total tests", align: "right", pad: "px-4" },
                  {
                    key: "weighted_abnormal_rate_pct",
                    label: "Abnormal rate",
                    align: "right",
                    pad: "px-4",
                  },
                  {
                    key: "weighted_critical_rate_pct",
                    label: "Critical rate",
                    align: "right",
                    pad: "px-4",
                  },
                  {
                    key: "avg_abs_mom_volatility_pct",
                    label: "Avg MoM volatility",
                    align: "right",
                    pad: "px-4",
                  },
                  {
                    key: "spike_months_count",
                    label: "Spike months",
                    align: "right",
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
              {sortedBenchmarks.map((row) => {
                const active = row.test_name === selectedTest;
                return (
                  <tr
                    key={row.test_name}
                    onClick={() => setSelectedTestState(row.test_name)}
                    className={`cursor-pointer transition-colors ${
                      active
                        ? "bg-emerald-50/75"
                        : "hover:bg-[#F8FBF9]"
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
                        <span>{row.test_name}</span>
                        {active && (
                          <span className="hidden sm:inline-flex rounded-full bg-white border border-emerald-200 px-2 py-0.5 text-[10px] font-mono font-semibold text-[#0F5132]">
                            ACTIVE
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right font-medium tabular-nums text-slate-700">
                      {fmt(row.total_tests)}
                    </td>
                    <td className="px-4 py-4">
                      <RateCell
                        value={row.weighted_abnormal_rate_pct}
                        max={maxAbn}
                        barClass="bg-amber-500"
                        textClass="text-amber-700"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <RateCell
                        value={row.weighted_critical_rate_pct}
                        max={maxCrit}
                        barClass="bg-rose-500"
                        textClass="text-rose-600"
                      />
                    </td>
                    <td className="px-4 py-4 text-right font-medium tabular-nums text-slate-700">
                      ±{row.avg_abs_mom_volatility_pct}%
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span
                        className={`inline-flex min-w-[2.1rem] justify-center rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${
                          row.spike_months_count > 0
                            ? TONE.amber.pill
                            : TONE.forest.pill
                        }`}
                      >
                        {row.spike_months_count}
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