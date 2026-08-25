import { useState } from "react";

interface Props {
  onAdd: (label: string, modifier: number, category: string) => void;
}

export function AddCustomRollForm({ onAdd }: Props) {
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [modifier, setModifier] = useState("0");
  const [category, setCategory] = useState("Custom");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedLabel = label.trim();
    if (!trimmedLabel) return;
    const parsedModifier = parseInt(modifier, 10);
    onAdd(trimmedLabel, Number.isNaN(parsedModifier) ? 0 : parsedModifier, category);
    setLabel("");
    setModifier("0");
    setCategory("Custom");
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
        type="number"
        placeholder="Modifier"
        value={modifier}
        onChange={(e) => setModifier(e.target.value)}
      />
      <input
        type="text"
        placeholder="Category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      />
      <div className="add-custom-actions">
        <button type="submit">Add</button>
        <button type="button" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </form>
  );
}
