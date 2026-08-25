import type { CustomRollEntry } from "../types";

interface Props {
  entry: CustomRollEntry;
  onRoll: (entry: CustomRollEntry) => void;
  onNotationChange: (id: string, notation: string) => void;
  onRemove: (id: string) => void;
}

export function CustomRollRow({ entry, onRoll, onNotationChange, onRemove }: Props) {
  return (
    <div className="roll-row">
      <button type="button" className="roll-row-label" onClick={() => onRoll(entry)}>
        {entry.label}
      </button>
      <input
        type="text"
        className="roll-row-notation"
        value={entry.notation}
        placeholder="e.g. 1d8+3"
        onChange={(e) => onNotationChange(entry.id, e.target.value)}
        onClick={(e) => e.stopPropagation()}
        aria-label={`${entry.label} dice notation`}
      />
      <button
        type="button"
        className="roll-row-remove"
        onClick={() => onRemove(entry.id)}
        aria-label={`Remove ${entry.label}`}
      >
        ×
      </button>
    </div>
  );
}
