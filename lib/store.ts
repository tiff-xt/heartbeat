"use client";

import { useCallback, useEffect, useState } from "react";
import { AppData, emptyData, emptyProfile, Update } from "./types";

const KEY = "heartbeat:v1";

export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().slice(0, 8);
  }
  return Math.random().toString(36).slice(2, 10);
}

/** Monday 00:00 of the current week, as a timestamp. */
export function startOfWeek(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

/** Fill in anything missing so older or hand-edited backups still load. */
export function coerce(raw: unknown): AppData | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<AppData>;
  if (!Array.isArray(r.programs) || !Array.isArray(r.history)) return null;
  return {
    ...emptyData,
    ...r,
    version: 1,
    weekByProgram: r.weekByProgram ?? {},
    profile: { ...emptyProfile, ...(r.profile ?? {}) },
    weighIns: Array.isArray(r.weighIns) ? r.weighIns : [],
    guides: r.guides && typeof r.guides === "object" ? r.guides : {},
  };
}

function load(): AppData {
  try {
    const text = localStorage.getItem(KEY);
    if (text) return coerce(JSON.parse(text)) ?? emptyData;
  } catch {
    // storage unavailable or corrupt: start empty
  }
  return emptyData;
}

export function useAppData(): { data: AppData | null; update: Update } {
  const [data, setData] = useState<AppData | null>(null);

  useEffect(() => {
    setData(load());
  }, []);

  useEffect(() => {
    if (!data) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      // out of space or private mode: keep working in memory
    }
  }, [data]);

  const update: Update = useCallback((fn) => {
    setData((prev) => (prev ? fn(prev) : prev));
  }, []);

  return { data, update };
}
