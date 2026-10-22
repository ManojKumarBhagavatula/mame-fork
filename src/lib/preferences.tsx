import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useLibrary } from "@/lib/library-store";
import { hashPin, isAllowed, type RatingLevel } from "@/lib/content-rating";
import { DEFAULT_PREFS, PREFS_KEY, THEME_VARS_KEY, type Prefs } from "@/lib/preferences-defaults";
import { DEFAULT_PALETTE, sanitizePalette, themeVars, type Palette } from "@/lib/theme";
import type { Title } from "@/lib/catalog";
import { readDeviceHints, resolveLite } from "@/lib/device-profile";

interface Ctx {
  prefs: Prefs;
  hydrated: boolean;
  resolvedMode: "dark" | "light";
  synced: boolean;
  /** "saved" after a successful account save; "local" when saved on device only; "error" when the account save failed. */
  saveState: "idle" | "saving" | "saved" | "local" | "error";
  setPalette: (p: Palette) => void;
  resetAppearance: () => void;
  update: (patch: Partial<Omit<Prefs, "contentLevel" | "pinHash" | "palette">>) => void;
  /** Returns false if PIN is set and wrong. */
  setContentLevel: (level: RatingLevel, pin?: string) => Promise<boolean>;
  setPin: (pin: string | null, currentPin?: string) => Promise<boolean>;
  verifyPin: (pin: string) => Promise<boolean>;
  allowed: (t: Title) => boolean;
  visible: <T extends Title>(list: T[]) => T[];
}

const PrefsContext = createContext<Ctx | null>(null);

function applyToDocument(p: Prefs, systemDark: boolean) {
  const d = document.documentElement;
  const dark = p.mode === "dark" || (p.mode === "system" && systemDark);
  d.dataset["mode"] = dark ? "dark" : "light";
  d.classList.toggle("dark", dark);
  d.dataset["motion"] = p.motion;
  d.dataset["perf"] = resolveLite(p.performance, readDeviceHints()) ? "lite" : "full";
  const vars = themeVars(p.palette, dark ? "dark" : "light");
  for (const [k, v] of Object.entries(vars)) d.style.setProperty(k, v);
  try {
    localStorage.setItem(THEME_VARS_KEY, JSON.stringify({ dark: themeVars(p.palette, "dark"), light: themeVars(p.palette, "light") }));
  } catch { /* storage full or blocked */ }
  return dark;
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const { user } = useLibrary();
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [hydrated, setHydrated] = useState(false);
  const [systemDark, setSystemDark] = useState(true);
  const [synced, setSynced] = useState(false);
  const [saveState, setSaveState] = useState<Ctx["saveState"]>("idle");
  const skipNextUpload = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) {
        const stored = JSON.parse(raw) as Partial<Prefs> & { accent?: unknown };
        // Legacy neon prefs had `accent` ids and no palette: migrate to MAME Green.
        setPrefs({ ...DEFAULT_PREFS, ...stored, palette: sanitizePalette(stored.palette) });
      }
    } catch {
      /* ignore corrupt prefs */
    }
    const mq = matchMedia("(prefers-color-scheme: dark)");
    setSystemDark(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", onChange);
    setHydrated(true);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    applyToDocument(prefs, systemDark);
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  }, [prefs, systemDark, hydrated]);

  // Cloud sync for signed-in users (PIN stays on this device only).
  useEffect(() => {
    if (!user || !hydrated) {
      setSynced(false);
      return;
    }
    supabase
      .from("user_preferences")
      .select("theme_mode,accent,motion,content_level,region,palette")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) return;
        setSynced(true);
        if (data) {
          skipNextUpload.current = true;
          setPrefs((p) => ({
            ...p,
            mode: data.theme_mode as Prefs["mode"],
            palette: data.palette ? sanitizePalette(data.palette) : p.palette,
            motion: data.motion as Prefs["motion"],
            contentLevel: data.content_level as RatingLevel,
            region: data.region as Prefs["region"],
          }));
        }
      });
  }, [user, hydrated]);

  useEffect(() => {
    if (!user || !synced) return;
    if (skipNextUpload.current) {
      skipNextUpload.current = false;
      return;
    }
    setSaveState("saving");
    const t = setTimeout(() => {
    void supabase.from("user_preferences").upsert({
      user_id: user.id,
      theme_mode: prefs.mode,
      accent: prefs.palette.preset,
      palette: prefs.palette as never,
      motion: prefs.motion,
      content_level: prefs.contentLevel,
      region: prefs.region,
      updated_at: new Date().toISOString(),
    }).then(({ error }) => setSaveState(error ? "error" : "saved"));
    }, 400);
    return () => clearTimeout(t);
  }, [prefs.mode, prefs.palette, prefs.motion, prefs.contentLevel, prefs.region, user, synced]);

  const verifyPin = useCallback(async (pin: string) => !prefs.pinHash || (await hashPin(pin)) === prefs.pinHash, [prefs.pinHash]);

  const value = useMemo<Ctx>(() => {
    const allowed = (t: Title) => isAllowed(t.rating, prefs.contentLevel);
    return {
      prefs,
      hydrated,
      synced,
      resolvedMode: prefs.mode === "dark" || (prefs.mode === "system" && systemDark) ? "dark" : "light",
      saveState: user && synced ? saveState : "local",
      update: (patch) => setPrefs((p) => ({ ...p, ...patch })),
      setPalette: (palette) => setPrefs((p) => ({ ...p, palette: sanitizePalette(palette) })),
      resetAppearance: () => setPrefs((p) => ({ ...p, mode: DEFAULT_PREFS.mode, palette: DEFAULT_PALETTE })),
      setContentLevel: async (level, pin) => {
        if (prefs.pinHash && !(await verifyPin(pin ?? ""))) return false;
        setPrefs((p) => ({ ...p, contentLevel: level }));
        return true;
      },
      setPin: async (pin, currentPin) => {
        if (prefs.pinHash && !(await verifyPin(currentPin ?? ""))) return false;
        const pinHash = pin ? await hashPin(pin) : null;
        setPrefs((p) => ({ ...p, pinHash }));
        toast.success(pin ? "PIN lock enabled on this device" : "PIN lock removed");
        return true;
      },
      verifyPin,
      allowed,
      visible: (list) => list.filter(allowed),
    };
  }, [prefs, hydrated, systemDark, synced, verifyPin, saveState, user]);

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs must be used inside PreferencesProvider");
  return ctx;
}
