import type { CustomRollEntry, RollMode } from "../types";
import { CustomRollRow } from "./CustomRollRow";

interface Props {
  entries: CustomRollEntry[];
  mode: RollMode;
  onRoll: (entry: CustomRollEntry) => void;
  onCrit: (entry: CustomRollEntry) => void;
  onNotationChange: (id: string, notation: string) => void;
  onMove: (id: string, direction: "up" | "down") => void;
  onRemove: (id: string) => void;
}

export function CustomRollList({
  entries,
  mode,
  onRoll,
  onCrit,
  onNotationChange,
  onMove,
  onRemove,
}: Props) {
  if (entries.length === 0) return null;

  return (
    <div className="custom-roll-list">
      {entries.map((entry, index) => (
        <CustomRollRow
          key={entry.id}
          entry={entry}
          mode={mode}
          onRoll={onRoll}
          onCrit={onCrit}
          onNotationChange={onNotationChange}
          onMove={onMove}
          onRemove={onRemove}
          showReorder={entries.length > 1}
          canMoveUp={index > 0}
          canMoveDown={index < entries.length - 1}
        />
      ))}
    </div>
  );
}
