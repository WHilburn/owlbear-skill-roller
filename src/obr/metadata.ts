import OBR from "@owlbear-rodeo/sdk";
import type { CharacterSheet } from "../types";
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

export async function loadSheet(): Promise<CharacterSheet> {
  const metadata = await OBR.player.getMetadata();
  const stored = metadata[METADATA_KEY];
  if (isCharacterSheet(stored)) {
    return stored;
  }
  const defaultSheet = createDefaultSheet();
  await saveSheet(defaultSheet);
  return defaultSheet;
}

export async function saveSheet(sheet: CharacterSheet): Promise<void> {
  await OBR.player.setMetadata({ [METADATA_KEY]: sheet });
}
