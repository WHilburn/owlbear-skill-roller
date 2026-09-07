import type { BuiltInRollEntry, RollMode } from "../types";
import { RollRow } from "./RollRow";

interface Props {
  entries: BuiltInRollEntry[];
  mode: RollMode;
  onRoll: (entry: BuiltInRollEntry) => void;
  onModifierChange: (id: string, modifier: number) => void;
}

export function MiscSection({ entries, mode, onRoll, onModifierChange }: Props) {
  if (entries.length === 0) return null;

  return (
    <section className="roll-category">
      <h3>Misc</h3>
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
