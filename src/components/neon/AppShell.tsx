import { Link, useNavigate } from "@tanstack/react-router";
import { Home, Search, Library, CalendarDays, Users, UserRound, Cloud, HardDrive, Settings, ShieldCheck } from "lucide-react";
import { MameLogo } from "@/components/brand/MameLogo";
import { usePrefs } from "@/lib/preferences";
import { LEVEL_SHORT } from "@/lib/content-rating";
import { useState, type FormEvent, type ReactNode } from "react";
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

function Logo() {
  return (
    <Link to="/" aria-label="MAME home" className="rounded-lg">
      <MameLogo />
    </Link>
  );
}

function FilterBadge() {
  const { prefs } = usePrefs();
  return (
    <Link to="/settings" hash="safety" className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 label-mono text-muted-foreground hover:text-foreground" title="Content filter">
      <ShieldCheck className="h-3 w-3 text-primary" /> Filter {LEVEL_SHORT[prefs.contentLevel]}
    </Link>
  );
}

function SyncBadge() {
  const { mode } = useLibrary();
  return (
    <Link to="/profile" className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 label-mono text-muted-foreground hover:text-foreground">
      {mode === "cloud" ? <Cloud className="h-3 w-3 text-primary" /> : <HardDrive className="h-3 w-3 text-warning" />}
      {mode === "cloud" ? "Synced" : "Demo · local"}
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate({ to: "/search", search: { q: q.trim() || undefined } });
  };
  return (
    <div className="min-h-screen md:pl-60">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">Skip to content</a>
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col gap-6 border-r border-sidebar-border bg-sidebar p-5 md:flex" aria-label="Primary">
        <Logo />
        <nav className="flex flex-col gap-1">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === "/" }}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground data-[status=active]:bg-sidebar-accent data-[status=active]:text-primary data-[status=active]:shadow-[inset_2px_0_0_var(--primary)]"
            >
              <Icon className="h-4 w-4" /> {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto rounded-xl border bg-surface p-3 text-xs text-muted-foreground">
          <p className="label-mono text-magenta">Demo catalog</p>
          <p className="mt-1">Metadata and scores are sample data until a licensed provider is connected.</p>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex items-center gap-3 border-b bg-background/75 px-4 py-3 backdrop-blur-xl md:px-8">
        <div className="md:hidden"><Logo /></div>
        <form onSubmit={submit} className="relative ml-auto w-full max-w-md md:ml-0" role="search">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search anime & manga…" aria-label="Search titles" className="pl-9 bg-surface" />
        </form>
        <div className="hidden items-center gap-2 sm:flex md:ml-auto"><FilterBadge /><SyncBadge /></div>
      </header>

      <main id="main" className="px-4 pb-28 pt-6 md:px-8 md:pb-12">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-background/90 backdrop-blur-xl md:hidden" aria-label="Mobile">
        {NAV.filter((n) => n.to !== "/community" && n.to !== "/profile").map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} activeOptions={{ exact: to === "/" }} className="flex flex-col items-center gap-1 py-2.5 text-[0.65rem] text-muted-foreground data-[status=active]:text-primary">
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
