import type { BuiltInRollEntry } from "../types";

interface Props {
  entry: BuiltInRollEntry;
  onRoll: (entry: BuiltInRollEntry) => void;
  onModifierChange: (id: string, modifier: number) => void;
}

export function RollRow({ entry, onRoll, onModifierChange }: Props) {
  function handleModifierChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = parseInt(e.target.value, 10);
    onModifierChange(entry.id, Number.isNaN(value) ? 0 : value);
  }

  return (
    <div className="roll-row">
      <button type="button" className="roll-row-label" onClick={() => onRoll(entry)}>
        {entry.label}
      </button>
      {!entry.hideModifier && (
        <input
          type="number"
          className="roll-row-modifier"
          value={entry.modifier}
          onChange={handleModifierChange}
          onClick={(e) => e.stopPropagation()}
          aria-label={`${entry.label} modifier`}
        />
      )}
    </div>
  );
}
