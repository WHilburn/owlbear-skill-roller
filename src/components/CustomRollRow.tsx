import type { CustomRollEntry, RollMode } from "../types";
import { isDamageRoll, isEligibleForAdvantage } from "../obr/broadcast";

interface Props {
  entry: CustomRollEntry;
  mode: RollMode;
  onRoll: (entry: CustomRollEntry) => void;
  onCrit: (entry: CustomRollEntry) => void;
  onNotationChange: (id: string, notation: string) => void;
  onRemove: (id: string) => void;
}

export function CustomRollRow({
  entry,
  mode,
  onRoll,
  onCrit,
  onNotationChange,
  onRemove,
}: Props) {
  const eligible = isEligibleForAdvantage(entry.notation);
  const showIneligibleNote = mode !== "normal" && !eligible;
  const rowClass =
    mode !== "normal" && eligible ? `roll-row roll-row-${mode}` : "roll-row";

  return (
    <div className="custom-roll-item">
      {showIneligibleNote && (
        <div className="roll-ineligible-note">
          Cannot add advantage/disadvantage to this roll
        </div>
      )}
      <div className={rowClass}>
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
        {isDamageRoll(entry.label) && (
          <button
            type="button"
            className="roll-row-crit"
            onClick={() => onCrit(entry)}
            aria-label={`Roll ${entry.label} as a critical hit`}
          >
            Crit
          </button>
        )}
        <button
          type="button"
          className="roll-row-remove"
          onClick={() => onRemove(entry.id)}
          aria-label={`Remove ${entry.label}`}
        >
          ×
        </button>
      </div>
    </div>
  );
}
