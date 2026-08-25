import type { RollEntry } from "../types";

interface Props {
  entry: RollEntry;
  onRoll: (entry: RollEntry) => void;
  onModifierChange: (id: string, modifier: number) => void;
  onRemove: (id: string) => void;
}

export function RollRow({ entry, onRoll, onModifierChange, onRemove }: Props) {
  function handleModifierChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = parseInt(e.target.value, 10);
    onModifierChange(entry.id, Number.isNaN(value) ? 0 : value);
  }

  return (
    <div className="roll-row">
      <button type="button" className="roll-row-label" onClick={() => onRoll(entry)}>
        {entry.label}
      </button>
      <input
        type="number"
        className="roll-row-modifier"
        value={entry.modifier}
        onChange={handleModifierChange}
        onClick={(e) => e.stopPropagation()}
        aria-label={`${entry.label} modifier`}
      />
      {entry.isCustom && (
        <button
          type="button"
          className="roll-row-remove"
          onClick={() => onRemove(entry.id)}
          aria-label={`Remove ${entry.label}`}
        >
          ×
        </button>
      )}
    </div>
  );
}
