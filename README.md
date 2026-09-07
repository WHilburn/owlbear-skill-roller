# D&D 5e Skill Roller

An Owlbear Rodeo extension for D&D 5e: a quick-access, per-player list of skills,
saving throws, and custom rolls (attacks, damage, etc.), each with a pre-filled
modifier. Click a row to roll it. Advantage/Disadvantage toggles in the sticky
header apply to the next roll only, then reset to normal. Simple and
lightweight by design, not a full character sheet.

Rolls are sent to the [Dice+](https://dice-plus.missinglinkdev.com) extension over
its broadcast API — Dice+ must also be installed in the room. Your list and
modifiers are saved to `localStorage` in this browser (and mirrored to your
player metadata as a best-effort extra), so they survive a reload.

## Development

```bash
npm install
npm run dev
```

The app only fully initializes inside a real Owlbear Rodeo room — `OBR.onReady`
never fires in a plain browser tab, so a bare `npm run dev` tab will just sit on
"Loading character sheet…". To actually exercise it:

1. Run `npm run dev` (defaults to `http://localhost:5173`).
2. In Owlbear Rodeo, open a room and add a custom extension pointing at
   `http://localhost:5173/manifest.json`.
3. Make sure the Dice+ extension is also installed in that room.
4. Open the Skill Roller action popover and use it from there.

## Build

```bash
npm run build   # type-checks and produces dist/
npm run lint
```

## Deploying

`npm run build` outputs a static `dist/` folder — host it anywhere that serves
static files (Vercel, Netlify, GitHub Pages, Cloudflare Pages, etc.) and point
Owlbear Rodeo's extension loader at `https://<your-host>/manifest.json`.

## Project layout

- `src/types.ts` — `RollEntry` (a `BuiltInRollEntry` / `CustomRollEntry` union),
  `CharacterSheet`, `RollMode` types.
- `src/data/defaultSkills.ts` — the default 5e skills, saves, and Misc (Initiative,
  Death Save) entries.
- `src/obr/metadata.ts` — load/save the character sheet (`localStorage` primary,
  player metadata mirrored) plus reconciliation of built-in entries on load.
- `src/obr/broadcast.ts` — Dice+ ready-check, notation builder, roll request/result/error.
- `src/hooks/useSheet.ts` — sheet state + persistence.
- `src/hooks/useDicePlusReady.ts` — ready-check on mount.
- `src/components/` — `RollList`/`RollRow` (Misc + ability skills/saves, two columns),
  `CustomRollList`/`CustomRollRow` (free-form notation rolls), `QuickDiceRow`/`DiceIcon`
  (flat d4–d100 buttons), `AdvantageToggle`, `AddCustomRollForm`.

## Credits

The d4/d6/d8/d10/d12/d20 icons in the quick-dice row are from
[game-icons.net](https://game-icons.net) (CC BY 3.0) — the d100 button reuses the
d10 icon twice since a d100 is physically two d10s.
