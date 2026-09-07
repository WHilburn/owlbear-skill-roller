import d4 from "../assets/dice/d4.svg?raw";
import d6 from "../assets/dice/d6.svg?raw";
import d8 from "../assets/dice/d8.svg?raw";
import d10 from "../assets/dice/d10.svg?raw";
import d12 from "../assets/dice/d12.svg?raw";
import d20 from "../assets/dice/d20.svg?raw";

// game-icons.net "dice showing number" icons (CC BY 3.0) — each is a black
// background square path followed by a white glyph path. We hide the
// background and recolor the glyph to currentColor via CSS (see .dice-icon
// in App.css), rather than editing the source files.
const DICE_SVG: Record<number, string> = { 4: d4, 6: d6, 8: d8, 10: d10, 12: d12, 20: d20 };

interface Props {
  sides: number;
  size?: number;
}

export function DiceIcon({ sides, size = 20 }: Props) {
  const svg = DICE_SVG[sides];
  if (!svg) return null;

  return (
    <span
      className="dice-icon"
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
