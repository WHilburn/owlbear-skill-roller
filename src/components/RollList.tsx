import type { BuiltInRollEntry } from "../types";
import { RollRow } from "./RollRow";

interface Props {
  entries: BuiltInRollEntry[];
  onRoll: (entry: BuiltInRollEntry) => void;
  onModifierChange: (id: string, modifier: number) => void;
}

const LEFT_CATEGORIES = ["Strength", "Dexterity", "Constitution", "Intelligence"];
const RIGHT_CATEGORIES = ["Wisdom", "Charisma"];

function groupByCategory(entries: BuiltInRollEntry[]): Map<string, BuiltInRollEntry[]> {
  const groups = new Map<string, BuiltInRollEntry[]>();
  for (const entry of entries) {
    const list = groups.get(entry.category) ?? [];
    list.push(entry);
    groups.set(entry.category, list);
  }
  return groups;
}

function CategorySection({
  category,
  entries,
  onRoll,
  onModifierChange,
}: { category: string } & Props) {
  return (
    <section className="roll-category">
      <h3>{category}</h3>
      {entries.map((entry) => (
        <RollRow
          key={entry.id}
          entry={entry}
          onRoll={onRoll}
          onModifierChange={onModifierChange}
        />
      ))}
    </section>
  );
}

export function RollList({ entries, onRoll, onModifierChange }: Props) {
  const groups = groupByCategory(entries);
  const rowProps = { onRoll, onModifierChange };

  return (
    <div className="roll-columns">
      <div className="roll-column">
        {LEFT_CATEGORIES.filter((category) => groups.has(category)).map((category) => (
          <CategorySection
            key={category}
            category={category}
            entries={groups.get(category)!}
            {...rowProps}
          />
        ))}
      </div>
      <div className="roll-column">
        {RIGHT_CATEGORIES.filter((category) => groups.has(category)).map((category) => (
          <CategorySection
            key={category}
            category={category}
            entries={groups.get(category)!}
            {...rowProps}
          />
        ))}
      </div>
    </div>
  );
}
