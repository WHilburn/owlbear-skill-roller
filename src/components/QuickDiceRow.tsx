import type { RollMode } from "../types";
import { DiceIcon } from "./DiceIcon";

const ROWS = [
  [4, 6, 8],
  [10, 12],
  [20, 100],
];

interface Props {
  mode: RollMode;
  onRoll: (sides: number) => void;
}

function DiceButton({
  sides,
  mode,
  onRoll,
}: {
  sides: number;
  mode: RollMode;
  onRoll: (sides: number) => void;
}) {
  const buttonClass =
    mode === "normal" ? "quick-dice-button" : `quick-dice-button roll-row-${mode}`;

  return (
    <button
      type="button"
      className={buttonClass}
      onClick={() => onRoll(sides)}
      aria-label={`Roll 1d${sides}`}
    >
      {sides === 100 ? (
        // d100 is physically two d10s (tens + ones), so show the d10 icon twice.
        <span className="dice-icon-pair">
          <DiceIcon sides={10} size={44} />
          <DiceIcon sides={10} size={44} />
        </span>
      ) : (
        <DiceIcon sides={sides} size={44} />
      )}
      <span>d{sides}</span>
    </button>
  );
}

export function QuickDiceRow({ mode, onRoll }: Props) {
  return (
    <div className="quick-dice-group">
      <div className="quick-dice-label">Roll without a modifier</div>
      <div className="quick-dice-rows">
        {ROWS.map((row) => (
          <div className="quick-dice-row" key={row.join("-")}>
            {row.map((sides) => (
              <DiceButton key={sides} sides={sides} mode={mode} onRoll={onRoll} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
