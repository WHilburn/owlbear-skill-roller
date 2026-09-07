import type { BuiltInRollEntry, RollMode } from "../types";

interface Props {
  entry: BuiltInRollEntry;
  mode: RollMode;
  onRoll: (entry: BuiltInRollEntry) => void;
  onModifierChange: (id: string, modifier: number) => void;
}

export function RollRow({ entry, mode, onRoll, onModifierChange }: Props) {
  function handleModifierChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = parseInt(e.target.value, 10);
    onModifierChange(entry.id, Number.isNaN(value) ? 0 : value);
  }

  const rowClass = mode === "normal" ? "roll-row" : `roll-row roll-row-${mode}`;

  return (
    <div className={rowClass}>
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
