import type { CustomRollEntry } from "../types";
import { CustomRollRow } from "./CustomRollRow";

interface Props {
  entries: CustomRollEntry[];
  onRoll: (entry: CustomRollEntry) => void;
  onNotationChange: (id: string, notation: string) => void;
  onRemove: (id: string) => void;
}

export function CustomRollList({ entries, onRoll, onNotationChange, onRemove }: Props) {
  if (entries.length === 0) return null;

  return (
    <div className="custom-roll-list">
      {entries.map((entry) => (
        <CustomRollRow
          key={entry.id}
          entry={entry}
          onRoll={onRoll}
          onNotationChange={onNotationChange}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
}
