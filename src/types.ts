export interface RollEntry {
  id: string;
  label: string;
  modifier: number;
  category: string;
  isCustom: boolean;
}

export type RollTarget = "everyone" | "self" | "dm" | "gm_only";

export interface CharacterSheet {
  entries: RollEntry[];
  rollTarget: RollTarget;
}

export type RollMode = "normal" | "advantage" | "disadvantage";
