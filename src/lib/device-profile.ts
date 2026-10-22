export type PerfPref = "auto" | "lite" | "full";

export interface DeviceHints {
  deviceMemoryGb?: number | undefined;
  cores?: number | undefined;
  saveData?: boolean | undefined;
}

/** Lite mode turns off blur, glow and decorative animation. Auto enables it on low-end or data-saver devices. */
export function resolveLite(pref: PerfPref, h: DeviceHints): boolean {
  if (pref === "lite") return true;
  if (pref === "full") return false;
  return !!h.saveData || (h.deviceMemoryGb !== undefined && h.deviceMemoryGb <= 4) || (h.cores !== undefined && h.cores <= 4);
}

export function readDeviceHints(): DeviceHints {
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return { deviceMemoryGb: n.deviceMemory, cores: n.hardwareConcurrency, saveData: n.connection?.saveData };
}
