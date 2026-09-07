import type { CustomRollEntry, RollMode } from "../types";
import { CustomRollRow } from "./CustomRollRow";

interface Props {
  entries: CustomRollEntry[];
  mode: RollMode;
  onRoll: (entry: CustomRollEntry) => void;
  onCrit: (entry: CustomRollEntry) => void;
  onNotationChange: (id: string, notation: string) => void;
  onRemove: (id: string) => void;
}

export function CustomRollList({
  entries,
  mode,
  onRoll,
  onCrit,
  onNotationChange,
  onRemove,
}: Props) {
  if (entries.length === 0) return null;

  return (
    <div className="custom-roll-list">
      {entries.map((entry) => (
        <CustomRollRow
          key={entry.id}
          entry={entry}
          mode={mode}
          onRoll={onRoll}
          onCrit={onCrit}
          onNotationChange={onNotationChange}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
}
