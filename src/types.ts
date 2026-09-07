export interface BuiltInRollEntry {
  id: string;
  label: string;
  category: string;
  isCustom: false;
  modifier: number;
  // True for rolls that never take a modifier (e.g. Death Save) — hides the
  // modifier input and always rolls flat, ignoring whatever `modifier` holds.
  hideModifier?: boolean;
}

export interface CustomRollEntry {
  id: string;
  label: string;
  isCustom: true;
  notation: string;
}

export type RollEntry = BuiltInRollEntry | CustomRollEntry;

export function isCustomEntry(entry: RollEntry): entry is CustomRollEntry {
  return entry.isCustom;
}

export function isBuiltInEntry(entry: RollEntry): entry is BuiltInRollEntry {
  return !entry.isCustom;
}

export type RollTarget = "everyone" | "self" | "dm" | "gm_only";

export interface CharacterSheet {
  entries: RollEntry[];
  rollTarget: RollTarget;
}

export type RollMode = "normal" | "advantage" | "disadvantage";
