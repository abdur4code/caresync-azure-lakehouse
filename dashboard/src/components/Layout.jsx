import { useState, useEffect } from "react";
import { NavLink, Link } from "react-router-dom";
import {
  Activity,
  FlaskConical,
  Building2,
  Users,
  GitBranch,
  User,
  ShieldCheck,
  Info,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
} from "lucide-react";
import logo from "../../public/CareSync_icon.png";
import { useDashboard } from "../context/DashboardContext";
import { BUILDER_PROFILE } from "../data/builderProfile";
import profileImg from "../../public/abdur_profile_picture.jpg";

function GitHubIcon({ className = "w-3.5 h-3.5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.05 11.05 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.07.78 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function LinkedInIcon({ className = "w-3.5 h-3.5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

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
      { to: "/about", label: "About Me", icon: User },
    ],
  },
];

export default function Layout({ children }) {
  const { data } = useDashboard();
  const meta = data?.metadata;

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const renderSidebarContent = (isMobileDrawer = false) => {
    const collapsed = isMobileDrawer ? false : sidebarCollapsed;

    return (
      <div className="flex flex-col h-full justify-between select-none overflow-hidden">
        {/* Top Section: Compact Brand Header + Grouped Navigation */}
        <div className="flex flex-col min-h-0 flex-1">
          {/* Brand Identity (tightened height for 14" screens) */}
          <div
            className={`flex items-center border-b border-emerald-950/[0.06] ${
              collapsed
                ? "px-3 py-3.5 justify-center"
                : "px-4 py-3.5 justify-between"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative flex-shrink-0 w-11 h-11">
                <img
                  src={logo}
                  className="w-11 h-11 object-contain"
                  alt="CareSync"
                />
              </div>

              {!collapsed && (
                <div className="min-w-0">
                  <h1 className="font-bold text-[16.5px] tracking-tight text-slate-900 leading-none truncate">
                    CareSync
                  </h1>
                  <p className="text-[10px] font-mono font-medium text-slate-500 mt-1 tracking-wide truncate">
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

          {/* Primary Navigation (zero-scroll compact rhythm) */}
          <nav
            className="flex-1 px-2.5 py-3 space-y-3.5"
            aria-label="Primary Navigation"
          >
            {NAV_GROUPS.map((group) => (
              <div key={group.section}>
                {!collapsed ? (
                  <p className="px-3 mb-1.5 text-[10px] font-semibold tracking-[0.12em] text-slate-400 uppercase">
                    {group.section}
                  </p>
                ) : (
                  <div className="mx-3 mb-1.5 border-t border-slate-100" />
                )}

                <div className="space-y-0.5">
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
                          collapsed ? "justify-center px-2" : "px-2.5"
                        } py-2 rounded-xl text-[13.5px] font-medium transition-all duration-200 ${
                          isActive
                            ? "bg-emerald-50/90 text-[#0B3B2B] shadow-[inset_0_0_0_1px_rgba(16,185,129,0.22)]"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <span
                              className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-[#0F5132]"
                              aria-hidden="true"
                            />
                          )}

                          <span className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                                isActive
                                  ? "bg-[#0F5132] text-white shadow-sm shadow-emerald-950/15"
                                  : "bg-transparent text-slate-500 group-hover:bg-white group-hover:text-emerald-800 group-hover:shadow-sm"
                              }`}
                            >
                              <Icon className="w-[16px] h-[16px]" />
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

        {/* Bottom Section: Single-Row Builder Card + Compact PII Strip + Collapse Toggle */}
        <div className="p-2.5 space-y-1.5 border-t border-emerald-950/[0.05] bg-white rounded-b-2xl">
          {/* Compact Built-By Profile Card */}
          {!collapsed ? (
            <div className="px-2.5 py-2 rounded-xl bg-white border border-emerald-950/[0.08] flex items-center justify-between gap-2">
              <Link
                to="/about"
                onClick={() => {
                  if (isMobileDrawer) setMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 min-w-0 group"
                title="View builder bio & credentials"
              >
                <div className="w-8 h-8 rounded-lg bg-[#0F5132] text-white flex items-center justify-center font-mono font-bold text-[11px] flex-shrink-0 shadow-sm shadow-emerald-950/15">
                  <img
                    src={profileImg}
                    alt={BUILDER_PROFILE.name}
                    className="h-full w-full object-cover rounded-lg"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[12px] font-bold text-slate-900 group-hover:text-[#0F5132] leading-tight truncate transition-colors">
                    {BUILDER_PROFILE.name}
                  </p>
                  <p className="text-[10px] font-mono text-slate-500 leading-tight truncate mt-0.5">
                    Data Enginer
                  </p>
                </div>
              </Link>

              <div className="flex items-center gap-1 flex-shrink-0">
                <a
                  href={BUILDER_PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="LinkedIn Profile"
                  aria-label="LinkedIn Profile"
                  className="w-7 h-7 rounded-lg bg-[#F5F9F6] border border-emerald-900/[0.08] text-slate-600 hover:bg-[#0F5132] hover:text-white hover:border-[#0F5132] flex items-center justify-center transition-colors"
                >
                  <LinkedInIcon className="w-3.5 h-3.5" />
                </a>
                <a
                  href={BUILDER_PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="GitHub Profile"
                  aria-label="GitHub Profile"
                  className="w-7 h-7 rounded-lg bg-[#F5F9F6] border border-emerald-900/[0.08] text-slate-600 hover:bg-[#0F5132] hover:text-white hover:border-[#0F5132] flex items-center justify-center transition-colors"
                >
                  <GitHubIcon className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ) : (
            <Link
              to="/about"
              title={`Built by ${BUILDER_PROFILE.name} (${BUILDER_PROFILE.role}) — View profile`}
              className="mx-auto w-9 h-9 rounded-xl bg-[#0F5132] text-white font-mono font-bold text-[11px] flex items-center justify-center shadow-sm shadow-emerald-950/15 hover:bg-[#0B3B2B] transition-colors"
            >
              <img
                src={profileImg}
                alt={BUILDER_PROFILE.name}
                className="h-full w-full object-cover rounded-lg"
              />
            </Link>
          )}

          {/* Single-Line PII Governance Strip */}
          {!collapsed ? (
            <div
              title={`${meta?.governance_mode || "Unity Catalog PII Masked"} — Gold PII redacted (PT-XXXX IDs)`}
              className="px-2.5 py-1.5 rounded-xl bg-[#F5F9F6] border border-emerald-900/[0.08] flex items-center justify-between gap-2"
            >
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-[#0A3622] truncate">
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
                collapsed ? "justify-center" : "justify-between px-2.5"
              } py-1.5 rounded-xl text-xs font-medium text-slate-500 hover:text-emerald-900 hover:bg-emerald-50/70 transition-colors`}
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
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-xl text-slate-600 hover:bg-emerald-50 hover:text-emerald-900 transition-colors flex-shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div
              role="status"
              className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-2.5 min-w-0 text-xs"
            >
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 font-semibold text-[11px] flex-shrink-0">
                <Info className="w-3.5 h-3.5 text-amber-600" />
                <span>Demo data notice</span>
              </span>
              <p className="text-slate-600 leading-snug truncate sm:whitespace-normal">
                Synthetic data for now, because keeping Azure live 24/7 requires
                a wallet I'm not richyrich enough to have.💸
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
