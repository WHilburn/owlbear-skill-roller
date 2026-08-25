import type { RollEntry } from "../types";
import { RollRow } from "./RollRow";

interface Props {
  entries: RollEntry[];
  onRoll: (entry: RollEntry) => void;
  onModifierChange: (id: string, modifier: number) => void;
  onRemove: (id: string) => void;
}

const CATEGORY_ORDER = [
  "Saving Throws",
  "Strength",
  "Dexterity",
  "Constitution",
  "Intelligence",
  "Wisdom",
  "Charisma",
];

function groupByCategory(entries: RollEntry[]): [string, RollEntry[]][] {
  const groups = new Map<string, RollEntry[]>();
  for (const entry of entries) {
    const list = groups.get(entry.category) ?? [];
    list.push(entry);
    groups.set(entry.category, list);
  }

  const orderedKeys = [
    ...CATEGORY_ORDER.filter((category) => groups.has(category)),
    ...[...groups.keys()]
      .filter((category) => !CATEGORY_ORDER.includes(category))
      .sort(),
  ];

  return orderedKeys.map((category) => [category, groups.get(category)!]);
}

export function RollList({ entries, onRoll, onModifierChange, onRemove }: Props) {
  const groups = groupByCategory(entries);

  return (
    <div className="roll-list">
      {groups.map(([category, groupEntries]) => (
        <section key={category} className="roll-category">
          <h3>{category}</h3>
          {groupEntries.map((entry) => (
            <RollRow
              key={entry.id}
              entry={entry}
              onRoll={onRoll}
              onModifierChange={onModifierChange}
              onRemove={onRemove}
            />
          ))}
        </section>
      ))}
    </div>
  );
}
