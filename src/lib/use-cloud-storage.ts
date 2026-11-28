"use client";

import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";

export type CloudStorageStatus = "loading" | "synced" | "local";

type Options<T> = {
  key: string;
  localKey: string;
  initialValue: T;
  enabled?: boolean;
  legacyKeys?: string[];
};

export function useCloudStorage<T>({
  key,
  localKey,
  initialValue,
  enabled = true,
  legacyKeys = [],
}: Options<T>) {
  const initialRef = useRef(initialValue);
  const legacySignature = legacyKeys.join("|");
  const identity = enabled ? `${key}::${localKey}::${legacySignature}` : "";
  const [data, setData] = useState<T>(initialValue);
  const [loadedIdentity, setLoadedIdentity] = useState("");
  const [storedStatus, setStoredStatus] = useState<CloudStorageStatus>("loading");
  const ready = enabled && loadedIdentity === identity;
  const status: CloudStorageStatus = ready ? storedStatus : "loading";

  useEffect(() => {
    if (!enabled) return;
    let active = true;

    const readLocal = (): { found: boolean; value?: T } => {
      for (const storageKey of [localKey, ...legacySignature.split("|").filter(Boolean)]) {
        try {
          const raw = localStorage.getItem(storageKey);
          if (raw !== null) {
            const parsed = JSON.parse(raw) as T | null;
            if (parsed !== null) return { found: true, value: parsed };
          }
        } catch {
          // Continue to the next legacy key if one browser entry is malformed.
        }
      }
      return { found: false };
    };

    async function load() {
      try {
        const response = await fetch(`/api/user-data?key=${encodeURIComponent(key)}`, {
          cache: "no-store",
          credentials: "same-origin",
        });
        if (!response.ok) throw new Error("Cloud data is unavailable.");
        const result = await response.json() as { data: T | null };

        if (result.data !== null && result.data !== undefined) {
          if (!active) return;
          setData(result.data);
          try { localStorage.setItem(localKey, JSON.stringify(result.data)); } catch {}
          setStoredStatus("synced");
        } else {
          const local = readLocal();
          const next = local.found ? local.value as T : initialRef.current;
          if (!active) return;
          setData(next);
          if (local.found) {
            const save = await fetch("/api/user-data", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              credentials: "same-origin",
              body: JSON.stringify({ key, data: next }),
            });
            if (!save.ok) throw new Error("Legacy data migration failed.");
          }
          setStoredStatus("synced");
        }
      } catch {
        if (!active) return;
        const local = readLocal();
        setData(local.found ? local.value as T : initialRef.current);
        setStoredStatus("local");
      } finally {
        if (active) setLoadedIdentity(identity);
      }
    }

    void load();
    return () => { active = false; };
  }, [enabled, key, localKey, legacySignature, identity]);

  useEffect(() => {
    if (!enabled || !ready) return;
    try { localStorage.setItem(localKey, JSON.stringify(data)); } catch {}
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/user-data", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ key, data }),
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Cloud save failed.");
        setStoredStatus("synced");
      } catch {
        if (!controller.signal.aborted) setStoredStatus("local");
      }
    }, 650);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [data, enabled, key, localKey, ready]);

  return { data, setData: setData as Dispatch<SetStateAction<T>>, ready, status };
}
