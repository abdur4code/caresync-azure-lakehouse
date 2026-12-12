import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  AreaChart,
  Area,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  AlertTriangle,
  CheckCircle2,
  ArrowUpRight,
  FlaskConical,
  Activity,
  ShieldAlert,
  Users,
  CalendarClock,
  Stethoscope,
  TrendingUp,
  TrendingDown,
  Database,
  Sun,
  Moon,
  Sparkles,
  Building2,
} from "lucide-react";
import { useDashboard } from "../context/DashboardContext";

/* -------------------------------------------------------------------------- */
/* White & Forest-Green Enterprise Design Tokens                              */
/* -------------------------------------------------------------------------- */
const TONE = {
  forest: {
    chip: "bg-emerald-50 text-[#0F5132] border border-emerald-200/70",
    pill: "bg-emerald-50 text-[#0A3622] border border-emerald-200/80",
    hex: "#0F5132",
    bar: "bg-[#0F5132]",
  },
  emerald: {
    chip: "bg-emerald-50 text-emerald-700 border border-emerald-200/70",
    pill: "bg-emerald-50 text-emerald-800 border border-emerald-200/80",
    hex: "#10B981",
    bar: "bg-emerald-600",
  },
  amber: {
    chip: "bg-amber-50 text-amber-700 border border-amber-200/70",
    pill: "bg-amber-50 text-amber-800 border border-amber-200/80",
    hex: "#D97706",
    bar: "bg-amber-500",
  },
  rose: {
    chip: "bg-rose-50 text-rose-700 border border-rose-200/70",
    pill: "bg-rose-50 text-rose-800 border border-rose-200/80",
    hex: "#E11D48",
    bar: "bg-rose-500",
  },
  slate: {
    chip: "bg-[#F3F6F4] text-slate-700 border border-emerald-950/[0.08]",
    pill: "bg-[#F3F6F4] text-slate-700 border border-emerald-950/[0.08]",
    hex: "#475569",
    bar: "bg-slate-600",
  },
};

const DATA_SOURCES = [
  "lab_test_trends",
  "hospital_daily_summary",
  "patient_360",
];

/* -------------------------------------------------------------------------- */
/* Formatting & Dynamic Trend Helpers                                         */
/* -------------------------------------------------------------------------- */
const fmt = (n) => (typeof n === "number" ? n.toLocaleString() : n ?? "—");

const fmtPct = (n) => (typeof n === "number" ? `${n}%` : "—");

/**
 * Computes the latest period-over-period delta directly from `quarterly_pulse`
 * so KPI trend badges stay 100% dynamic with DashboardContext data.
 */
function getLatestDelta(series, key) {
  if (!Array.isArray(series) || series.length < 2) return null;
  const prev = series[series.length - 2];
  const curr = series[series.length - 1];
  const prevVal = Number(prev?.[key]);
  const currVal = Number(curr?.[key]);

  if (!Number.isFinite(prevVal) || !Number.isFinite(currVal)) return null;

  const diff = Number((currVal - prevVal).toFixed(2));
  const pctChange =
    prevVal !== 0 ? Number((((currVal - prevVal) / Math.abs(prevVal)) * 100).toFixed(1)) : null;

  return {
    diff,
    pctChange,
    prevLabel: prev.quarter_name,
    currLabel: curr.quarter_name,
  };
}

/**
 * Normalizes executive insight severity into clean visual categories.
 */
function classifySeverity(severity) {
  const s = String(severity || "").toLowerCase();
  if (s === "positive") return "positive";
  if (s === "critical" || s === "high") return "critical";
  return "watch";
}

/* -------------------------------------------------------------------------- */
/* Reusable SaaS Sub-Components                                               */
/* -------------------------------------------------------------------------- */
function Sparkline({ data, dataKey, color, id, dark = false }) {
  if (!Array.isArray(data) || data.length === 0) return null;

  return (
    <div className="h-12 -mx-1 mt-3">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 4, right: 2, left: 2, bottom: 0 }}>
          <defs>
            <linearGradient id={`caresync-spark-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={dark ? 0.35 : 0.22} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={2.2}
            fill={`url(#caresync-spark-${id})`}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function KpiCard({ icon: Icon, tone = "forest", label, value, sub, badge, children }) {
  const t = TONE[tone] || TONE.forest;

  return (
    <div className="group rounded-2xl bg-white p-5 border border-emerald-950/[0.07] shadow-[0_2px_12px_rgba(10,54,34,0.03)] hover:border-emerald-900/15 hover:shadow-[0_8px_24px_rgba(10,54,34,0.06)] transition-all duration-200 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3">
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

        <p className="mt-4 text-[30px] font-bold tracking-tight text-slate-900 tabular-nums leading-none">
          {value}
        </p>
        <p className="mt-2 text-xs text-slate-500 leading-relaxed">{sub}</p>
      </div>

      <div>{children}</div>
    </div>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-2xl bg-white/95 backdrop-blur-md px-4 py-3 text-xs shadow-[0_12px_32px_rgba(10,54,34,0.12)] border border-emerald-950/[0.08] min-w-[190px]">
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
        <span className="font-bold text-slate-900">{label}</span>
        <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
          Gold Mart
        </span>
      </div>
      <div className="space-y-1.5">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-6">
            <span className="flex items-center gap-2 text-slate-600">
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || entry.stroke }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {entry.dataKey === "total_tests" ? fmt(entry.value) : `${entry.value}%`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Clean loading skeleton preventing Cumulative Layout Shift while context loads.
 */
function ExecutiveLoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <div className="h-7 w-80 rounded-lg bg-emerald-950/[0.07]" />
          <div className="h-4 w-96 max-w-full rounded bg-emerald-950/[0.05]" />
        </div>
        <div className="flex gap-2">
          <div className="h-8 w-28 rounded-full bg-white border border-emerald-950/[0.06]" />
          <div className="h-8 w-36 rounded-full bg-white border border-emerald-950/[0.06]" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className={`h-44 rounded-2xl border border-emerald-950/[0.06] ${
              idx === 0 ? "bg-[#0F4C32]/15" : "bg-white"
            }`}
          />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 h-96 rounded-3xl bg-white border border-emerald-950/[0.06]" />
        <div className="h-96 rounded-3xl bg-white border border-emerald-950/[0.06]" />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Executive Overview Page                                                    */
/* -------------------------------------------------------------------------- */
export default function ExecutiveOverview() {
  const { data } = useDashboard();

  // Interactive chart series toggles & executive insight filter (pure UI state over live context data)
  const [visibleSeries, setVisibleSeries] = useState({
    total_tests: true,
    weighted_abnormal_rate_pct: true,
    weighted_critical_rate_pct: true,
  });
  const [insightFilter, setInsightFilter] = useState("all");

  const overview = data?.page_executive_overview;
  const ops = data?.page_hospital_operations;

  const kpis = overview?.kpis;
  const quarterlyPulse = overview?.quarterly_pulse || [];
  const executiveInsights = overview?.executive_insights || [];
  const weekdayVsWeekend = ops?.weekday_vs_weekend || [];

  // Dynamic quarter-over-quarter trend deltas derived directly from quarterly_pulse
  const testsDelta = useMemo(
    () => getLatestDelta(quarterlyPulse, "total_tests"),
    [quarterlyPulse]
  );
  const abnormalDelta = useMemo(
    () => getLatestDelta(quarterlyPulse, "weighted_abnormal_rate_pct"),
    [quarterlyPulse]
  );
  const criticalDelta = useMemo(
    () => getLatestDelta(quarterlyPulse, "weighted_critical_rate_pct"),
    [quarterlyPulse]
  );

  // Dynamic period span & peak volume quarter derived from quarterly_pulse
  const periodSummary = useMemo(() => {
    if (!quarterlyPulse.length) {
      return { rangeLabel: "Quarterly breakdown", peakQuarter: null };
    }
    const first = quarterlyPulse[0]?.quarter_name;
    const last = quarterlyPulse[quarterlyPulse.length - 1]?.quarter_name;
    const rangeLabel =
      quarterlyPulse.length > 1 && first && last ? `${first} – ${last}` : first || "Quarterly breakdown";

    const peakQuarter = quarterlyPulse.reduce(
      (best, row) => (!best || (row.total_tests ?? 0) > (best.total_tests ?? 0) ? row : best),
      null
    );

    return { rangeLabel, peakQuarter };
  }, [quarterlyPulse]);

  // Dynamic insight severity counts & filtered list
  const insightCounts = useMemo(() => {
    const counts = { all: executiveInsights.length, critical: 0, watch: 0, positive: 0 };
    executiveInsights.forEach((ins) => {
      const bucket = classifySeverity(ins.severity);
      counts[bucket] += 1;
    });
    return counts;
  }, [executiveInsights]);

  const filteredInsights = useMemo(() => {
    if (insightFilter === "all") return executiveInsights;
    return executiveInsights.filter((ins) => classifySeverity(ins.severity) === insightFilter);
  }, [executiveInsights, insightFilter]);

  // Graceful skeleton while DashboardContext fetches data
  if (!kpis) {
    return <ExecutiveLoadingSkeleton />;
  }

  const gap = kpis.weekend_vs_weekday_abnormal_gap_pct ?? 0;
  const gapUp = gap > 0;

  const weekday =
    weekdayVsWeekend.find((r) => /weekday/i.test(r.day_type)) || weekdayVsWeekend[0];
  const weekend =
    weekdayVsWeekend.find((r) => /weekend/i.test(r.day_type)) || weekdayVsWeekend[1];

  const maxAbn = Math.max(
    ...weekdayVsWeekend.map((r) => Number(r.weighted_abnormal_rate_pct) || 0),
    0.0001
  );

  const highRiskPct = Math.min(Math.max(Number(kpis.high_risk_patient_pct) || 0, 0), 100);
  const standardRiskPct = Number((100 - highRiskPct).toFixed(1));

  const toggleSeries = (key) => {
    setVisibleSeries((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      // Ensure at least one series stays active on the chart
      if (!Object.values(next).some(Boolean)) return prev;
      return next;
    });
  };

  return (
    <div className="space-y-7 pb-4">
      {/* ------------------------------------------------------------------ */}
      {/* Page Header & Active Gold Mart Lineage Pills                       */}
      {/* ------------------------------------------------------------------ */}
      <header className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[#0F5132] text-[11px] font-semibold tracking-wide uppercase mb-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            Executive Gold Summary
          </div>
          <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 leading-tight">
            Clinical &amp; Operational Overview
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 max-w-2xl">
            Unified telemetry across network diagnostics, hospital operations, and tokenized patient risk profiles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {DATA_SOURCES.map((src) => (
            <span
              key={src}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11.5px] font-mono font-medium text-slate-600 border border-emerald-950/[0.08] shadow-[0_1px_3px_rgba(10,54,34,0.02)]"
            >
              <Database className="h-3.5 w-3.5 text-emerald-700" />
              {src}
            </span>
          ))}
        </div>
      </header>

      {/* ------------------------------------------------------------------ */}
      {/* Dynamic KPI Grid (1 Signature Forest Hero Card + 5 White SaaS Cards)*/}
      {/* ------------------------------------------------------------------ */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {/* 1. Signature Deep Forest-Green Hero Card: Lab Tests Processed */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0A3622] via-[#0F4C32] to-[#082A1B] p-5 text-white shadow-[0_10px_28px_rgba(10,54,34,0.16)] flex flex-col justify-between">
          {/* Subtle decorative concentric arcs matching sidebar governance card */}
          <svg
            className="absolute -right-8 -top-8 w-44 h-44 text-emerald-300/10 pointer-events-none"
            viewBox="0 0 160 160"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="80" cy="80" r="32" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="80" cy="80" r="52" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="80" cy="80" r="72" stroke="currentColor" strokeWidth="1.2" />
          </svg>

          <div className="relative z-10">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/12 border border-white/15 text-emerald-200 backdrop-blur-sm">
                  <FlaskConical className="h-[18px] w-[18px]" strokeWidth={2} />
                </span>
                <p className="text-[13px] font-semibold text-emerald-50/90 leading-snug">
                  Lab tests processed
                </p>
              </div>

              {testsDelta?.pctChange != null && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/12 border border-emerald-300/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 tabular-nums shrink-0">
                  {testsDelta.pctChange >= 0 ? (
                    <TrendingUp className="h-3 w-3 text-emerald-300" />
                  ) : (
                    <TrendingDown className="h-3 w-3 text-amber-300" />
                  )}
                  {testsDelta.pctChange >= 0 ? "+" : ""}
                  {testsDelta.pctChange}% vs {testsDelta.prevLabel}
                </span>
              )}
            </div>

            <p className="mt-4 text-[32px] font-bold tracking-tight text-white tabular-nums leading-none">
              {fmt(kpis.total_lab_tests)}
            </p>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-emerald-100/80">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                <strong className="font-semibold text-white tabular-nums">
                  {fmt(kpis.total_abnormal_tests)}
                </strong>{" "}
                abnormal
              </span>
              <span className="text-emerald-200/40">·</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-300" />
                <strong className="font-semibold text-white tabular-nums">
                  {fmt(kpis.total_critical_tests)}
                </strong>{" "}
                critical
              </span>
            </div>
          </div>

          <div className="relative z-10">
            <Sparkline
              data={quarterlyPulse}
              dataKey="total_tests"
              color="#6EE7B7"
              id="hero-tests"
              dark
            />
          </div>
        </div>

        {/* 2. Weighted Abnormal Rate */}
        <KpiCard
          icon={Activity}
          tone="amber"
          label="Weighted abnormal rate"
          value={fmtPct(kpis.weighted_abnormal_rate_pct)}
          sub="Weighted across all active diagnostic panels"
          badge={
            abnormalDelta && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums shrink-0 ${
                  abnormalDelta.diff > 0 ? TONE.amber.pill : TONE.emerald.pill
                }`}
              >
                {abnormalDelta.diff > 0 ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {abnormalDelta.diff > 0 ? "+" : ""}
                {abnormalDelta.diff}% vs {abnormalDelta.prevLabel}
              </span>
            )
          }
        >
          <Sparkline
            data={quarterlyPulse}
            dataKey="weighted_abnormal_rate_pct"
            color={TONE.amber.hex}
            id="abnormal-rate"
          />
        </KpiCard>

        {/* 3. Weighted Critical Rate */}
        <KpiCard
          icon={ShieldAlert}
          tone="rose"
          label="Weighted critical rate"
          value={fmtPct(kpis.weighted_critical_rate_pct)}
          sub="Share of tests triggering an immediate clinical alert"
          badge={
            criticalDelta && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums shrink-0 ${
                  criticalDelta.diff > 0 ? TONE.rose.pill : TONE.emerald.pill
                }`}
              >
                {criticalDelta.diff > 0 ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {criticalDelta.diff > 0 ? "+" : ""}
                {criticalDelta.diff}% vs {criticalDelta.prevLabel}
              </span>
            )
          }
        >
          <Sparkline
            data={quarterlyPulse}
            dataKey="weighted_critical_rate_pct"
            color={TONE.rose.hex}
            id="critical-rate"
          />
        </KpiCard>

        {/* 4. Patients Profiled */}
        <KpiCard
          icon={Users}
          tone="forest"
          label="Patients profiled"
          value={fmt(kpis.total_patients_profiled)}
          sub={`${fmt(kpis.high_risk_patient_count)} flagged high-risk across Patient 360`}
          badge={
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums shrink-0 ${TONE.forest.pill}`}>
              {fmtPct(kpis.high_risk_patient_pct)} high-risk
            </span>
          }
        >
          <div className="mt-4 pt-3 border-t border-slate-100">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EEF3F0] flex">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0A3622] to-[#10B981] transition-all duration-500"
                style={{ width: `${highRiskPct}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
              <span className="font-medium text-[#0F5132]">{highRiskPct}% High-risk</span>
              <span>{standardRiskPct}% Standard</span>
            </div>
          </div>
        </KpiCard>

        {/* 5. Weekend Abnormal Rate Gap */}
        <KpiCard
          icon={CalendarClock}
          tone="slate"
          label="Weekend abnormal rate gap"
          value={`${gapUp ? "+" : ""}${gap}%`}
          sub="Variance between weekend and weekday abnormal rates"
          badge={
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shrink-0 ${
                gapUp ? TONE.rose.pill : TONE.emerald.pill
              }`}
            >
              {gapUp ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              {gapUp ? "Higher weekends" : "Lower weekends"}
            </span>
          }
        >
          <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl bg-[#F6F9F7] border border-emerald-950/[0.05] px-3 py-2.5">
              <span className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <Sun className="h-3 w-3 text-amber-500" />
                Weekday
              </span>
              <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                {fmtPct(weekday?.weighted_abnormal_rate_pct)}
              </p>
            </div>
            <div className="rounded-xl bg-[#F6F9F7] border border-emerald-950/[0.05] px-3 py-2.5">
              <span className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <Moon className="h-3 w-3 text-[#0F5132]" />
                Weekend
              </span>
              <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                {fmtPct(weekend?.weighted_abnormal_rate_pct)}
              </p>
            </div>
          </div>
        </KpiCard>

        {/* 6. Avg Tests per Active Doctor */}
        <KpiCard
          icon={Stethoscope}
          tone="emerald"
          label="Avg tests per active doctor"
          value={fmt(kpis.avg_tests_per_active_doctor)}
          sub={`Active clinical load across ${fmt(kpis.total_hospitals_active)} hospitals`}
          badge={
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 text-[11px] font-semibold text-[#0F5132] shrink-0">
              <Building2 className="h-3 w-3" />
              {fmt(kpis.total_hospitals_active)} sites
            </span>
          }
        >
          <div className="mt-4 flex items-center justify-between gap-2 rounded-xl bg-[#F6F9F7] border border-emerald-950/[0.05] px-3.5 py-2.5 text-xs">
            <span className="flex items-center gap-2 text-slate-600 font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
              </span>
              Network reporting active
            </span>
            <span className="font-mono text-[11px] font-semibold text-[#0F5132] tabular-nums">
              {fmt(kpis.total_hospitals_active)} / {fmt(kpis.total_hospitals_active)}
            </span>
          </div>
        </KpiCard>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Main Analytics Row: Quarterly Pulse Composed Chart + Day-Type Split */}
      {/* ------------------------------------------------------------------ */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Crisp White SaaS Analytics Panel with Forest-Green Gradient Bars */}
        <div className="lg:col-span-2 rounded-3xl bg-white p-6 border border-emerald-950/[0.07] shadow-[0_2px_14px_rgba(10,54,34,0.03)] flex flex-col">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-lg font-bold tracking-tight text-slate-900">
                  Quarterly diagnostic volume &amp; acuity
                </h3>
                {periodSummary.peakQuarter && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F5132] tabular-nums">
                    Peak {periodSummary.peakQuarter.quarter_name}:{" "}
                    {fmt(periodSummary.peakQuarter.total_tests)}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-slate-500">
                {periodSummary.rangeLabel} · Live trend across all lab test panels
              </p>
            </div>

            {/* Interactive Series Toggle Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { key: "total_tests", label: "Total tests", color: "#0F5132" },
                { key: "weighted_abnormal_rate_pct", label: "Abnormal %", color: "#D97706" },
                { key: "weighted_critical_rate_pct", label: "Critical %", color: "#E11D48" },
              ].map((series) => {
                const active = visibleSeries[series.key];
                return (
                  <button
                    key={series.key}
                    type="button"
                    onClick={() => toggleSeries(series.key)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all border ${
                      active
                        ? "bg-[#F6F9F7] text-slate-800 border-emerald-950/15 shadow-xs"
                        : "bg-white text-slate-400 border-slate-200/80 opacity-60 hover:opacity-90"
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: series.color }}
                    />
                    {series.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={quarterlyPulse}
                margin={{ top: 10, right: 6, left: -8, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="caresync-forest-bar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0F5132" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#10B981" stopOpacity={0.68} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  stroke="#E5ECE8"
                  strokeDasharray="4 4"
                />
                <XAxis
                  dataKey="quarter_name"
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
                  tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : v)}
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
                  content={<ChartTooltip />}
                  cursor={{ fill: "rgba(15, 81, 50, 0.05)", radius: 10 }}
                />

                {visibleSeries.total_tests && (
                  <Bar
                    yAxisId="left"
                    dataKey="total_tests"
                    name="Total tests"
                    fill="url(#caresync-forest-bar)"
                    radius={[10, 10, 4, 4]}
                    maxBarSize={54}
                  />
                )}

                {visibleSeries.weighted_abnormal_rate_pct && (
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="weighted_abnormal_rate_pct"
                    name="Abnormal rate"
                    stroke="#D97706"
                    strokeWidth={2.75}
                    dot={{ r: 4.5, fill: "#FFFFFF", stroke: "#D97706", strokeWidth: 2.5 }}
                    activeDot={{ r: 6.5, fill: "#D97706", stroke: "#FFFFFF", strokeWidth: 2 }}
                  />
                )}

                {visibleSeries.weighted_critical_rate_pct && (
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="weighted_critical_rate_pct"
                    name="Critical rate"
                    stroke="#E11D48"
                    strokeWidth={2.75}
                    dot={{ r: 4.5, fill: "#FFFFFF", stroke: "#E11D48", strokeWidth: 2.5 }}
                    activeDot={{ r: 6.5, fill: "#E11D48", stroke: "#FFFFFF", strokeWidth: 2 }}
                  />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekday vs. Weekend Operational Acuity Card */}
        <div className="rounded-3xl bg-white p-6 border border-emerald-950/[0.07] shadow-[0_2px_14px_rgba(10,54,34,0.03)] flex flex-col">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold tracking-tight text-slate-900">
                Weekday vs. weekend
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Acuity &amp; staffing from daily summaries
              </p>
            </div>
          </div>

          <div className="mt-5 flex-1 flex flex-col justify-between gap-4">
            {weekdayVsWeekend.map((row) => {
              const isWeekend = /weekend/i.test(row.day_type);
              const Icon = isWeekend ? Moon : Sun;
              const abnWidth = Math.min(
                ((Number(row.weighted_abnormal_rate_pct) || 0) / maxAbn) * 100,
                100
              );

              return (
                <div
                  key={row.day_type}
                  className={`rounded-2xl p-4 border transition-colors ${
                    isWeekend
                      ? "bg-emerald-50/40 border-emerald-900/[0.09]"
                      : "bg-[#F7FAF8] border-emerald-950/[0.06]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2.5 text-sm font-bold text-slate-900">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                          isWeekend
                            ? "bg-[#0F5132] text-emerald-100 shadow-sm"
                            : "bg-white text-amber-600 border border-emerald-950/[0.08]"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      {row.day_type}
                    </span>

                    <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 border border-emerald-950/[0.08] tabular-nums">
                      {fmt(row.avg_active_doctors)} avg doctors
                    </span>
                  </div>

                  {/* Dynamic Abnormal Rate Progress Bar */}
                  <div className="mt-4">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-slate-500 font-medium">Abnormal rate</span>
                      <span className="text-sm font-bold text-slate-900 tabular-nums">
                        {fmtPct(row.weighted_abnormal_rate_pct)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white border border-emerald-950/[0.07]">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isWeekend
                            ? "bg-gradient-to-r from-[#0A3622] to-[#10B981]"
                            : "bg-gradient-to-r from-emerald-700 to-emerald-400"
                        }`}
                        style={{ width: `${abnWidth}%` }}
                      />
                    </div>
                  </div>

                  {/* 3-Column Operational Metrics */}
                  <div className="mt-4 pt-3 border-t border-emerald-950/[0.06] grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="block text-[11px] text-slate-500">Critical</span>
                      <span className="mt-0.5 block text-sm font-bold text-rose-600 tabular-nums">
                        {fmtPct(row.weighted_critical_rate_pct)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-slate-500">Daily tests</span>
                      <span className="mt-0.5 block text-sm font-bold text-slate-900 tabular-nums">
                        {fmt(row.avg_daily_tests)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-slate-500">Per doctor</span>
                      <span className="mt-0.5 block text-sm font-bold text-slate-900 tabular-nums">
                        {fmt(row.tests_per_doctor)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Executive Gold-Layer Insights with Live Severity Filter            */}
      {/* ------------------------------------------------------------------ */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#0F5132]" />
              <h3 className="text-lg font-bold tracking-tight text-slate-900">
                Key executive insights
              </h3>
              <span className="rounded-full bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 text-[11px] font-semibold text-[#0F5132] tabular-nums">
                {executiveInsights.length}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Synthesized directly from the Gold Lakehouse layer with recommended clinical and operational actions.
            </p>
          </div>

          {/* Dynamic Severity Filter Tabs */}
          {executiveInsights.length > 0 && (
            <div className="inline-flex flex-wrap items-center gap-1 rounded-full bg-white p-1 border border-emerald-950/[0.08] self-start sm:self-auto">
              {[
                { id: "all", label: "All", count: insightCounts.all },
                { id: "critical", label: "Critical", count: insightCounts.critical },
                { id: "watch", label: "Watch", count: insightCounts.watch },
                { id: "positive", label: "Positive", count: insightCounts.positive },
              ]
                .filter((tab) => tab.id === "all" || tab.count > 0)
                .map((tab) => {
                  const active = insightFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setInsightFilter(tab.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                        active
                          ? "bg-[#0F5132] text-white shadow-sm"
                          : "text-slate-600 hover:text-slate-900 hover:bg-[#F4F7F5]"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full tabular-nums ${
                          active ? "bg-white/20 text-emerald-50" : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredInsights.map((ins) => {
            const bucket = classifySeverity(ins.severity);
            const toneKey =
              bucket === "positive" ? "emerald" : bucket === "critical" ? "rose" : "amber";
            const t = TONE[toneKey];
            const Icon = bucket === "positive" ? CheckCircle2 : AlertTriangle;

            return (
              <article
                key={ins.id}
                className="group relative overflow-hidden flex flex-col justify-between rounded-2xl bg-white p-5 border border-emerald-950/[0.07] shadow-[0_2px_12px_rgba(10,54,34,0.03)] hover:border-emerald-900/15 hover:shadow-[0_8px_24px_rgba(10,54,34,0.06)] transition-all duration-200"
              >
                {/* Subtle left severity indicator rail */}
                <span
                  className={`absolute left-0 top-5 bottom-5 w-1 rounded-r-full ${t.bar}`}
                  aria-hidden="true"
                />

                <div className="flex items-start gap-4 pl-1.5">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${t.chip}`}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {ins.domain}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${t.pill}`}
                      >
                        {ins.kpi_highlight}
                      </span>
                    </div>

                    <h4 className="mt-1.5 text-[15.5px] font-bold leading-snug text-slate-900">
                      {ins.headline}
                    </h4>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">
                      {ins.business_impact}
                    </p>
                  </div>
                </div>

                <div className="mt-4 ml-1.5 flex items-start gap-2.5 rounded-xl bg-[#F5F9F6] border border-emerald-900/[0.07] px-4 py-3 text-[13px] text-slate-700">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#0F5132] text-white">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                  <p className="leading-relaxed">
                    <span className="font-semibold text-[#0A3622]">Recommended action: </span>
                    {ins.recommended_action}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}