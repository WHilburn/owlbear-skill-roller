import type { RollEntry } from "../types";

const savingThrows: [string, string][] = [
  ["Strength", "Strength"],
  ["Dexterity", "Dexterity"],
  ["Constitution", "Constitution"],
  ["Intelligence", "Intelligence"],
  ["Wisdom", "Wisdom"],
  ["Charisma", "Charisma"],
];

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

  for (const [ability] of savingThrows) {
    entries.push({
      id: `save-${ability.toLowerCase()}`,
      label: `${ability} Save`,
      modifier: 0,
      category: "Saving Throws",
      isCustom: false,
    });
  }

  for (const [skill, ability] of skills) {
    entries.push({
      id: `skill-${skill.toLowerCase().replace(/\s+/g, "-")}`,
      label: skill,
      modifier: 0,
      category: ability,
      isCustom: false,
    });
  }

  return entries;
}
