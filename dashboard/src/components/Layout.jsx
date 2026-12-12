import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  Activity,
  FlaskConical,
  Building2,
  Users,
  GitBranch,
  ShieldCheck,
  Info,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
} from "lucide-react";
import logo from '../../public/CareSync_icon.png'
import { useDashboard } from "../context/DashboardContext";

/**
 * Grouped enterprise navigation items with concise, modern SaaS labels
 * mapped to all CareSync routes.
 */
const NAV_GROUPS = [
  {
    section: "ANALYTICS",
    items: [
      { to: "/", label: "Overview", icon: Activity },
      { to: "/lab-surveillance", label: "Lab Watch", icon: FlaskConical },
      { to: "/hospital-operations", label: "Hospital Ops", icon: Building2 },
      { to: "/patient-risk", label: "Patient 360", icon: Users },
    ],
  },
  {
    section: "PLATFORM",
    items: [
      { to: "/architecture", label: "Data Flow", icon: GitBranch },
    ],
  },
];

/**
 * CareSync Enterprise SaaS Layout
 * - Desktop (`lg:`): Locks viewport height (`h-screen overflow-hidden`) so the
 *   floating left sidebar and top telemetry header remain fixed while only the
 *   right-hand `<main>` container scrolls.
 * - Mobile (`< lg`): Uses a sticky top header and slide-over navigation drawer.
 */
export default function Layout({ children }) {
  const { data } = useDashboard();
  const meta = data?.metadata;

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile drawer on resize to desktop and support `[` shortcut to toggle sidebar
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      const target = event.target;
      const isEditable =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (
        !isEditable &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        event.key === "[" &&
        window.innerWidth >= 1024
      ) {
        setSidebarCollapsed((prev) => !prev);
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  /**
   * Renders sidebar content for both the fixed desktop rail and mobile drawer.
   */
  const renderSidebarContent = (isMobileDrawer = false) => {
    const collapsed = isMobileDrawer ? false : sidebarCollapsed;

    return (
      <div className="flex flex-col h-full justify-between select-none">
        {/* Top Section: Brand Header + Grouped Navigation */}
        <div className="flex flex-col min-h-0 flex-1">
          {/* Brand Identity */}
          <div
            className={`flex items-center border-b border-emerald-950/[0.06] ${
              collapsed ? "px-3 py-5 justify-center" : "px-5 py-5 justify-between"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative flex-shrink-0 w-14 h-14">
                <img src={logo} className="w-14 h-14" alt="" />
              </div>

              {!collapsed && (
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h1 className="font-bold text-[17px] tracking-tight text-slate-900 leading-none truncate">
                      CareSync
                    </h1>
                  </div>
                  <p className="text-[10.5px] font-mono font-medium text-slate-500 mt-1.5 tracking-wide truncate">
                    E2E AZURE PROJECT
                  </p>
                </div>
              )}
            </div>

            {isMobileDrawer && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Primary Navigation */}
          <nav
            className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
            aria-label="Primary Navigation"
          >
            {NAV_GROUPS.map((group) => (
              <div key={group.section}>
                {!collapsed ? (
                  <p className="px-3 mb-2 text-[10.5px] font-semibold tracking-[0.12em] text-slate-400 uppercase">
                    {group.section}
                  </p>
                ) : (
                  <div className="mx-3 mb-2 border-t border-slate-100" />
                )}

                <div className="space-y-1">
                  {group.items.map(({ to, label, icon: Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={to === "/"}
                      title={collapsed ? label : undefined}
                      onClick={() => {
                        if (isMobileDrawer) setMobileMenuOpen(false);
                      }}
                      className={({ isActive }) =>
                        `group relative flex items-center ${
                          collapsed ? "justify-center px-2.5" : "px-3"
                        } py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                          isActive
                            ? "bg-emerald-50/90 text-[#0B3B2B] shadow-[inset_0_0_0_1px_rgba(16,185,129,0.22)]"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {/* Forest-Green Active Left Pill Indicator */}
                          {isActive && (
                            <span
                              className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-[#0F5132]"
                              aria-hidden="true"
                            />
                          )}

                          <span className="flex items-center gap-3 min-w-0">
                            <span
                              className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                                isActive
                                  ? "bg-[#0F5132] text-white shadow-sm shadow-emerald-950/15"
                                  : "bg-transparent text-slate-500 group-hover:bg-white group-hover:text-emerald-800 group-hover:shadow-sm"
                              }`}
                            >
                              <Icon className="w-[17px] h-[17px]" />
                            </span>

                            {!collapsed && (
                              <span className="truncate font-semibold tracking-[-0.01em]">
                                {label}
                              </span>
                            )}
                          </span>
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Section: Compact PII Masked Badge + Desktop Collapse Toggle */}
        <div className="p-3 space-y-2 border-t border-emerald-950/[0.05] bg-white rounded-b-2xl">
          {!collapsed ? (
            <div
              title={meta?.governance_mode || "Unity Catalog PII Masked"}
              className="px-3 py-2.5 rounded-xl bg-[#F5F9F6] border border-emerald-900/[0.08] space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0A3622] truncate">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0F5132] flex-shrink-0" />
                  <span className="truncate">
                    {meta?.governance_mode || "PII Masked"}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-mono uppercase tracking-wider bg-emerald-100/80 text-[#0F5132] flex-shrink-0">
                  <Lock className="w-2.5 h-2.5" />
                  SAFE
                </span>
              </div>
              <p className="text-[10.5px] text-slate-500 leading-snug">
                Gold PII redacted ·{" "}
                <code className="font-mono text-[10px] text-[#0F5132] bg-white px-1 py-0.2 rounded border border-emerald-900/[0.08]">
                  PT-XXXX
                </code>{" "}
                IDs
              </p>
            </div>
          ) : (
            <div
              title={`${meta?.governance_mode || "Unity Catalog PII Masked"} — Direct PII redacted (PT-XXXX)`}
              className="mx-auto w-9 h-9 rounded-xl bg-[#F5F9F6] border border-emerald-900/10 text-[#0F5132] flex items-center justify-center cursor-help"
            >
              <ShieldCheck className="w-4 h-4" />
            </div>
          )}

          {/* Desktop Collapse / Expand Button */}
          {!isMobileDrawer && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              className={`w-full flex items-center ${
                collapsed ? "justify-center" : "justify-between px-3"
              } py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-emerald-900 hover:bg-emerald-50/70 transition-colors`}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <>
                  <span className="flex items-center gap-2">
                    <PanelLeftClose className="w-4 h-4 text-slate-400" />
                    <span>Collapse sidebar</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                    [
                  </span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#F2F5F3] text-slate-900 flex flex-col lg:flex-row lg:p-3 lg:gap-3 antialiased">
      {/* Minimal Emerald Scrollbar for the Right-Side Workspace */}
      <style>{`
        .caresync-scroll::-webkit-scrollbar {
          width: 7px;
          height: 7px;
        }
        .caresync-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .caresync-scroll::-webkit-scrollbar-thumb {
          background: rgba(15, 81, 50, 0.16);
          border-radius: 9999px;
        }
        .caresync-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(15, 81, 50, 0.30);
        }
      `}</style>

      {/* Desktop Fixed Floating Sidebar */}
      <aside
        className={`hidden lg:flex flex-col flex-shrink-0 h-full bg-white rounded-2xl border border-emerald-950/[0.07] shadow-[0_2px_12px_rgba(10,54,34,0.03)] transition-all duration-300 ease-in-out ${
          sidebarCollapsed ? "w-[80px]" : "w-[252px]"
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[264px] max-w-[85vw] h-full bg-white shadow-2xl flex flex-col">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Right Column: Pinned Top Header + Independently Scrollable Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen lg:min-h-0 lg:h-full lg:gap-3">
        {/* Top Floating Header: Demo Data Notice */}
        <header className="sticky top-0 z-30 lg:static flex-shrink-0 bg-white/95 lg:bg-white backdrop-blur-md lg:rounded-2xl border-b lg:border border-emerald-950/[0.07] shadow-[0_2px_10px_rgba(10,54,34,0.025)] px-4 sm:px-5 py-3">
          <div className="flex items-center gap-3">
            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-xl text-slate-600 hover:bg-emerald-50 hover:text-emerald-900 transition-colors flex-shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Concise Demo Data Notice Banner */}
            <div
              role="status"
              className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-2.5 min-w-0 text-xs"
            >
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 font-semibold text-[11px] flex-shrink-0">
                <Info className="w-3.5 h-3.5 text-amber-600" />
                <span>Demo data notice</span>
              </span>
              <p className="text-slate-600 leading-snug truncate sm:whitespace-normal">
                Synthetic data for now, because keeping Azure live 24/7 requires a wallet I'm not richyrich enough to have.💸
              </p>
            </div>
          </div>
        </header>

        {/* Scrollable Right-Hand Page Content */}
        <main className="caresync-scroll flex-1 lg:overflow-y-auto lg:rounded-2xl bg-[#F8FAF9] lg:border border-emerald-950/[0.06] px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-7xl mx-auto w-full">{children}</div>
        </main>
      </div>
    </div>
  );
}