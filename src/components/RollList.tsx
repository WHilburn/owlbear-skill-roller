import type { BuiltInRollEntry, RollMode } from "../types";
import { MISC_CATEGORY } from "../data/defaultSkills";
import { RollRow } from "./RollRow";
import { QuickDiceRow } from "./QuickDiceRow";

interface Props {
  entries: BuiltInRollEntry[];
  mode: RollMode;
  onRoll: (entry: BuiltInRollEntry) => void;
  onModifierChange: (id: string, modifier: number) => void;
  onQuickRoll: (sides: number) => void;
}

const LEFT_CATEGORIES = [MISC_CATEGORY, "Strength", "Dexterity", "Constitution"];
const RIGHT_CATEGORIES = ["Intelligence", "Wisdom", "Charisma"];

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
  mode,
  onRoll,
  onModifierChange,
  onQuickRoll,
}: { category: string } & Props) {
  return (
    <section className="roll-category">
      <h3>{category}</h3>
      {category === MISC_CATEGORY && <QuickDiceRow mode={mode} onRoll={onQuickRoll} />}
      {entries.map((entry) => (
        <RollRow
          key={entry.id}
          entry={entry}
          mode={mode}
          onRoll={onRoll}
          onModifierChange={onModifierChange}
        />
      ))}
    </section>
  );
}

export function RollList({ entries, mode, onRoll, onModifierChange, onQuickRoll }: Props) {
  const groups = groupByCategory(entries);
  const rowProps = { mode, onRoll, onModifierChange, onQuickRoll };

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
