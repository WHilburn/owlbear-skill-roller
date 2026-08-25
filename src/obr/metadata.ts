import OBR from "@owlbear-rodeo/sdk";
import type { CharacterSheet, RollEntry } from "../types";
import { createDefaultEntries } from "../data/defaultSkills";

const METADATA_KEY = "com.owlbear-skill-roller/sheet";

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
    return storedEntry
      ? { ...defaultEntry, modifier: storedEntry.modifier }
      : defaultEntry;
  });
  const customEntries = stored.filter((entry) => entry.isCustom);
  return [...reconciled, ...customEntries];
}

export async function loadSheet(): Promise<CharacterSheet> {
  const metadata = await OBR.player.getMetadata();
  const stored = metadata[METADATA_KEY];
  if (isCharacterSheet(stored)) {
    return { ...stored, entries: reconcileEntries(stored.entries) };
  }
  const defaultSheet = createDefaultSheet();
  await saveSheet(defaultSheet);
  return defaultSheet;
}

export async function saveSheet(sheet: CharacterSheet): Promise<void> {
  await OBR.player.setMetadata({ [METADATA_KEY]: sheet });
}
