import type { RollMode } from "../types";

interface Props {
  mode: RollMode;
  onChange: (mode: RollMode) => void;
}

export function AdvantageToggle({ mode, onChange }: Props) {
  function toggle(target: RollMode) {
    onChange(mode === target ? "normal" : target);
  }

  return (
    <div className="advantage-toggle">
      <button
        type="button"
        className={mode === "disadvantage" ? "active disadvantage" : "disadvantage"}
        onClick={() => toggle("disadvantage")}
      >
        Disadvantage
      </button>
      <button
        type="button"
        className={mode === "advantage" ? "active advantage" : "advantage"}
        onClick={() => toggle("advantage")}
      >
        Advantage
      </button>
    </div>
  );
}
