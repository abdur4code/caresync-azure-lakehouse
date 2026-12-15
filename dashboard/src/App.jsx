import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { DashboardProvider, useDashboard } from "./context/DashboardContext";
import Layout from "./components/Layout";
import ExecutiveOverview from "./pages/ExecutiveOverview";
import LabSurveillance from "./pages/LabSurveillance";
import HospitalOperations from "./pages/HospitalOperations";
import PatientRisk from "./pages/PatientRisk";
import Architecture from "./pages/Architecture";
import AboutBuilder from "./pages/AboutBuilder";

function AppRoutes() {
  const { loading, error } = useDashboard();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-slate-700 font-mono text-sm">
        Loading CareSync Gold Layer Payload...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white p-6">
        <div className="max-w-md p-5 rounded-lg border border-rose-300 bg-rose-50 text-rose-900 text-sm">
          <p className="font-bold">Unable to load dashboard_payload.json</p>
          <p className="mt-1 font-mono text-xs">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<ExecutiveOverview />} />
        <Route path="/lab-surveillance" element={<LabSurveillance />} />
        <Route path="/hospital-operations" element={<HospitalOperations />} />
        <Route path="/patient-risk" element={<PatientRisk />} />
        <Route path="/architecture" element={<Architecture />} />
        <Route path="/about" element={<AboutBuilder />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <DashboardProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </DashboardProvider>
  );
}