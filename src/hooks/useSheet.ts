import { useCallback, useEffect, useRef, useState } from "react";
import OBR from "@owlbear-rodeo/sdk";
import type { CharacterSheet, CustomRollEntry, RollTarget } from "../types";
import { isBuiltInEntry } from "../types";
import { createDefaultSheet, loadSheet, saveSheet } from "../obr/metadata";

export function useSheet() {
  const [sheet, setSheet] = useState<CharacterSheet>(createDefaultSheet());
  const [loaded, setLoaded] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  // Skip saving the very first sheet we get right after load (it's already
  // what's stored). Every change to `sheet` after that gets persisted.
  const skippedInitialSave = useRef(false);
  // Tags each save so a slow earlier write can't clobber a faster later one.
  const saveSeq = useRef(0);

  useEffect(() => {
    let cancelled = false;
    OBR.onReady(async () => {
      try {
        const loadedSheet = await loadSheet();
        if (!cancelled) {
          setSheet(loadedSheet);
          setLoaded(true);
        }
      } catch (err) {
        if (!cancelled) {
          setLoaded(true);
          setSaveError(err instanceof Error ? err.message : "Failed to load sheet.");
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    if (!skippedInitialSave.current) {
      skippedInitialSave.current = true;
      return;
    }
    const seq = ++saveSeq.current;
    saveSheet(sheet)
      .then(() => {
        if (seq === saveSeq.current) setSaveError(null);
      })
      .catch((err) => {
        if (seq === saveSeq.current) {
          setSaveError(err instanceof Error ? err.message : "Failed to save.");
        }
      });
  }, [sheet, loaded]);

  const setModifier = useCallback((id: string, modifier: number) => {
    setSheet((prev) => ({
      ...prev,
      entries: prev.entries.map((entry) =>
        entry.id === id && isBuiltInEntry(entry) ? { ...entry, modifier } : entry,
      ),
    }));
  }, []);

  const setNotation = useCallback((id: string, notation: string) => {
    setSheet((prev) => ({
      ...prev,
      entries: prev.entries.map((entry) =>
        entry.id === id && !isBuiltInEntry(entry) ? { ...entry, notation } : entry,
      ),
    }));
  }, []);

  const addCustomEntry = useCallback((label: string, notation: string) => {
    const entry: CustomRollEntry = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label,
      notation,
      isCustom: true,
    };
    setSheet((prev) => ({ ...prev, entries: [...prev.entries, entry] }));
  }, []);

  const moveCustomEntry = useCallback((id: string, direction: "up" | "down") => {
    setSheet((prev) => {
      const entries = [...prev.entries];
      const customIndices = entries
        .map((entry, index) => (entry.isCustom ? index : -1))
        .filter((index) => index !== -1);
      const pos = customIndices.findIndex((index) => entries[index].id === id);
      const swapPos = direction === "up" ? pos - 1 : pos + 1;
      if (pos === -1 || swapPos < 0 || swapPos >= customIndices.length) return prev;

      const i1 = customIndices[pos];
      const i2 = customIndices[swapPos];
      [entries[i1], entries[i2]] = [entries[i2], entries[i1]];
      return { ...prev, entries };
    });
  }, []);

  const removeEntry = useCallback((id: string) => {
    setSheet((prev) => ({
      ...prev,
      entries: prev.entries.filter((entry) => entry.id !== id),
    }));
  }, []);

  const setRollTarget = useCallback((rollTarget: RollTarget) => {
    setSheet((prev) => ({ ...prev, rollTarget }));
  }, []);

  return {
    sheet,
    loaded,
    saveError,
    setModifier,
    setNotation,
    addCustomEntry,
    moveCustomEntry,
    removeEntry,
    setRollTarget,
  };
}
