import { useCallback, useEffect, useRef, useState } from "react";
import OBR from "@owlbear-rodeo/sdk";
import type { CharacterSheet, RollEntry, RollTarget } from "../types";
import { createDefaultSheet, loadSheet, saveSheet } from "../obr/metadata";

const SAVE_DEBOUNCE_MS = 400;

export function useSheet() {
  const [sheet, setSheet] = useState<CharacterSheet>(createDefaultSheet());
  const [loaded, setLoaded] = useState(false);
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    OBR.onReady(async () => {
      const loadedSheet = await loadSheet();
      if (!cancelled) {
        setSheet(loadedSheet);
        setLoaded(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const scheduleSave = useCallback((next: CharacterSheet) => {
    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(() => {
      void saveSheet(next);
    }, SAVE_DEBOUNCE_MS);
  }, []);

  const updateSheet = useCallback(
    (updater: (prev: CharacterSheet) => CharacterSheet) => {
      setSheet((prev) => {
        const next = updater(prev);
        scheduleSave(next);
        return next;
      });
    },
    [scheduleSave],
  );

  const setModifier = useCallback(
    (id: string, modifier: number) => {
      updateSheet((prev) => ({
        ...prev,
        entries: prev.entries.map((entry) =>
          entry.id === id ? { ...entry, modifier } : entry,
        ),
      }));
    },
    [updateSheet],
  );

  const addCustomEntry = useCallback(
    (label: string, modifier: number, category: string) => {
      const entry: RollEntry = {
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        label,
        modifier,
        category: category.trim() || "Custom",
        isCustom: true,
      };
      updateSheet((prev) => ({ ...prev, entries: [...prev.entries, entry] }));
    },
    [updateSheet],
  );

  const removeEntry = useCallback(
    (id: string) => {
      updateSheet((prev) => ({
        ...prev,
        entries: prev.entries.filter((entry) => entry.id !== id),
      }));
    },
    [updateSheet],
  );

  const setRollTarget = useCallback(
    (rollTarget: RollTarget) => {
      updateSheet((prev) => ({ ...prev, rollTarget }));
    },
    [updateSheet],
  );

  return { sheet, loaded, setModifier, addCustomEntry, removeEntry, setRollTarget };
}
