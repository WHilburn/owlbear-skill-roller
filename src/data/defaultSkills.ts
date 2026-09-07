import type { BuiltInRollEntry } from "../types";

export const ABILITIES = [
  "Strength",
  "Dexterity",
  "Constitution",
  "Intelligence",
  "Wisdom",
  "Charisma",
] as const;

export const MISC_CATEGORY = "Misc";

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

export function createDefaultEntries(): BuiltInRollEntry[] {
  const entries: BuiltInRollEntry[] = [
    {
      id: "initiative",
      label: "Initiative",
      modifier: 0,
      category: MISC_CATEGORY,
      isCustom: false,
    },
    {
      id: "death-save",
      label: "Death Save",
      modifier: 0,
      category: MISC_CATEGORY,
      isCustom: false,
      hideModifier: true,
    },
  ];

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

  return entries;
}
