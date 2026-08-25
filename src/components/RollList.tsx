import type { RollEntry } from "../types";
import { ABILITIES, DEATH_SAVE_CATEGORY } from "../data/defaultSkills";
import { RollRow } from "./RollRow";

interface Props {
  entries: RollEntry[];
  onRoll: (entry: RollEntry) => void;
  onModifierChange: (id: string, modifier: number) => void;
  onRemove: (id: string) => void;
}

const LEFT_CATEGORIES: string[] = [
  "Strength",
  "Dexterity",
  "Constitution",
  "Intelligence",
];
const RIGHT_CATEGORIES: string[] = ["Wisdom", "Charisma"];

function groupByCategory(entries: RollEntry[]): Map<string, RollEntry[]> {
  const groups = new Map<string, RollEntry[]>();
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
  onRemove,
}: { category: string } & Omit<Props, "entries"> & { entries: RollEntry[] }) {
  return (
    <section className="roll-category">
      <h3>{category}</h3>
      {entries.map((entry) => (
        <RollRow
          key={entry.id}
          entry={entry}
          onRoll={onRoll}
          onModifierChange={onModifierChange}
          onRemove={onRemove}
        />
      ))}
    </section>
  );
}

export function RollList({ entries, onRoll, onModifierChange, onRemove }: Props) {
  const groups = groupByCategory(entries);
  const rowProps = { onRoll, onModifierChange, onRemove };

  const bottomCategories = [...groups.keys()]
    .filter(
      (category) =>
        !ABILITIES.includes(category as (typeof ABILITIES)[number]),
    )
    .sort((a, b) => {
      if (a === DEATH_SAVE_CATEGORY) return -1;
      if (b === DEATH_SAVE_CATEGORY) return 1;
      return a.localeCompare(b);
    });

  return (
    <div className="roll-list">
      <div className="roll-columns">
        <div className="roll-column">
          {LEFT_CATEGORIES.filter((category) => groups.has(category)).map(
            (category) => (
              <CategorySection
                key={category}
                category={category}
                entries={groups.get(category)!}
                {...rowProps}
              />
            ),
          )}
        </div>
        <div className="roll-column">
          {RIGHT_CATEGORIES.filter((category) => groups.has(category)).map(
            (category) => (
              <CategorySection
                key={category}
                category={category}
                entries={groups.get(category)!}
                {...rowProps}
              />
            ),
          )}
        </div>
      </div>

      {bottomCategories.length > 0 && (
        <div className="roll-bottom">
          {bottomCategories.map((category) => (
            <CategorySection
              key={category}
              category={category}
              entries={groups.get(category)!}
              {...rowProps}
            />
          ))}
        </div>
      )}
    </div>
  );
}
