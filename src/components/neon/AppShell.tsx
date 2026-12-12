import { Link, useNavigate } from "@tanstack/react-router";
import { Home, Search, Library, CalendarDays, Users, UserRound, Cloud, HardDrive, Settings, ShieldCheck, PanelLeftClose, PanelLeftOpen, Menu, X } from "lucide-react";
import { MameLogo } from "@/components/brand/MameLogo";
import { usePrefs } from "@/lib/preferences";
import { LEVEL_SHORT } from "@/lib/content-rating";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useLibrary } from "@/lib/library-store";
import { Input } from "@/components/ui/input";

const NAV = [
  { to: "/", label: "Home", icon: Home },
  { to: "/search", label: "Search", icon: Search },
  { to: "/library", label: "Library", icon: Library },
  { to: "/schedule", label: "Schedule", icon: CalendarDays },
  { to: "/community", label: "Community", icon: Users },
  { to: "/profile", label: "Profile", icon: UserRound },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

const SIDEBAR_STORAGE_KEY = "mame.sidebar.collapsed";

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" aria-label="MAME home" className="rounded-lg">
      {compact ? <span className="grid h-10 w-10 place-items-center rounded-xl border border-primary/20 bg-primary/10 font-display text-lg font-black text-primary">M</span> : <MameLogo />}
    </Link>
  );
}

function FilterBadge() {
  const { prefs } = usePrefs();
  return (
    <Link to="/settings" hash="safety" className="glass-chip flex items-center gap-1.5 rounded-full border px-2.5 py-1 label-mono text-muted-foreground hover:text-foreground" title="Content filter">
      <ShieldCheck className="h-3 w-3 text-primary" /> Filter {LEVEL_SHORT[prefs.contentLevel]}
    </Link>
  );
}

function SyncBadge() {
  const { mode } = useLibrary();
  return (
    <Link to="/profile" className="glass-chip flex items-center gap-1.5 rounded-full border px-2.5 py-1 label-mono text-muted-foreground hover:text-foreground">
      {mode === "cloud" ? <Cloud className="h-3 w-3 text-primary" /> : <HardDrive className="h-3 w-3 text-warning" />}
      {mode === "cloud" ? "Synced" : "Demo · local"}
    </Link>
  );
}

function Navigation({ collapsed = false, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-1" aria-label="Primary">
      {NAV.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          activeOptions={{ exact: to === "/" }}
          onClick={onNavigate}
          title={collapsed ? label : undefined}
          aria-label={collapsed ? label : undefined}
          className={`group flex items-center rounded-xl py-2.5 text-sm text-sidebar-foreground/75 transition-colors duration-150 hover:bg-sidebar-accent/80 hover:text-sidebar-foreground data-[status=active]:bg-primary/10 data-[status=active]:text-primary data-[status=active]:shadow-[inset_2px_0_0_var(--primary)] ${collapsed ? "justify-center px-2" : "gap-3 px-3"}`}
        >
          <Icon className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span>{label}</span>}
        </Link>
      ))}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const [sidebarReady, setSidebarReady] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true");
    } catch {
      // Keep the expanded default when browser storage is unavailable.
    }
    setSidebarReady(true);
  }, []);

  useEffect(() => {
    if (!sidebarReady) return;
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
    } catch {
      // Sidebar remains usable for this session when storage is unavailable.
    }
  }, [collapsed, sidebarReady]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate({ to: "/search", search: { q: q.trim() || undefined } });
  };

  return (
    <div className={`min-h-screen transition-[padding] duration-200 ease-out ${collapsed ? "md:pl-[76px]" : "md:pl-60"}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[70] focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">Skip to content</a>

      <aside className={`glass-sidebar fixed inset-y-0 left-0 z-40 hidden flex-col gap-6 border-r border-sidebar-border/80 py-5 transition-[width,padding] duration-200 ease-out md:flex ${collapsed ? "w-[76px] items-center px-3" : "w-60 px-5"}`} aria-label="Primary sidebar">
        <div className={`flex w-full items-center ${collapsed ? "justify-center" : "justify-between"}`}>
          <Logo compact={collapsed} />
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-muted-foreground transition hover:bg-sidebar-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        <Navigation collapsed={collapsed} />

        {!collapsed && (
          <div className="glass-panel mt-auto rounded-xl p-3 text-xs text-muted-foreground">
            <p className="label-mono text-primary">Demo catalog</p>
            <p className="mt-1 leading-relaxed">Metadata and scores are sample data until a licensed provider is connected.</p>
          </div>
        )}
        {collapsed && <div className="mt-auto"><span className="block h-1.5 w-1.5 rounded-full bg-primary/70" title="Demo catalog" /></div>}
      </aside>

      <header className="glass-header sticky top-0 z-30 flex items-center gap-3 border-b border-border/70 px-4 py-3 md:px-8">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border/70 bg-card/70 text-foreground md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden md:block"><span className="label-mono text-muted-foreground">Discover your next story</span></div>
        <form onSubmit={submit} className="relative ml-auto w-full max-w-md md:ml-0" role="search">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search anime & manga…" aria-label="Search titles" className="glass-input pl-9" />
        </form>
        <div className="hidden items-center gap-2 sm:flex md:ml-auto"><FilterBadge /><SyncBadge /></div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-[60] md:hidden" id="mobile-navigation">
          <button type="button" aria-label="Close navigation menu" onClick={() => setMobileOpen(false)} className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" />
          <aside className="glass-sidebar relative flex h-full w-[min(19rem,86vw)] flex-col gap-6 border-r border-sidebar-border p-5 shadow-2xl" aria-label="Mobile navigation">
            <div className="flex items-center justify-between">
              <Logo />
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close navigation menu" className="grid h-9 w-9 place-items-center rounded-xl text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"><X className="h-5 w-5" /></button>
            </div>
            <Navigation onNavigate={() => setMobileOpen(false)} />
            <div className="glass-panel mt-auto rounded-xl p-3 text-xs text-muted-foreground">
              <p className="label-mono text-primary">Demo catalog</p>
              <p className="mt-1 leading-relaxed">Metadata and scores are sample data until a licensed provider is connected.</p>
            </div>
            <div className="flex flex-wrap gap-2"><FilterBadge /><SyncBadge /></div>
          </aside>
        </div>
      )}

      <main id="main" className="px-4 pb-28 pt-6 md:px-8 md:pb-12">{children}</main>

      <nav className="glass-header fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border/70 md:hidden" aria-label="Mobile quick navigation">
        {NAV.filter((n) => n.to !== "/community" && n.to !== "/profile").map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} activeOptions={{ exact: to === "/" }} className="flex flex-col items-center gap-1 py-2.5 text-[0.65rem] text-muted-foreground transition-colors data-[status=active]:text-primary">
            <Icon className="h-5 w-5" />{label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function PageHeader({ kicker, title, children }: { kicker?: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {kicker && <p className="label-mono text-magenta">{kicker}</p>}
        <h1 className="text-2xl md:text-4xl font-black">{title}</h1>
      </div>
      {children}
    </div>
  );
}

export function DemoTag({ children = "Demo data" }: { children?: ReactNode }) {
  return <span className="inline-flex items-center rounded-full border border-warning/40 bg-warning/10 px-2 py-0.5 label-mono text-warning">{children}</span>;
}
