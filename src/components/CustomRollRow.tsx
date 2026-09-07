import type { CustomRollEntry, RollMode } from "../types";
import { isDamageRoll, isEligibleForAdvantage } from "../obr/broadcast";

interface Props {
  entry: CustomRollEntry;
  mode: RollMode;
  onRoll: (entry: CustomRollEntry) => void;
  onCrit: (entry: CustomRollEntry) => void;
  onNotationChange: (id: string, notation: string) => void;
  onMove: (id: string, direction: "up" | "down") => void;
  onRemove: (id: string) => void;
  showReorder: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
}

export function CustomRollRow({
  entry,
  mode,
  onRoll,
  onCrit,
  onNotationChange,
  onMove,
  onRemove,
  showReorder,
  canMoveUp,
  canMoveDown,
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
        <input
          type="text"
          className="roll-row-notation"
          value={entry.notation}
          placeholder="e.g. 1d8+3"
          onChange={(e) => onNotationChange(entry.id, e.target.value)}
          onClick={(e) => e.stopPropagation()}
          aria-label={`${entry.label} dice notation`}
        />
        {showReorder && (
          <div className="roll-row-move-group">
            <button
              type="button"
              className="roll-row-move"
              disabled={!canMoveUp}
              onClick={() => onMove(entry.id, "up")}
              aria-label={`Move ${entry.label} up`}
            >
              ▲
            </button>
            <button
              type="button"
              className="roll-row-move"
              disabled={!canMoveDown}
              onClick={() => onMove(entry.id, "down")}
              aria-label={`Move ${entry.label} down`}
            >
              ▼
            </button>
          </div>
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
