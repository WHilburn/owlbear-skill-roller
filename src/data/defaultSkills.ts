import type { RollEntry } from "../types";

export const ABILITIES = [
  "Strength",
  "Dexterity",
  "Constitution",
  "Intelligence",
  "Wisdom",
  "Charisma",
] as const;

export const DEATH_SAVE_CATEGORY = "Death Saves";

const skills: [string, string][] = [
  ["Athletics", "Strength"],
  ["Acrobatics", "Dexterity"],
  ["Sleight of Hand", "Dexterity"],
  ["Stealth", "Dexterity"],
  ["Arcana", "Intelligence"],
  ["History", "Intelligence"],
  ["Investigation", "Intelligence"],
  ["Nature", "Intelligence"],
  ["Religion", "Intelligence"],
  ["Animal Handling", "Wisdom"],
  ["Insight", "Wisdom"],
  ["Medicine", "Wisdom"],
  ["Perception", "Wisdom"],
  ["Survival", "Wisdom"],
  ["Deception", "Charisma"],
  ["Intimidation", "Charisma"],
  ["Performance", "Charisma"],
  ["Persuasion", "Charisma"],
];

export function createDefaultEntries(): RollEntry[] {
  const entries: RollEntry[] = [];

  for (const ability of ABILITIES) {
    entries.push({
      id: `save-${ability.toLowerCase()}`,
      label: `${ability} Save`,
      modifier: 0,
      category: ability,
      isCustom: false,
    });

    for (const [skill, skillAbility] of skills) {
      if (skillAbility !== ability) continue;
      entries.push({
        id: `skill-${skill.toLowerCase().replace(/\s+/g, "-")}`,
        label: skill,
        modifier: 0,
        category: ability,
        isCustom: false,
      });
    }
  }

  entries.push({
    id: "death-save",
    label: "Death Save",
    modifier: 0,
    category: DEATH_SAVE_CATEGORY,
    isCustom: false,
  });

  return entries;
}
