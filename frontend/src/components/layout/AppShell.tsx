import { useState, useEffect, useMemo } from "react";
import { NavLink, Outlet, useNavigate, useLocation, Link } from "react-router-dom";
import {
  LayoutDashboard, Bot, Wrench, ShieldCheck, ScrollText,
  CreditCard, Settings, LogOut, ChevronDown, Check, Building2,
  Menu, X, CheckCircle2, Plug, ShieldAlert, KeyRound, BookOpen, UserCircle, Crown, Blocks, History, BarChart2, Code2, Network, Fingerprint, Search, Plus,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { useTheme, THEMES, type ThemeId } from "@/lib/theme";

type NavItem = { to: string; label: string; icon: React.ElementType; roles: string[]; badge?: boolean; superadminOnly?: boolean };
type NavGroup = { group: string; icon: React.ElementType; roles: string[]; items: NavItem[] };
type NavEntry = NavItem | NavGroup;

const ALL = ["owner", "admin", "developer", "auditor", "member"];

const allNav: NavEntry[] = [
  // ── Daily essentials (top level) ──────────────────────────────────────────
  { to: "dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ALL },
  { to: "agents",    label: "Agents",    icon: Bot,             roles: ALL },
  { to: "policies",  label: "Policies",  icon: ShieldCheck,     roles: ALL },
  { to: "approvals", label: "Approvals", icon: CheckCircle2,    roles: ALL, badge: true },

  // ── Access Control — who/what can act, and with which permissions ─────────
  {
    group: "Access Control",
    icon: KeyRound,
    roles: ALL,
    items: [
      { to: "roles",              label: "Roles",            icon: KeyRound,     roles: ALL },
      { to: "identity-providers", label: "Identity Providers", icon: Fingerprint, roles: ["owner","admin"] },
      { to: "tools",              label: "Scope Catalog",    icon: Wrench,       roles: ALL },
      { to: "policy-templates",   label: "Policy Templates", icon: Blocks,       roles: ["owner","admin"] },
    ],
  },

  // ── Enforcement — runtime control points ─────────────────────────────────
  {
    group: "Enforcement",
    icon: ShieldAlert,
    roles: ["owner","admin","developer"],
    items: [
      { to: "mcp-gateway", label: "MCP Gateway", icon: Network,     roles: ["owner","admin","developer"] },
      { to: "guardrails",  label: "Guardrails",  icon: ShieldAlert, roles: ["owner","admin"] },
    ],
  },

  // ── Monitoring — oversight & evidence ────────────────────────────────────
  {
    group: "Monitoring",
    icon: BarChart2,
    roles: ALL,
    items: [
      { to: "audit",               label: "Audit Log",          icon: ScrollText, roles: ALL },
      { to: "approvals/analytics", label: "Approval Analytics", icon: BarChart2,  roles: ["owner","admin","auditor"] },
      { to: "compliance",          label: "Compliance Evidence", icon: ShieldAlert, roles: ["owner","admin","auditor"] },
    ],
  },

  // ── Administration — org & platform configuration ────────────────────────
  {
    group: "Administration",
    icon: Building2,
    roles: ["owner","admin"],
    items: [
      { to: "integrations", label: "Integrations", icon: Plug,       roles: ["owner","admin"] },
      { to: "webhooks",     label: "Webhooks",     icon: Blocks,     roles: ["owner","admin"] },
      { to: "billing",      label: "Billing",      icon: CreditCard, roles: ["owner","admin"] },
      { to: "settings",     label: "Settings",     icon: Settings,   roles: ["owner","admin"] },
    ],
  },

  // ── Resources — learn & build ────────────────────────────────────────────
  {
    group: "Resources",
    icon: BookOpen,
    roles: ALL,
    items: [
      { to: "how-it-works", label: "How it works", icon: BookOpen, roles: ALL },
      { to: "catalog",      label: "Library",      icon: Blocks,   roles: ALL },
      { to: "api-explorer", label: "API Explorer", icon: Code2,    roles: ["owner","admin","developer"] },
      { to: "changelog",    label: "Changelog",    icon: History,  roles: ALL },
    ],
  },

  { to: "superadmin", label: "Super Admin", icon: Crown, roles: ALL, superadminOnly: true },
];

function isGroup(entry: NavEntry): entry is NavGroup { return "group" in entry; }


// ── NavItems component ────────────────────────────────────────────────────────

function NavItems({ nav, pendingApprovals, location, role }: {
  nav: NavEntry[];
  pendingApprovals: number;
  location: ReturnType<typeof import("react-router-dom").useLocation>;
  role: string;
}) {
  const activePath = location.pathname.split("/").pop() || "";
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    // Auto-expand the group containing the current route
    const init: Record<string, boolean> = {};
    for (const entry of nav) {
      if (isGroup(entry)) {
        const hasActive = entry.items.some(i => activePath === i.to || location.pathname.endsWith("/" + i.to));
        init[entry.group] = hasActive;
      }
    }
    return init;
  });

  function toggleGroup(group: string) {
    setOpenGroups(prev => ({ ...prev, [group]: !prev[group] }));
  }

  return (
    <nav className="flex-1 px-2 pt-2 pb-3 overflow-y-auto" style={{ display: "flex", flexDirection: "column", gap: "1px" }}>
      {nav.map((entry) => {
        if (!isGroup(entry)) {
          const Icon = entry.icon;
          return (
            <NavLink
              key={entry.to}
              to={entry.to}
              className={({ isActive }) => isActive ? "nav-item-active" : "nav-item"}
            >
              <Icon className="size-4 shrink-0" />
              <span className="flex-1 rail-label">{entry.label}</span>
              {entry.badge && pendingApprovals > 0 && (
                <span className="text-[10px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1 shrink-0"
                  style={{ background: "#F59E0B", color: "#000" }}>
                  {pendingApprovals > 99 ? "99+" : pendingApprovals}
                </span>
              )}
            </NavLink>
          );
        }

        // Group entry
        const GroupIcon = entry.icon;
        const isOpen = !!openGroups[entry.group];
        const hasActiveChild = entry.items.some(i =>
          activePath === i.to || location.pathname.endsWith("/" + i.to)
        );
        const visibleItems = entry.items.filter(i => i.roles.includes(role));
        if (visibleItems.length === 0) return null;

        return (
          <div key={entry.group}>
            <button
              onClick={() => toggleGroup(entry.group)}
              className="nav-item w-full"
              style={hasActiveChild ? { color: "var(--s0-accent-text)" } : {}}
            >
              <GroupIcon className="size-4 shrink-0" />
              <span className="flex-1 text-left rail-label">{entry.group}</span>
              <ChevronDown
                className="size-3 shrink-0 transition-transform rail-label"
                style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)", color: "var(--s0-text-muted)" }}
              />
            </button>
            {isOpen && (
              <div className="ml-3 mt-0.5 mb-0.5 border-l pl-2" style={{ borderColor: "rgba(148,163,184,0.1)" }}>
                {visibleItems.map(item => {
                  const ItemIcon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) => isActive ? "nav-item-active" : "nav-item"}
                      style={{ paddingTop: "5px", paddingBottom: "5px" }}
                    >
                      <ItemIcon className="size-3.5 shrink-0" />
                      <span className="flex-1 text-[13px] rail-label">{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

export default function AppShell() {
  const { me, orgs, logout, switchOrg } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const initials = (me?.display_name || me?.email || "?")[0].toUpperCase();
  const [orgMenuOpen, setOrgMenuOpen] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQ, setPaletteQ] = useState("");
  const [paletteIdx, setPaletteIdx] = useState(0);

  const role = me?.seat_role ?? "member";
  const nav = allNav.filter(entry => {
    if (isGroup(entry)) return entry.roles.includes(role);
    return entry.roles.includes(role) && (!('superadminOnly' in entry && entry.superadminOnly) || Boolean(me?.is_superadmin));
  });
  const currentOrg = orgs.find(o => o.org_id === me?.org_id);

  const { data: approvalCountData } = useQuery<{ pending_count: number }>({
    queryKey: ["approvals-count"],
    queryFn: () => api.get("/api/v1/approvals/pending-count"),
    enabled: ["owner","admin","auditor","developer","member"].includes(role),
    refetchInterval: 30_000,
  });
  const pendingApprovals = approvalCountData?.pending_count ?? 0;

  // ── Command palette (⌘K): pages, quick actions, live agents & policies ──
  const flatNav = nav.flatMap((e) => (isGroup(e) ? e.items : [e]));
  const currentLabel =
    flatNav.find((i) => location.pathname.endsWith("/" + i.to))?.label ?? "Kynara";

  const { data: paletteAgents = [] } = useQuery<any[]>({
    queryKey: ["palette-agents"],
    queryFn: () => api.get("/api/v1/agents"),
    enabled: paletteOpen,
  });
  const { data: palettePolicies = [] } = useQuery<any[]>({
    queryKey: ["palette-policies"],
    queryFn: () => api.get("/api/v1/policies"),
    enabled: paletteOpen,
  });

  type CmdItem = { label: string; sub: string; to: string };
  const paletteItems = useMemo<CmdItem[]>(() => {
    const pages: CmdItem[] = flatNav.map((i) => ({ label: i.label, sub: "Page", to: "/app/" + i.to }));
    const actions: CmdItem[] = [
      { label: "New policy", sub: "Action", to: "/app/policies/new" },
      { label: "New agent", sub: "Action", to: "/app/agents" },
      { label: "View audit log", sub: "Action", to: "/app/audit" },
    ];
    const agentItems: CmdItem[] = (paletteAgents || []).slice(0, 25).map((a: any) => ({
      label: a.display_name || a.slug || String(a.id), sub: "Agent", to: `/app/agents/${a.id}`,
    }));
    const policyItems: CmdItem[] = (palettePolicies || []).slice(0, 25).map((p: any) => ({
      label: p.name || String(p.id), sub: "Policy", to: `/app/policies/${p.id}`,
    }));
    return [...pages, ...actions, ...agentItems, ...policyItems];
  }, [flatNav, paletteAgents, palettePolicies]);

  const paletteResults = useMemo(() => {
    const q = paletteQ.trim().toLowerCase();
    const list = q ? paletteItems.filter((i) => (i.label + " " + i.sub).toLowerCase().includes(q)) : paletteItems;
    return list.slice(0, 12);
  }, [paletteItems, paletteQ]);

  function openPalette() { setPaletteOpen(true); setPaletteQ(""); setPaletteIdx(0); }
  function runItem(item: CmdItem) { setPaletteOpen(false); navigate(item.to); }

  useEffect(() => { setSidebarOpen(false); }, [location.pathname]);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o); setPaletteQ(""); setPaletteIdx(0);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [sidebarOpen]);

  async function handleSwitchOrg(orgId: string) {
    if (orgId === me?.org_id) { setOrgMenuOpen(false); return; }
    setSwitching(true);
    try {
      await switchOrg(orgId);
      navigate("/app/dashboard");
    } finally {
      setSwitching(false);
      setOrgMenuOpen(false);
    }
  }

  const Sidebar = () => (
    <aside
      className="w-60 shrink-0 flex flex-col h-full"
      style={{ background: "var(--s0-sidebar)", borderRight: "1px solid var(--s0-border)" }}
    >
      {/* Logo */}
      <Link
        to="/"
        className="px-4 py-3 flex items-center gap-3 hover:opacity-80 transition-opacity"
        style={{ borderBottom: "1px solid var(--s0-border)" }}
      >
        <img
          src="/logo.svg"
          className="size-8 rounded-lg shrink-0"
          alt="Kynara"
        />
        <div className="flex-1 min-w-0 rail-label">
          <div className="text-sm font-bold tracking-tight text-ink-50 leading-none">Kynara</div>
          <div className="text-[10px] font-medium mt-0.5" style={{ color: "var(--s0-accent-text)", letterSpacing: "0.06em" }}>
            AI Control Plane
          </div>
        </div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-ink-400 hover:text-ink-100 transition-colors ml-1 shrink-0"
          aria-label="Close menu"
        >
          <X className="size-4" />
        </button>
      </Link>

      {/* Org switcher */}
      {orgs.length > 0 && (
        <div className="px-3 pt-2 pb-1 relative">
          <button
            onClick={() => setOrgMenuOpen(o => !o)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-colors"
            style={{ background: "rgba(148,163,184,0.06)", border: "1px solid rgba(148,163,184,0.08)" }}
          >
            <Building2 className="size-3.5 shrink-0" style={{ color: "var(--s0-accent-text)" }} />
            <span className="flex-1 text-xs text-ink-100 truncate font-medium rail-label">
              {switching ? "Switching…" : (currentOrg?.org_name ?? "Select org")}
            </span>
            <ChevronDown className={`size-3 text-ink-400 transition-transform rail-label ${orgMenuOpen ? "rotate-180" : ""}`} />
          </button>
          {orgMenuOpen && (
            <div
              className="absolute left-3 right-3 top-full mt-1 z-50 rounded-xl overflow-hidden shadow-xl"
              style={{ background: "var(--s0-card)", border: "1px solid rgba(148,163,184,0.12)" }}
            >
              {orgs.map(org => (
                <button
                  key={org.org_id}
                  onClick={() => handleSwitchOrg(org.org_id)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-ink-700 transition-colors"
                >
                  <div
                    className="size-6 rounded-md flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                    style={{ background: "var(--s0-accent)" }}
                  >
                    {org.org_name[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-ink-100 truncate">{org.org_name}</div>
                    <div className="text-[10px] text-ink-400">{org.seat_role}</div>
                  </div>
                  {org.org_id === me?.org_id && <Check className="size-3 shrink-0" style={{ color: "var(--s0-accent-text)" }} />}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Nav links */}
      <NavItems
        nav={nav}
        pendingApprovals={pendingApprovals}
        location={location}
        role={role}
      />

      {/* User footer */}
      <div className="p-3" style={{ borderTop: "1px solid var(--s0-border)" }}>
        <div className="flex items-center gap-2.5 px-1 py-1 rounded-lg">
          {/* Avatar + name — links to profile */}
          <Link
            to="profile"
            className="flex items-center gap-2 flex-1 min-w-0 rounded-md hover:bg-ink-700 transition-colors px-0.5 py-0.5"
            title="My profile"
          >
            {me?.avatar_url ? (
              <img
                src={me.avatar_url}
                alt="avatar"
                className="size-7 rounded-md object-cover shrink-0"
                style={{ border: "1px solid var(--s0-border)" }}
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
              />
            ) : (
              <div
                className="size-7 rounded-md flex items-center justify-center shrink-0 text-[11px] font-bold text-white"
                style={{ background: "var(--s0-accent)" }}
              >
                {initials}
              </div>
            )}
            <div className="min-w-0 flex-1 rail-label">
              <div className="text-xs font-semibold text-ink-50 truncate leading-none">
                {me?.display_name || me?.email}
              </div>
              <div className="text-[10px] text-ink-400 truncate mt-0.5 flex items-center gap-0.5">
                <UserCircle className="size-2.5 shrink-0" /> Profile
              </div>
            </div>
          </Link>
          <div className="flex items-center gap-1 shrink-0 rail-hide">
            {/* Mini theme switcher — 3 dots */}
            <div className="flex items-center gap-0.5 mr-0.5">
              {THEMES.map(t => (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id as ThemeId)}
                  title={t.label}
                  className="size-3.5 rounded-full transition-all duration-150 flex items-center justify-center"
                  style={{
                    background: t.accent,
                    outline: theme === t.id ? `2px solid ${t.accent}` : "2px solid transparent",
                    outlineOffset: "2px",
                    opacity: theme === t.id ? 1 : 0.45,
                  }}
                />
              ))}
            </div>
            <button
              onClick={async () => { await logout(); navigate("/login"); }}
              className="shrink-0 text-ink-400 hover:text-ink-100 transition-colors"
              title="Sign out"
            >
              <LogOut className="size-3.5" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="flex h-full">
      {/* Desktop sidebar — slim icon rail that expands on hover */}
      <div className="hidden lg:flex rail-desktop flex-col shrink-0 h-full">
        <Sidebar />
      </div>

      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(2px)" }}
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
      {/* Mobile drawer */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-60 flex flex-col lg:hidden transition-transform duration-300 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile top bar */}
        <header
          className="lg:hidden flex items-center gap-3 px-4 py-3 shrink-0"
          style={{
            background: "var(--s0-sidebar)",
            borderBottom: "1px solid var(--s0-border)",
          }}
        >
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-ink-400 hover:text-ink-100 transition-colors p-1 -ml-1"
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </button>
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <img
              src="/logo.svg"
              className="size-6 rounded-md"
              alt="Kynara"
            />
            <span className="text-sm font-bold text-ink-50">Kynara</span>
          </Link>
        </header>

        {/* Desktop command bar */}
        <header
          className="cmdbar hidden lg:flex items-center gap-4 px-6 h-14 shrink-0"
          style={{ background: "rgba(255,255,255,0.5)", borderBottom: "1px solid var(--s0-border)" }}
        >
          <div className="text-sm font-semibold text-ink-100 shrink-0 min-w-[120px]">{currentLabel}</div>
          <button type="button" onClick={openPalette}
            className="flex-1 max-w-md flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-all hover:border-accent-400"
            style={{ background: "var(--s0-card)", border: "1px solid var(--s0-border-card)", color: "var(--s0-text-faint)" }}>
            <Search className="w-4 h-4 shrink-0" />
            <span className="flex-1">Search or jump to…</span>
            <span className="kbd">⌘K</span>
          </button>
          <div className="ml-auto flex items-center gap-2 shrink-0">
            <button
              onClick={() => navigate("/app/policies/new")}
              className="btn-primary text-xs"
            >
              <Plus className="size-3.5" /> New policy
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto" style={{ background: "var(--s0-page)" }}>
          <Outlet />
        </main>
      </div>

      {/* Command palette (⌘K) */}
      {paletteOpen && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center pt-24 px-4"
          style={{ background: "rgba(27,29,40,0.4)", backdropFilter: "blur(3px)" }}
          onClick={() => setPaletteOpen(false)}>
          <div className="w-full max-w-lg rounded-2xl overflow-hidden"
            style={{ background: "rgba(255,255,255,0.72)", border: "1px solid var(--s0-border-card)", boxShadow: "var(--s0-shadow-hover)", backdropFilter: "blur(28px) saturate(180%)", WebkitBackdropFilter: "blur(28px) saturate(180%)" }}
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: "1px solid var(--s0-border)" }}>
              <Search className="w-4 h-4 shrink-0" style={{ color: "var(--s0-text-faint)" }} />
              <input autoFocus value={paletteQ}
                onChange={(e) => { setPaletteQ(e.target.value); setPaletteIdx(0); }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setPaletteIdx((i) => Math.min(i + 1, paletteResults.length - 1)); }
                  else if (e.key === "ArrowUp") { e.preventDefault(); setPaletteIdx((i) => Math.max(i - 1, 0)); }
                  else if (e.key === "Enter") { e.preventDefault(); const it = paletteResults[paletteIdx]; if (it) runItem(it); }
                }}
                placeholder="Search pages, agents, policies, actions…"
                className="flex-1 bg-transparent text-sm focus:outline-none" style={{ color: "var(--s0-text)" }} />
              <span className="kbd">esc</span>
            </div>
            <div className="max-h-80 overflow-y-auto py-1">
              {paletteResults.length === 0 ? (
                <div className="px-4 py-6 text-center text-sm text-ink-400">No matches</div>
              ) : paletteResults.map((it, i) => (
                <button key={it.to + it.label} onClick={() => runItem(it)}
                  onMouseEnter={() => setPaletteIdx(i)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-left"
                  style={{ background: i === paletteIdx ? "var(--s0-accent-subtle)" : "transparent" }}>
                  <span className="text-sm flex-1 truncate" style={{ color: "var(--s0-text)" }}>{it.label}</span>
                  <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded shrink-0"
                    style={{ color: "var(--s0-text-muted)", background: "var(--s0-card-elevated)" }}>{it.sub}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
