import json
import os
from datetime import datetime, timezone
import numpy as np
import pandas as pd

OUTPUT_JSON_PATH = os.path.join("dashboard", "public", "data", "dashboard_payload.json")
SCALED_CSV_DIR = os.path.join("data", "gold_samples")

rng = np.random.default_rng(42)

# ==============================================================================
# 1. DOMAIN ENTITIES (MATCHING YOUR CARESYNC GOLD SCHEMAS)
# ==============================================================================
HOSPITALS = [
    {"hospital_id": 1, "hospital_name": "Austin General Hospital", "city": "Austin", "state": "TX", "load_factor": 1.25, "acuity_bias": 1.05},
    {"hospital_id": 2, "hospital_name": "Dallas Medical Center", "city": "Dallas", "state": "TX", "load_factor": 1.40, "acuity_bias": 1.15},
    {"hospital_id": 3, "hospital_name": "Houston Regional Hospital", "city": "Houston", "state": "TX", "load_factor": 1.50, "acuity_bias": 1.22},
    {"hospital_id": 4, "hospital_name": "San Antonio Community Hospital", "city": "San Antonio", "state": "TX", "load_factor": 1.10, "acuity_bias": 0.95},
    {"hospital_id": 5, "hospital_name": "Fort Worth Health Center", "city": "Fort Worth", "state": "TX", "load_factor": 1.05, "acuity_bias": 0.92},
    {"hospital_id": 6, "hospital_name": "Phoenix Care Center", "city": "Phoenix", "state": "AZ", "load_factor": 1.15, "acuity_bias": 1.08},
    {"hospital_id": 7, "hospital_name": "Denver Memorial Hospital", "city": "Denver", "state": "CO", "load_factor": 0.95, "acuity_bias": 0.88},
    {"hospital_id": 8, "hospital_name": "Seattle General Hospital", "city": "Seattle", "state": "WA", "load_factor": 1.20, "acuity_bias": 1.02},
    {"hospital_id": 9, "hospital_name": "Portland Medical Center", "city": "Portland", "state": "OR", "load_factor": 0.90, "acuity_bias": 0.90},
    {"hospital_id": 10, "hospital_name": "Chicago Regional Hospital", "city": "Chicago", "state": "IL", "load_factor": 1.35, "acuity_bias": 1.18},
]

PAYERS = [
    {"insurance_provider_id": 1, "insurance_provider_name": "BlueShield Health", "risk_mult": 0.95},
    {"insurance_provider_id": 4, "insurance_provider_name": "Cigna Health Partners", "risk_mult": 0.92},
    {"insurance_provider_id": 5, "insurance_provider_name": "Medicare Government Plan", "risk_mult": 1.32},
    {"insurance_provider_id": 7, "insurance_provider_name": "Humana Care Plus", "risk_mult": 1.18},
    {"insurance_provider_id": 8, "insurance_provider_name": "Kaiser Permanente Select", "risk_mult": 0.88},
    {"insurance_provider_id": 11, "insurance_provider_name": "TRICARE Military Health", "risk_mult": 1.05},
    {"insurance_provider_id": 14, "insurance_provider_name": "WellCare Advantage", "risk_mult": 1.24},
    {"insurance_provider_id": 17, "insurance_provider_name": "EmblemHealth Choice", "risk_mult": 0.98},
    {"insurance_provider_id": 20, "insurance_provider_name": "SunLife Regional Health", "risk_mult": 1.02},
    {"insurance_provider_id": 23, "insurance_provider_name": "Baylor Scott Health Plan", "risk_mult": 0.90},
]

LAB_PANELS = [
    {"test_name": "Basic Metabolic Panel", "base_vol": 2400, "base_abn": 0.215, "base_crit": 0.082},
    {"test_name": "Complete Blood Count (CBC)", "base_vol": 2850, "base_abn": 0.195, "base_crit": 0.068},
    {"test_name": "Comprehensive Metabolic Panel", "base_vol": 2100, "base_abn": 0.238, "base_crit": 0.091},
    {"test_name": "Lipid Panel", "base_vol": 1950, "base_abn": 0.265, "base_crit": 0.045},
    {"test_name": "HbA1c Diagnostic", "base_vol": 1750, "base_abn": 0.292, "base_crit": 0.074},
    {"test_name": "Liver Function Panel", "base_vol": 1400, "base_abn": 0.184, "base_crit": 0.062},
    {"test_name": "Thyroid Panel (TSH)", "base_vol": 1550, "base_abn": 0.172, "base_crit": 0.038},
    {"test_name": "Cardiac Troponin I", "base_vol": 980, "base_abn": 0.318, "base_crit": 0.145},
]

MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
]


def clean_records(df: pd.DataFrame):
    """Converts DataFrame rows to JSON-safe dicts with None instead of NaN."""
    return json.loads(df.to_json(orient="records"))


def w_pct(num_series: pd.Series, den_series: pd.Series) -> float:
    """Weighted percentage calculation (never averages pre-computed % columns)."""
    den = float(den_series.sum())
    if den <= 0:
        return 0.0
    return round((float(num_series.sum()) / den) * 100.0, 2)


# ==============================================================================
# 2. GENERATE SCALED GOLD TABLES
# ==============================================================================
# A. lab_test_trends (8 panels x 12 months = 96 rows)
lab_rows = []
for panel in LAB_PANELS:
    prev_abn_rate = None
    for m in range(1, 13):
        quarter = f"Q{(m - 1) // 3 + 1}"
        seasonal_vol = 1.08 if m in (1, 3, 8, 10) else (0.94 if m in (4, 6) else 1.0)
        seasonal_abn = 1.16 if m in (2, 3, 10) else (0.85 if m in (5, 9) else 1.0)
        seasonal_crit = 1.25 if m in (1, 9, 12) else 0.95

        total_tests = int(rng.normal(panel["base_vol"] * seasonal_vol, panel["base_vol"] * 0.05))
        abn_rate = np.clip(rng.normal(panel["base_abn"] * seasonal_abn, 0.018), 0.08, 0.48)
        crit_rate = np.clip(rng.normal(panel["base_crit"] * seasonal_crit, 0.012), 0.02, 0.25)

        abnormal_cnt = int(round(total_tests * abn_rate))
        critical_cnt = int(round(total_tests * crit_rate))
        normal_cnt = max(total_tests - abnormal_cnt - critical_cnt, 0)

        abn_pct = round((abnormal_cnt / total_tests) * 100.0, 2)
        crit_pct = round((critical_cnt / total_tests) * 100.0, 2)
        mom_change = round(abn_pct - prev_abn_rate, 2) if prev_abn_rate is not None else None

        if crit_pct >= 12.0:
            status_flag = "CRITICAL_ALERT"
        elif mom_change is not None and mom_change >= 4.0:
            status_flag = "ABNORMAL_SPIKE"
        elif mom_change is not None and mom_change <= -4.0:
            status_flag = "IMPROVING"
        else:
            status_flag = "STABLE"

        lab_rows.append({
            "test_name": panel["test_name"],
            "year": 2025,
            "month": m,
            "month_name": MONTH_NAMES[m - 1],
            "quarter_name": quarter,
            "total_tests": total_tests,
            "normal_test_count": normal_cnt,
            "abnormal_test_count": abnormal_cnt,
            "critical_test_count": critical_cnt,
            "abnormal_rate_pct": abn_pct,
            "critical_rate_pct": crit_pct,
            "prev_month_abnormal_rate_pct": prev_abn_rate,
            "abnormal_rate_change_pct": mom_change,
            "status_flag": status_flag,
        })
        prev_abn_rate = abn_pct

lab_df = pd.DataFrame(lab_rows)

# B. hospital_daily_summary (10 hospitals x 365 days = 3,650 rows)
dates = pd.date_range("2025-01-01", "2025-12-31", freq="D")
hosp_rows = []
for h in HOSPITALS:
    prev_tests = None
    for d in dates:
        day_name = d.strftime("%A")
        is_weekend = bool(d.weekday() >= 5)
        vol_mult = 0.68 if is_weekend else 1.0
        doc_mult = 0.58 if is_weekend else 1.0

        base_daily = 42 * h["load_factor"] * vol_mult
        total_tests = max(8, int(rng.normal(base_daily, base_daily * 0.16)))
        unique_patients = max(6, int(round(total_tests * rng.uniform(0.84, 0.96))))
        active_doctors = max(3, int(round(12 * h["load_factor"] * doc_mult * rng.uniform(0.88, 1.12))))

        abn_prob = np.clip((0.265 if is_weekend else 0.195) * h["acuity_bias"] * rng.uniform(0.85, 1.15), 0.05, 0.55)
        crit_prob = np.clip((0.095 if is_weekend else 0.068) * h["acuity_bias"] * rng.uniform(0.80, 1.20), 0.01, 0.25)

        abnormal_cnt = int(round(total_tests * abn_prob))
        critical_cnt = int(round(total_tests * crit_prob))
        abn_pct = round((abnormal_cnt / total_tests) * 100.0, 2)
        crit_pct = round((critical_cnt / total_tests) * 100.0, 2)
        vol_change = round(((total_tests - prev_tests) / prev_tests) * 100.0, 2) if prev_tests else None

        hosp_rows.append({
            "hospital_id": h["hospital_id"],
            "hospital_name": h["hospital_name"],
            "summary_date": d.strftime("%Y-%m-%d"),
            "day_name": day_name,
            "is_weekend": is_weekend,
            "total_tests": total_tests,
            "unique_patients_tested": unique_patients,
            "active_doctor_count": active_doctors,
            "abnormal_test_count": abnormal_cnt,
            "critical_test_count": critical_cnt,
            "abnormal_rate_pct": abn_pct,
            "critical_rate_pct": crit_pct,
            "prev_day_total_tests": prev_tests,
            "test_volume_change_pct": vol_change,
        })
        prev_tests = total_tests

hosp_df = pd.DataFrame(hosp_rows)

# C. patient_360 (2,400 PII-masked patient profiles)
p360_rows = []
for pid in range(1, 2401):
    hosp = HOSPITALS[int(rng.integers(0, len(HOSPITALS)))]
    payer = PAYERS[int(rng.integers(0, len(PAYERS)))]
    if rng.random() < 0.35:
        age = int(rng.integers(60, 89))
    elif rng.random() < 0.25:
        age = int(rng.integers(4, 18))
    else:
        age = int(rng.integers(18, 60))

    gender = "F" if rng.random() < 0.52 else "M"
    age_risk = 1.35 if age >= 60 else (1.12 if age < 18 else 0.90)
    total_tests = int(rng.integers(2, 11)) if age >= 60 else int(rng.integers(1, 7))

    abn_rate = np.clip(0.18 * age_risk * payer["risk_mult"] * hosp["acuity_bias"], 0.0, 0.75)
    crit_rate = np.clip(0.05 * age_risk * payer["risk_mult"], 0.0, 0.35)

    abnormal_cnt = int(rng.binomial(total_tests, abn_rate))
    critical_cnt = int(rng.binomial(abnormal_cnt, min(crit_rate / max(abn_rate, 0.01), 0.65))) if abnormal_cnt > 0 else 0

    day_offset = int(rng.integers(0, 365))
    last_date = (pd.Timestamp("2025-01-01") + pd.Timedelta(days=day_offset)).strftime("%Y-%m-%d")
    risk_tier = "Critical" if critical_cnt > 0 else ("Elevated" if abnormal_cnt > 0 else "Normal")

    p360_rows.append({
        "patient_id": pid,
        "patient_code": f"PT-{pid:04d}",
        "age": age,
        "gender": gender,
        "city": hosp["city"],
        "state": hosp["state"],
        "hospital_id": hosp["hospital_id"],
        "hospital_name": hosp["hospital_name"],
        "insurance_provider_id": payer["insurance_provider_id"],
        "insurance_provider_name": payer["insurance_provider_name"],
        "total_tests": total_tests,
        "abnormal_test_count": abnormal_cnt,
        "critical_test_count": critical_cnt,
        "last_test_date": last_date,
        "risk_tier": risk_tier,
    })

p360_df = pd.DataFrame(p360_rows)

# ==============================================================================
# 3. ASSEMBLE 6-KEY DASHBOARD JSON PAYLOAD
# ==============================================================================
generated_at_utc = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

metadata = {
    "project": "CareSync Health Network",
    "generated_at_utc": generated_at_utc,
    "governance_mode": "Unity Catalog PII Masked",
    "source_tables": ["lab_test_trends", "hospital_daily_summary", "patient_360"],
    "data_coverage": {
        "lab_min_year": int(lab_df["year"].min()),
        "lab_max_year": int(lab_df["year"].max()),
        "hospital_min_date": str(hosp_df["summary_date"].min()),
        "hospital_max_date": str(hosp_df["summary_date"].max()),
        "total_hospitals": int(hosp_df["hospital_id"].nunique()),
        "total_test_types": int(lab_df["test_name"].nunique()),
        "total_payers": int(p360_df["insurance_provider_name"].nunique()),
        "total_states": int(p360_df["state"].nunique()),
    },
}

global_filters = {
    "test_names": sorted(lab_df["test_name"].unique().tolist()),
    "quarters": [f"2025-Q{q}" for q in range(1, 5)],
    "hospitals": sorted(hosp_df["hospital_name"].unique().tolist()),
    "states": sorted(p360_df["state"].unique().tolist()),
    "payers": sorted(p360_df["insurance_provider_name"].unique().tolist()),
}

# Page 2: Lab Surveillance
tb_rows = []
for test_name, grp in lab_df.groupby("test_name"):
    valid_mom = grp["abnormal_rate_change_pct"].dropna()
    tb_rows.append({
        "test_name": test_name,
        "total_tests": int(grp["total_tests"].sum()),
        "abnormal_test_count": int(grp["abnormal_test_count"].sum()),
        "critical_test_count": int(grp["critical_test_count"].sum()),
        "normal_test_count": int(grp["normal_test_count"].sum()),
        "weighted_abnormal_rate_pct": w_pct(grp["abnormal_test_count"], grp["total_tests"]),
        "weighted_critical_rate_pct": w_pct(grp["critical_test_count"], grp["total_tests"]),
        "avg_abs_mom_volatility_pct": round(float(valid_mom.abs().mean()), 2) if len(valid_mom) else 0.0,
        "spike_months_count": int((valid_mom >= 4.0).sum()),
    })
test_benchmarks = sorted(tb_rows, key=lambda x: (-x["weighted_abnormal_rate_pct"], -x["total_tests"]))
monthly_trends = clean_records(lab_df.sort_values(["test_name", "year", "month"]))

qp_rows = []
for (yr, qn), grp in lab_df.groupby(["year", "quarter_name"]):
    qp_rows.append({
        "year": int(yr),
        "quarter_name": qn,
        "total_tests": int(grp["total_tests"].sum()),
        "weighted_abnormal_rate_pct": w_pct(grp["abnormal_test_count"], grp["total_tests"]),
        "weighted_critical_rate_pct": w_pct(grp["critical_test_count"], grp["total_tests"]),
    })
quarterly_pulse = sorted(qp_rows, key=lambda x: (x["year"], x["quarter_name"]))

highest_abn_test = test_benchmarks[0]
highest_crit_test = max(test_benchmarks, key=lambda x: x["weighted_critical_rate_pct"])
valid_mom_records = [r for r in monthly_trends if r["abnormal_rate_change_pct"] is not None]
largest_mom_spike = max(valid_mom_records, key=lambda x: x["abnormal_rate_change_pct"])
peak_crit_month = max(monthly_trends, key=lambda x: x["critical_rate_pct"])
peak_quarter = max(quarterly_pulse, key=lambda x: x["weighted_abnormal_rate_pct"])

lab_summary_cards = {
    "total_test_types": len(test_benchmarks),
    "highest_abnormal_test_name": highest_abn_test["test_name"],
    "highest_abnormal_test_rate_pct": highest_abn_test["weighted_abnormal_rate_pct"],
    "highest_critical_test_name": highest_crit_test["test_name"],
    "highest_critical_test_rate_pct": highest_crit_test["weighted_critical_rate_pct"],
    "largest_mom_spike_month": f"{largest_mom_spike['month_name']} {largest_mom_spike['year']}",
    "largest_mom_spike_test": largest_mom_spike["test_name"],
    "largest_mom_spike_pct": largest_mom_spike["abnormal_rate_change_pct"],
}

lab_insights = [
    {
        "headline": f"{lab_summary_cards['highest_abnormal_test_name']} Leads Abnormal Lab Volume",
        "metric": f"{lab_summary_cards['highest_abnormal_test_rate_pct']}% Abnormal Rate",
        "detail": f"Across {highest_abn_test['total_tests']:,} completed tests, {highest_abn_test['abnormal_test_count']:,} returned abnormal results with {highest_abn_test['spike_months_count']} monthly spike events (>= +4.0% MoM).",
    },
    {
        "headline": f"Sharpest MoM Jump Recorded in {lab_summary_cards['largest_mom_spike_month']}",
        "metric": f"+{lab_summary_cards['largest_mom_spike_pct']}% MoM",
        "detail": f"{lab_summary_cards['largest_mom_spike_test']} jumped from {largest_mom_spike['prev_month_abnormal_rate_pct']}% to {largest_mom_spike['abnormal_rate_pct']}%, while {peak_quarter['quarter_name']} {peak_quarter['year']} posted the highest quarterly abnormal rate ({peak_quarter['weighted_abnormal_rate_pct']}%).",
    },
    {
        "headline": f"Peak Critical Escalation Hit {peak_crit_month['month_name']} {peak_crit_month['year']}",
        "metric": f"{peak_crit_month['critical_rate_pct']}% Critical Rate",
        "detail": f"{peak_crit_month['test_name']} logged {peak_crit_month['critical_test_count']:,} critical alerts in {peak_crit_month['month_name']}, requiring rapid clinical turnaround thresholds.",
    },
]

page_lab_surveillance = {
    "summary_cards": lab_summary_cards,
    "test_benchmarks": test_benchmarks,
    "monthly_trends": monthly_trends,
    "lab_insights": lab_insights,
}

# Page 3: Hospital Operations
ww_rows = []
for is_wknd, grp in hosp_df.groupby("is_weekend"):
    doc_sum = float(grp["active_doctor_count"].sum())
    ww_rows.append({
        "day_type": "Weekend" if is_wknd else "Weekday",
        "days_logged": int(len(grp)),
        "total_tests": int(grp["total_tests"].sum()),
        "avg_daily_tests": round(float(grp["total_tests"].mean()), 2),
        "avg_active_doctors": round(float(grp["active_doctor_count"].mean()), 2),
        "tests_per_doctor": round(float(grp["total_tests"].sum()) / doc_sum, 2) if doc_sum else 0.0,
        "weighted_abnormal_rate_pct": w_pct(grp["abnormal_test_count"], grp["total_tests"]),
        "weighted_critical_rate_pct": w_pct(grp["critical_test_count"], grp["total_tests"]),
    })
weekday_vs_weekend = sorted(ww_rows, key=lambda x: x["day_type"])

day_map = {"Monday": 1, "Tuesday": 2, "Wednesday": 3, "Thursday": 4, "Friday": 5, "Saturday": 6, "Sunday": 7}
dow_rows = []
for dname, grp in hosp_df.groupby("day_name"):
    doc_sum = float(grp["active_doctor_count"].sum())
    dow_rows.append({
        "day_name": dname,
        "day_order": day_map.get(dname, 8),
        "total_tests": int(grp["total_tests"].sum()),
        "avg_daily_tests": round(float(grp["total_tests"].mean()), 2),
        "avg_active_doctors": round(float(grp["active_doctor_count"].mean()), 2),
        "tests_per_doctor": round(float(grp["total_tests"].sum()) / doc_sum, 2) if doc_sum else 0.0,
        "weighted_abnormal_rate_pct": w_pct(grp["abnormal_test_count"], grp["total_tests"]),
        "weighted_critical_rate_pct": w_pct(grp["critical_test_count"], grp["total_tests"]),
    })
day_of_week_load = sorted(dow_rows, key=lambda x: x["day_order"])

hl_rows = []
for (hid, hname), grp in hosp_df.groupby(["hospital_id", "hospital_name"]):
    doc_sum = float(grp["active_doctor_count"].sum())
    hl_rows.append({
        "hospital_id": int(hid),
        "hospital_name": hname,
        "active_days": int(len(grp)),
        "total_tests": int(grp["total_tests"].sum()),
        "total_unique_patients": int(grp["unique_patients_tested"].sum()),
        "avg_daily_tests": round(float(grp["total_tests"].mean()), 2),
        "peak_daily_tests": int(grp["total_tests"].max()),
        "avg_active_doctors": round(float(grp["active_doctor_count"].mean()), 2),
        "tests_per_doctor": round(float(grp["total_tests"].sum()) / doc_sum, 2) if doc_sum else 0.0,
        "weighted_abnormal_rate_pct": w_pct(grp["abnormal_test_count"], grp["total_tests"]),
        "weighted_critical_rate_pct": w_pct(grp["critical_test_count"], grp["total_tests"]),
        "volume_surge_days": int((grp["test_volume_change_pct"].dropna() >= 50.0).sum()),
    })
hospital_leaderboard = sorted(hl_rows, key=lambda x: (-x["total_tests"], -x["weighted_abnormal_rate_pct"]))
net_avg_daily = sum(h["avg_daily_tests"] for h in hospital_leaderboard) / len(hospital_leaderboard)
for h in hospital_leaderboard:
    if h["avg_daily_tests"] >= 1.15 * net_avg_daily:
        h["capacity_tier"] = "High Load"
    elif h["avg_daily_tests"] < 0.85 * net_avg_daily:
        h["capacity_tier"] = "Low Utilization"
    else:
        h["capacity_tier"] = "Balanced"

daily_timeline_df = (
    hosp_df.drop(columns=["prev_day_total_tests"])
    .sort_values(["summary_date", "hospital_name"], ascending=[False, True])
    .head(180)
    .sort_values(["summary_date", "hospital_name"], ascending=[True, True])
)
daily_timeline = clean_records(daily_timeline_df)

busiest_day = max(day_of_week_load, key=lambda x: x["total_tests"])
highest_abn_hosp = max(hospital_leaderboard, key=lambda x: x["weighted_abnormal_rate_pct"])
wknd_row = next(r for r in weekday_vs_weekend if r["day_type"] == "Weekend")
wkdy_row = next(r for r in weekday_vs_weekend if r["day_type"] == "Weekday")
wknd_gap = round(wknd_row["weighted_abnormal_rate_pct"] - wkdy_row["weighted_abnormal_rate_pct"], 2)

ops_summary_cards = {
    "total_operational_tests": int(hosp_df["total_tests"].sum()),
    "total_unique_patients_served": int(hosp_df["unique_patients_tested"].sum()),
    "avg_daily_tests_per_hospital": round(net_avg_daily, 2),
    "avg_tests_per_active_doctor": round(float(hosp_df["total_tests"].sum()) / float(hosp_df["active_doctor_count"].sum()), 2),
    "busiest_day_of_week": busiest_day["day_name"],
    "highest_abnormal_hospital": highest_abn_hosp["hospital_name"],
}

ops_insights = [
    {
        "headline": "Weekend vs. Weekday Clinical Acuity Variance",
        "metric": f"{wknd_gap:+.2f}% Gap",
        "detail": f"Weekend abnormal rate sits at {wknd_row['weighted_abnormal_rate_pct']}% compared to {wkdy_row['weighted_abnormal_rate_pct']}% on weekdays, averaging {wknd_row['avg_active_doctors']} active doctors on weekend shifts.",
    },
    {
        "headline": f"{ops_summary_cards['busiest_day_of_week']} Drives Peak Testing Throughput",
        "metric": f"{busiest_day['total_tests']:,} Total Tests",
        "detail": f"{ops_summary_cards['busiest_day_of_week']} averages {busiest_day['avg_daily_tests']} tests/day with {busiest_day['tests_per_doctor']} tests per active doctor.",
    },
    {
        "headline": f"{ops_summary_cards['highest_abnormal_hospital']} Flagged for Priority Review",
        "metric": f"{highest_abn_hosp['weighted_abnormal_rate_pct']}% Abnormal Rate",
        "detail": f"Recorded {highest_abn_hosp['volume_surge_days']} volume surge days (>= +50% DoD) and a peak throughput of {highest_abn_hosp['peak_daily_tests']} daily tests.",
    },
]

page_hospital_operations = {
    "summary_cards": ops_summary_cards,
    "weekday_vs_weekend": weekday_vs_weekend,
    "day_of_week_load": day_of_week_load,
    "hospital_leaderboard": hospital_leaderboard,
    "daily_timeline": daily_timeline,
    "ops_insights": ops_insights,
}

# Page 4: Patient Risk
p360_df["is_high_risk"] = (p360_df["abnormal_test_count"] > 0) | (p360_df["critical_test_count"] > 0)
p360_df["is_critical"] = p360_df["critical_test_count"] > 0
p360_df["age_cohort"] = pd.cut(
    p360_df["age"],
    bins=[-1, 17, 39, 59, 150],
    labels=["Pediatric (<18)", "Young Adult (18-39)", "Middle-Aged (40-59)", "Senior (60+)"],
).astype(str)

ac_rows = []
for cohort, grp in p360_df.groupby("age_cohort"):
    ac_rows.append({
        "age_cohort": cohort,
        "patient_count": int(len(grp)),
        "total_tests": int(grp["total_tests"].sum()),
        "abnormal_tests": int(grp["abnormal_test_count"].sum()),
        "critical_tests": int(grp["critical_test_count"].sum()),
        "weighted_abnormal_rate_pct": w_pct(grp["abnormal_test_count"], grp["total_tests"]),
        "weighted_critical_rate_pct": w_pct(grp["critical_test_count"], grp["total_tests"]),
        "high_risk_patients": int(grp["is_high_risk"].sum()),
    })
age_cohorts = sorted(ac_rows, key=lambda x: -x["weighted_abnormal_rate_pct"])

gb_rows = []
for g, grp in p360_df.groupby("gender"):
    gb_rows.append({
        "gender": g,
        "patient_count": int(len(grp)),
        "total_tests": int(grp["total_tests"].sum()),
        "abnormal_tests": int(grp["abnormal_test_count"].sum()),
        "critical_tests": int(grp["critical_test_count"].sum()),
        "weighted_abnormal_rate_pct": w_pct(grp["abnormal_test_count"], grp["total_tests"]),
    })
gender_breakdown = sorted(gb_rows, key=lambda x: x["gender"])

pe_rows = []
for (pid_ins, pname), grp in p360_df.groupby(["insurance_provider_id", "insurance_provider_name"]):
    pe_rows.append({
        "insurance_provider_id": int(pid_ins),
        "insurance_provider_name": pname,
        "patient_count": int(len(grp)),
        "high_risk_patients": int(grp["is_high_risk"].sum()),
        "total_tests": int(grp["total_tests"].sum()),
        "abnormal_tests": int(grp["abnormal_test_count"].sum()),
        "critical_tests": int(grp["critical_test_count"].sum()),
        "weighted_abnormal_rate_pct": w_pct(grp["abnormal_test_count"], grp["total_tests"]),
        "weighted_critical_rate_pct": w_pct(grp["critical_test_count"], grp["total_tests"]),
    })
payer_exposure = sorted(pe_rows, key=lambda x: (-x["weighted_abnormal_rate_pct"], -x["total_tests"]))

gr_rows = []
for st, grp in p360_df.groupby("state"):
    gr_rows.append({
        "state": st,
        "patient_count": int(len(grp)),
        "high_risk_patients": int(grp["is_high_risk"].sum()),
        "total_tests": int(grp["total_tests"].sum()),
        "abnormal_tests": int(grp["abnormal_test_count"].sum()),
        "critical_tests": int(grp["critical_test_count"].sum()),
        "weighted_abnormal_rate_pct": w_pct(grp["abnormal_test_count"], grp["total_tests"]),
    })
geographic_risk = sorted(gr_rows, key=lambda x: (-x["high_risk_patients"], -x["weighted_abnormal_rate_pct"]))

hm_rows = []
for (hname, city, st), grp in p360_df.groupby(["hospital_name", "city", "state"]):
    hm_rows.append({
        "hospital_name": hname,
        "city": city,
        "state": st,
        "patient_count": int(len(grp)),
        "high_risk_patients": int(grp["is_high_risk"].sum()),
        "total_tests": int(grp["total_tests"].sum()),
        "weighted_abnormal_rate_pct": w_pct(grp["abnormal_test_count"], grp["total_tests"]),
    })
hospital_patient_mix = sorted(hm_rows, key=lambda x: (-x["high_risk_patients"], -x["patient_count"]))

watchlist_cols = [
    "patient_code", "age", "gender", "city", "state", "hospital_name",
    "insurance_provider_name", "total_tests", "abnormal_test_count",
    "critical_test_count", "last_test_date", "risk_tier"
]
masked_watchlist = clean_records(
    p360_df.sort_values(["critical_test_count", "abnormal_test_count", "last_test_date"], ascending=[False, False, False])
    .head(100)[watchlist_cols]
)

top_age = age_cohorts[0]
top_payer = payer_exposure[0]
top_state = geographic_risk[0]

patient_summary_cards = {
    "total_patients": int(len(p360_df)),
    "high_risk_patients": int(p360_df["is_high_risk"].sum()),
    "critical_patients": int(p360_df["is_critical"].sum()),
    "avg_tests_per_patient": round(float(p360_df["total_tests"].mean()), 2),
    "highest_risk_age_cohort": top_age["age_cohort"],
    "highest_risk_payer": top_payer["insurance_provider_name"],
    "highest_risk_state": top_state["state"],
}

patient_insights = [
    {
        "headline": f"{patient_summary_cards['highest_risk_age_cohort']} Shows Highest Clinical Abnormality",
        "metric": f"{top_age['weighted_abnormal_rate_pct']}% Abnormal Rate",
        "detail": f"{top_age['high_risk_patients']} of {top_age['patient_count']} patients in this cohort require proactive clinical follow-up.",
    },
    {
        "headline": f"{patient_summary_cards['highest_risk_payer']} Carries Peak Payer Risk Exposure",
        "metric": f"{top_payer['weighted_abnormal_rate_pct']}% Abnormal Rate",
        "detail": f"Covers {top_payer['high_risk_patients']} high-risk members across {top_payer['total_tests']:,} logged lab panels.",
    },
    {
        "headline": f"{patient_summary_cards['highest_risk_state']} Leads Regional Follow-Up Queue",
        "metric": f"{top_state['high_risk_patients']} High-Risk Patients",
        "detail": f"Accounts for {top_state['abnormal_tests']:,} abnormal tests ({top_state['weighted_abnormal_rate_pct']}% weighted rate) across network hospitals.",
    },
]

page_patient_risk = {
    "summary_cards": patient_summary_cards,
    "age_cohorts": age_cohorts,
    "gender_breakdown": gender_breakdown,
    "payer_exposure": payer_exposure,
    "geographic_risk": geographic_risk,
    "hospital_patient_mix": hospital_patient_mix,
    "masked_watchlist": masked_watchlist,
    "patient_insights": patient_insights,
}

# Page 1: Executive Overview
total_lab_tests = int(lab_df["total_tests"].sum())
w_abn_all = w_pct(lab_df["abnormal_test_count"], lab_df["total_tests"])
w_crit_all = w_pct(lab_df["critical_test_count"], lab_df["total_tests"])
hr_pct = round((patient_summary_cards["high_risk_patients"] / patient_summary_cards["total_patients"]) * 100.0, 2)

executive_kpis = {
    "total_lab_tests": total_lab_tests,
    "total_abnormal_tests": int(lab_df["abnormal_test_count"].sum()),
    "total_critical_tests": int(lab_df["critical_test_count"].sum()),
    "weighted_abnormal_rate_pct": w_abn_all,
    "weighted_critical_rate_pct": w_crit_all,
    "total_patients_profiled": patient_summary_cards["total_patients"],
    "high_risk_patient_count": patient_summary_cards["high_risk_patients"],
    "critical_patient_count": patient_summary_cards["critical_patients"],
    "high_risk_patient_pct": hr_pct,
    "total_hospitals_active": metadata["data_coverage"]["total_hospitals"],
    "avg_tests_per_active_doctor": ops_summary_cards["avg_tests_per_active_doctor"],
    "weekend_vs_weekday_abnormal_gap_pct": wknd_gap,
}

executive_insights = [
    {
        "id": "insight-clinical-lab",
        "domain": "Clinical Lab",
        "severity": "high",
        "headline": f"Abnormal Lab Surge in {lab_summary_cards['largest_mom_spike_month']}",
        "kpi_highlight": f"+{lab_summary_cards['largest_mom_spike_pct']}% MoM",
        "business_impact": f"{lab_summary_cards['largest_mom_spike_test']} drove the steepest monthly climb in abnormal results against a {w_abn_all}% overall weighted baseline.",
        "recommended_action": "Audit lab calibration logs and initiate clinical review for high-volatility test panels.",
    },
    {
        "id": "insight-hospital-ops",
        "domain": "Hospital Ops",
        "severity": "high",
        "headline": "Weekend vs. Weekday Acuity & Capacity Shift",
        "kpi_highlight": f"{wknd_gap:+.2f}% Weekend Gap",
        "business_impact": f"Weekend abnormal rates average {wknd_row['weighted_abnormal_rate_pct']}% vs. {wkdy_row['weighted_abnormal_rate_pct']}% on weekdays while doctor coverage shifts.",
        "recommended_action": "Align weekend on-call specialist rosters with elevated abnormal test acuity.",
    },
    {
        "id": "insight-patient-risk",
        "domain": "Patient Risk",
        "severity": "high",
        "headline": f"{patient_summary_cards['highest_risk_age_cohort']} Leads Risk Stratification",
        "kpi_highlight": f"{hr_pct}% High-Risk Cohort",
        "business_impact": f"{patient_summary_cards['high_risk_patients']:,} of {patient_summary_cards['total_patients']:,} profiled patients have abnormal or critical findings, led by {patient_summary_cards['highest_risk_age_cohort']} ({top_age['weighted_abnormal_rate_pct']}% abnormal rate).",
        "recommended_action": "Prioritize outreach workflows for top watchlist patients via masked PT-XXXX IDs.",
    },
    {
        "id": "insight-payer-exposure",
        "domain": "Payer Exposure",
        "severity": "medium",
        "headline": f"Concentrated Risk Under {patient_summary_cards['highest_risk_payer']}",
        "kpi_highlight": f"{top_payer['weighted_abnormal_rate_pct']}% Abnormal Rate",
        "business_impact": f"{patient_summary_cards['highest_risk_payer']} and facilities in {patient_summary_cards['highest_risk_state']} represent the highest payer-level diagnostic risk concentration.",
        "recommended_action": "Coordinate preventive care bundles and utilization reviews with top-exposure payers.",
    },
]

payload = {
    "metadata": metadata,
    "global_filters": global_filters,
    "page_executive_overview": {
        "kpis": executive_kpis,
        "quarterly_pulse": quarterly_pulse,
        "executive_insights": executive_insights,
    },
    "page_lab_surveillance": page_lab_surveillance,
    "page_hospital_operations": page_hospital_operations,
    "page_patient_risk": page_patient_risk,
}

# ==============================================================================
# 4. WRITE OUTPUT FILES
# ==============================================================================
os.makedirs(os.path.dirname(OUTPUT_JSON_PATH), exist_ok=True)
os.makedirs(SCALED_CSV_DIR, exist_ok=True)

json_str = json.dumps(payload, indent=2)
with open(OUTPUT_JSON_PATH, "w", encoding="utf-8") as f:
    f.write(json_str)

lab_df.to_csv(os.path.join(SCALED_CSV_DIR, "lab_test_trends_scaled.csv"), index=False)
hosp_df.to_csv(os.path.join(SCALED_CSV_DIR, "hospital_daily_summary_scaled.csv"), index=False)
p360_df.drop(columns=["patient_id", "is_high_risk", "is_critical", "age_cohort"]).to_csv(
    os.path.join(SCALED_CSV_DIR, "patient_360_scaled.csv"), index=False
)

print(f"SUCCESS: Generated {OUTPUT_JSON_PATH} ({len(json_str) / 1024:.2f} KB)")
print(f"Total Lab Tests: {executive_kpis['total_lab_tests']:,} | Abnormal Rate: {executive_kpis['weighted_abnormal_rate_pct']}%")
print(f"Patients Profiled: {executive_kpis['total_patients_profiled']:,} | High-Risk: {executive_kpis['high_risk_patient_count']:,}")