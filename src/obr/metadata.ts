import OBR from "@owlbear-rodeo/sdk";
import type { CharacterSheet, CustomRollEntry, RollEntry } from "../types";
import { isBuiltInEntry, isCustomEntry } from "../types";
import { createDefaultEntries } from "../data/defaultSkills";

const METADATA_KEY = "com.owlbear-skill-roller/sheet";
const LOCAL_STORAGE_KEY = "owlbear-skill-roller:sheet";

function isCharacterSheet(value: unknown): value is CharacterSheet {
  if (typeof value !== "object" || value === null) return false;
  const sheet = value as Partial<CharacterSheet>;
  return Array.isArray(sheet.entries) && typeof sheet.rollTarget === "string";
}

export function createDefaultSheet(): CharacterSheet {
  return { entries: createDefaultEntries(), rollTarget: "everyone" };
}

// Re-derives built-in entries (id, label, category) from the current default
// data on every load, carrying over only the modifier the player set. This
// lets us evolve grouping/labels/add new built-ins without losing a player's
// saved modifiers or requiring a manual migration.
function reconcileEntries(stored: RollEntry[]): RollEntry[] {
  const storedById = new Map(stored.map((entry) => [entry.id, entry]));
  const reconciled = createDefaultEntries().map((defaultEntry) => {
    const storedEntry = storedById.get(defaultEntry.id);
    return storedEntry && isBuiltInEntry(storedEntry) && !defaultEntry.hideModifier
      ? { ...defaultEntry, modifier: storedEntry.modifier }
      : defaultEntry;
  });
  // Guard against custom entries saved under the pre-notation shape
  // (modifier/category, no notation field) so they don't crash the roll.
  const customEntries: CustomRollEntry[] = stored.filter(isCustomEntry).map((entry) => ({
    id: entry.id,
    label: entry.label,
    isCustom: true,
    notation: typeof entry.notation === "string" ? entry.notation : "",
  }));
  return [...reconciled, ...customEntries];
}

// localStorage is our durability guarantee: it's synchronous and scoped to
// this extension's own origin, so it survives a reload regardless of how
// OBR.player metadata behaves across a reconnect. OBR.player.setMetadata is
// still written best-effort in case other extensions or future cross-device
// sync want to read it, but nothing here depends on it surviving a reload.
function readLocalSheet(): CharacterSheet | null {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isCharacterSheet(parsed) ? parsed : null;
  } catch (err) {
    console.warn("[skill-roller] failed to read local sheet", err);
    return null;
  }
}

function writeLocalSheet(sheet: CharacterSheet): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(sheet));
  } catch (err) {
    console.warn("[skill-roller] failed to write local sheet", err);
  }
}

export async function loadSheet(): Promise<CharacterSheet> {
  const local = readLocalSheet();
  if (local) {
    return { ...local, entries: reconcileEntries(local.entries) };
  }

  // No local copy (first run in this browser, or storage was cleared) — see
  // if OBR.player metadata has something, otherwise seed the defaults.
  const metadata = await OBR.player.getMetadata();
  const stored = metadata[METADATA_KEY];
  if (isCharacterSheet(stored)) {
    const reconciled = { ...stored, entries: reconcileEntries(stored.entries) };
    writeLocalSheet(reconciled);
    return reconciled;
  }

  const defaultSheet = createDefaultSheet();
  await saveSheet(defaultSheet);
  return defaultSheet;
}

export async function saveSheet(sheet: CharacterSheet): Promise<void> {
  writeLocalSheet(sheet);
  await OBR.player.setMetadata({ [METADATA_KEY]: sheet });
}
