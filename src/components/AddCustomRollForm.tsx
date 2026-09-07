import { useState } from "react";

interface Props {
  onAdd: (label: string, notation: string) => void;
}

export function AddCustomRollForm({ onAdd }: Props) {
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [notation, setNotation] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedLabel = label.trim();
    const trimmedNotation = notation.trim();
    if (!trimmedLabel || !trimmedNotation) return;
    onAdd(trimmedLabel, trimmedNotation);
    setLabel("");
    setNotation("");
    setOpen(false);
  }

  if (!open) {
    return (
      <button type="button" className="add-custom-open" onClick={() => setOpen(true)}>
        + Add Custom Roll
      </button>
    );
  }

  return (
    <form className="add-custom-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Name (e.g. Longsword Attack)"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        autoFocus
      />
      <input
        type="text"
        placeholder="Dice notation (e.g. 1d20+5, or 1d8+3 for damage)"
        value={notation}
        onChange={(e) => setNotation(e.target.value)}
      />
      <p className="add-custom-hint">
        Tip: include "Damage" in the name to get a Crit button that doubles the dice.
      </p>
      <div className="add-custom-actions">
        <button type="submit">Add</button>
        <button type="button" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </form>
  );
}
