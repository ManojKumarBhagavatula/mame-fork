import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { CATALOG, type Title } from "@/lib/catalog";
import { activeStatus, clampProgress, continueEntry, type LibEntry, type LibStatus } from "@/lib/library-rules";

const LS_KEY = "neonverse.demo-library.v1";
export type SyncMode = "demo" | "cloud";

interface Ctx {
  user: User | null;
  authReady: boolean;
  mode: SyncMode;
  loading: boolean;
  entries: Record<string, LibEntry>;
  get: (id: string) => LibEntry | undefined;
  add: (t: Title, status?: LibStatus) => void;
  remove: (t: Title) => void;
  setStatus: (t: Title, s: LibStatus) => void;
  setProgress: (t: Title, n: number) => void;
  continueTitle: (t: Title) => void;
  toggleFavorite: (t: Title) => void;
}

const LibraryContext = createContext<Ctx | null>(null);

const seedDemo = (): Record<string, LibEntry> => {
  const now = new Date().toISOString();
  const mk = (titleId: string, status: LibStatus, progress: number, favorite = false): LibEntry => ({
    titleId, kind: CATALOG.find((t) => t.id === titleId)!.kind, status, progress, favorite, updatedAt: now,
  });
  return {
    frieren: mk("frieren", "watching", 14, true),
    jjk: mk("jjk", "watching", 30),
    bocchi: mk("bocchi", "plan", 0),
    "chainsaw-m": mk("chainsaw-m", "reading", 112, true),
    "frieren-m": mk("frieren-m", "reading", 61),
  };
};

type Row = { title_id: string; kind: string; status: string; progress: number; favorite: boolean; updated_at: string };
const fromRow = (r: Row): LibEntry => ({
  titleId: r.title_id, kind: r.kind as LibEntry["kind"], status: r.status as LibStatus,
  progress: r.progress, favorite: r.favorite, updatedAt: r.updated_at,
});

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [entries, setEntries] = useState<Record<string, LibEntry>>({});
  const [loading, setLoading] = useState(true);
  const mode: SyncMode = user ? "cloud" : "demo";

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
      setAuthReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      setUser(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    setLoading(true);
    if (!user) {
      try {
        const raw = localStorage.getItem(LS_KEY);
        setEntries(raw ? JSON.parse(raw) : seedDemo());
      } catch {
        setEntries(seedDemo());
      }
      setLoading(false);
      return;
    }
    supabase
      .from("library_entries")
      .select("title_id,kind,status,progress,favorite,updated_at")
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) toast.error("Couldn't load your synced library", { description: error.message });
        setEntries(Object.fromEntries((data ?? []).map((r) => [r.title_id, fromRow(r as Row)])));
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user, authReady]);

  useEffect(() => {
    if (!user && authReady && !loading) localStorage.setItem(LS_KEY, JSON.stringify(entries));
  }, [entries, user, authReady, loading]);

  const persist = useCallback(
    async (e: LibEntry | null, titleId: string) => {
      if (!user) return;
      const res = e
        ? await supabase.from("library_entries").upsert(
            { user_id: user.id, title_id: e.titleId, kind: e.kind, status: e.status, progress: e.progress, favorite: e.favorite, updated_at: e.updatedAt },
            { onConflict: "user_id,title_id" },
          )
        : await supabase.from("library_entries").delete().eq("user_id", user.id).eq("title_id", titleId);
      if (res.error) toast.error("Sync failed", { description: res.error.message });
    },
    [user],
  );

  const write = useCallback(
    (titleId: string, next: LibEntry | null) => {
      setEntries((prev) => {
        const copy = { ...prev };
        if (next) copy[titleId] = next;
        else delete copy[titleId];
        return copy;
      });
      void persist(next, titleId);
    },
    [persist],
  );

  const value = useMemo<Ctx>(() => {
    const base = (t: Title): LibEntry =>
      entries[t.id] ?? { titleId: t.id, kind: t.kind, status: "plan", progress: 0, favorite: false, updatedAt: new Date().toISOString() };
    const stamp = (e: LibEntry): LibEntry => ({ ...e, updatedAt: new Date().toISOString() });
    return {
      user, authReady, mode, loading, entries,
      get: (id) => entries[id],
      add: (t, status = "plan") => {
        write(t.id, stamp({ ...base(t), status }));
        toast.success(`Added ${t.title}`, { description: mode === "demo" ? "Saved on this device (demo mode)" : "Synced to your account" });
      },
      remove: (t) => {
        write(t.id, null);
        toast(`Removed ${t.title} from your library`);
      },
      setStatus: (t, s) => {
        const e = base(t);
        const progress = s === "completed" && t.units ? t.units : e.progress;
        write(t.id, stamp({ ...e, status: s, progress }));
      },
      setProgress: (t, n) => write(t.id, stamp({ ...base(t), status: entries[t.id]?.status ?? activeStatus(t.kind), progress: clampProgress(t, n) })),
      continueTitle: (t) => {
        const e = entries[t.id] ?? { ...base(t), status: activeStatus(t.kind) };
        const next = continueEntry(t, e);
        write(t.id, next);
        toast.success(`${t.kind === "anime" ? "Episode" : "Chapter"} ${next.progress} marked`, {
          description: next.status === "completed" ? "Completed — nice!" : t.title,
        });
      },
      toggleFavorite: (t) => {
        const e = base(t);
        if (!entries[t.id]) e.status = "plan";
        write(t.id, stamp({ ...e, favorite: !e.favorite }));
      },
    };
  }, [entries, user, authReady, mode, loading, write]);

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error("useLibrary must be used inside LibraryProvider");
  return ctx;
}
