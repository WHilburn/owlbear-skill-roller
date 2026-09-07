import OBR from "@owlbear-rodeo/sdk";
import type { CustomRollEntry, RollEntry, RollMode, RollTarget } from "../types";
import { isCustomEntry } from "../types";

export const DICE_PLUS_SOURCE = "owlbear-skill-roller";

const READY_CHANNEL = "dice-plus/isReady";
const ROLL_REQUEST_CHANNEL = "dice-plus/roll-request";
const ROLL_RESULT_CHANNEL = `${DICE_PLUS_SOURCE}/roll-result`;
const ROLL_ERROR_CHANNEL = `${DICE_PLUS_SOURCE}/roll-error`;

// Dice+ labels run to the end of the notation and can't contain +, -, *, /, a
// comma, or a closing paren (those terminate the label / expression).
function sanitizeLabel(label: string): string {
  return label.replace(/[+\-*/,()]/g, "").trim();
}

// Appends "#Label" unless the notation already carries its own label (a
// custom roll's free-form notation may already include one).
function withLabel(notation: string, label?: string): string {
  if (notation.includes("#")) return notation;
  const cleanLabel = label ? sanitizeLabel(label) : "";
  return cleanLabel ? `${notation} #${cleanLabel}` : notation;
}

export function buildNotation(modifier: number, mode: RollMode, label?: string): string {
  const sign = modifier < 0 ? "-" : "+";
  const abs = Math.abs(modifier);
  const modSuffix = abs === 0 ? "" : `${sign}${abs}`;

  let notation: string;
  switch (mode) {
    case "advantage":
      notation = `2d20kh1${modSuffix}`;
      break;
    case "disadvantage":
      notation = `2d20kl1${modSuffix}`;
      break;
    default:
      notation = `1d20${modSuffix}`;
  }

  return withLabel(notation, label);
}

interface SimpleD20Parts {
  modifier: number;
  // Any trailing "#..." label the player typed into the notation themselves.
  trailing: string;
}

// Recognizes only a single flat d20 roll ("1d20+3", "d20-2", "1d20"), with an
// optional player-typed "#label" tail. Anything else (multiple dice, other
// dice types, an already-baked-in kh1/kl1, math beyond one +/- modifier) is
// too ambiguous to rewrite for advantage/disadvantage, so it's left alone.
function parseSimpleD20(notation: string): SimpleD20Parts | null {
  const match = /^\s*1?[dD]20\s*(?:([+-])\s*(\d+))?\s*(#.*)?$/.exec(notation.trim());
  if (!match) return null;
  const [, sign, magnitude, trailing] = match;
  const modifier = magnitude ? (sign === "-" ? -1 : 1) * parseInt(magnitude, 10) : 0;
  return { modifier, trailing: trailing ?? "" };
}

// Whether a custom roll's notation is simple enough to have advantage or
// disadvantage applied to it.
export function isEligibleForAdvantage(notation: string): boolean {
  return parseSimpleD20(notation) !== null;
}

function applySimpleD20Mode(notation: string, mode: RollMode): string {
  if (mode === "normal") return notation;
  const parsed = parseSimpleD20(notation);
  if (!parsed) return notation;

  const sign = parsed.modifier < 0 ? "-" : "+";
  const abs = Math.abs(parsed.modifier);
  const modSuffix = abs === 0 ? "" : `${sign}${abs}`;
  const dice = mode === "advantage" ? "2d20kh1" : "2d20kl1";
  return parsed.trailing ? `${dice}${modSuffix} ${parsed.trailing}` : `${dice}${modSuffix}`;
}

// Whether a custom roll should get a Crit button (doubles its dice count).
export function isDamageRoll(label: string): boolean {
  return /damage/i.test(label);
}

// A keep/drop modifier (kh1, kl2, dh1, dl1, ...) already baked into the
// notation means blindly doubling the dice count would silently change what
// the roll means (e.g. "2d12kh1" — best of 2 — would become "4d12kh1", best
// of 4, not "the crit-doubled roll"). That transform depends on what the
// original notation was modeling and can't be inferred safely, so we refuse
// rather than produce a quietly-wrong number.
export function hasKeepDropModifier(notation: string): boolean {
  // Only scan the dice expression, not any "#label" tail — an ordinary
  // English word in a label (e.g. "handle") can otherwise false-positive.
  const hashIndex = notation.indexOf("#");
  const dicePart = hashIndex === -1 ? notation : notation.slice(0, hashIndex);
  return /[kd][hl]\d*/i.test(dicePart);
}

interface SavageAttackerParts {
  sides: number;
  modifier: number;
  // Any trailing "#..." label the player typed into the notation themselves.
  trailing: string;
}

// Recognizes exactly "2dMkh1[+/-X]" — Savage Attacker's actual mechanic
// (reroll the damage die once, keep the higher single die). Any other
// keep/drop shape (kl, kh2+, dh/dl, a count other than 2, extra dice terms)
// isn't this specific, well-defined feature, so it's left to the general
// "too complex" refusal instead of guessing.
function parseSavageAttackerRoll(notation: string): SavageAttackerParts | null {
  const hashIndex = notation.indexOf("#");
  const dicePart = (hashIndex === -1 ? notation : notation.slice(0, hashIndex)).replace(
    /\s+/g,
    "",
  );
  const trailing = hashIndex === -1 ? "" : notation.slice(hashIndex);

  const match = /^2d(\d+)kh1(?:([+-])(\d+))?$/i.exec(dicePart);
  if (!match) return null;
  const [, sidesStr, sign, magnitude] = match;
  const modifier = magnitude ? (sign === "-" ? -1 : 1) * parseInt(magnitude, 10) : 0;
  return { sides: parseInt(sidesStr, 10), modifier, trailing };
}

// A crit doubles the weapon's base damage die (the single die Savage
// Attacker's kh1 was already picking the better of), then Savage Attacker's
// own "reroll and keep the higher total" reapplies to that doubled pool —
// i.e. roll the doubled dice twice and keep the better *sum*, not just the
// better single die. Dice+'s Grouped Rolls syntax expresses that directly:
// (2dM, 2dM)kh1.
function buildSavageAttackerCritNotation(parts: SavageAttackerParts): string {
  const sign = parts.modifier < 0 ? "-" : "+";
  const abs = Math.abs(parts.modifier);
  const modSuffix = abs === 0 ? "" : `${sign}${abs}`;
  const base = `(2d${parts.sides}, 2d${parts.sides})kh1${modSuffix}`;
  return parts.trailing ? `${base} ${parts.trailing}` : base;
}

// Doubles the count of every dice term (e.g. "2d6+3" -> "4d6+3"), leaving any
// "#label" tail untouched so stray digits in the label text aren't affected.
export function doubleDiceForCrit(notation: string): string {
  const hashIndex = notation.indexOf("#");
  const dicePart = hashIndex === -1 ? notation : notation.slice(0, hashIndex);
  const labelPart = hashIndex === -1 ? "" : notation.slice(hashIndex);

  const doubled = dicePart.replace(
    /(\d*)d(\d+)/gi,
    (_match, countStr: string, sides: string) => {
      const count = countStr ? parseInt(countStr, 10) : 1;
      return `${count * 2}d${sides}`;
    },
  );

  return labelPart ? `${doubled}${labelPart}` : doubled;
}

export async function checkDicePlusReady(timeoutMs = 1000): Promise<boolean> {
  const requestId = crypto.randomUUID();

  return new Promise((resolve) => {
    const unsubscribe = OBR.broadcast.onMessage(READY_CHANNEL, (event) => {
      const data = event.data as { requestId?: string; ready?: boolean };
      if (data.ready && data.requestId === requestId) {
        unsubscribe();
        resolve(true);
      }
    });

    OBR.broadcast
      .sendMessage(
        READY_CHANNEL,
        { requestId, timestamp: Date.now() },
        { destination: "ALL" },
      )
      .catch(() => {
        unsubscribe();
        resolve(false);
      });

    setTimeout(() => {
      unsubscribe();
      resolve(false);
    }, timeoutMs);
  });
}

export interface RollResultMessage {
  rollId: string;
  playerId: string;
  playerName: string;
  rollTarget: RollTarget;
  timestamp: number;
  result: {
    rollId: string;
    diceNotation: string;
    totalValue: number;
    rollSummary: string;
  };
}

export interface RollErrorMessage {
  rollId: string;
  error: string;
  notation: string;
}

export function onRollResult(callback: (message: RollResultMessage) => void) {
  return OBR.broadcast.onMessage(ROLL_RESULT_CHANNEL, (event) => {
    callback(event.data as RollResultMessage);
  });
}

export function onRollError(callback: (message: RollErrorMessage) => void) {
  return OBR.broadcast.onMessage(ROLL_ERROR_CHANNEL, (event) => {
    callback(event.data as RollErrorMessage);
  });
}

async function dispatchRoll(diceNotation: string, rollTarget: RollTarget): Promise<string> {
  const rollId = `roll_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

  await OBR.broadcast.sendMessage(
    ROLL_REQUEST_CHANNEL,
    {
      rollId,
      playerId: await OBR.player.getId(),
      playerName: await OBR.player.getName(),
      rollTarget,
      diceNotation,
      showResults: true,
      timestamp: Date.now(),
      source: DICE_PLUS_SOURCE,
    },
    { destination: "ALL" },
  );

  return rollId;
}

export async function sendRollRequest(
  entry: RollEntry,
  mode: RollMode,
  rollTarget: RollTarget,
): Promise<string> {
  if (isCustomEntry(entry) && !entry.notation.trim()) {
    throw new Error(`"${entry.label}" has no dice notation set.`);
  }

  const diceNotation = isCustomEntry(entry)
    ? withLabel(applySimpleD20Mode(entry.notation.trim(), mode), entry.label)
    : buildNotation(entry.modifier, mode, entry.label);

  return dispatchRoll(diceNotation, rollTarget);
}

export interface CritRollResult {
  rollId: string;
  // Set when we had to assume something non-obvious (Savage Attacker) to
  // build the crit notation, so the caller can tell the player what we did.
  note?: string;
}

export async function sendCritRollRequest(
  entry: CustomRollEntry,
  rollTarget: RollTarget,
): Promise<CritRollResult> {
  const notation = entry.notation.trim();
  if (!notation) {
    throw new Error(`"${entry.label}" has no dice notation set.`);
  }

  let coreNotation: string;
  let note: string | undefined;

  if (hasKeepDropModifier(notation)) {
    const savageAttacker = parseSavageAttackerRoll(notation);
    if (!savageAttacker) {
      throw new Error(
        `"${entry.label}" has a keep/drop modifier that isn't a plain "2d#kh1" ` +
          `(Savage Attacker) roll, so it can't be auto-crit safely. Add a ` +
          `separate custom roll with the crit notation you want for this one.`,
      );
    }
    coreNotation = buildSavageAttackerCritNotation(savageAttacker);
    note =
      `Assuming Savage Attacker on "${entry.label}": doubled the d${savageAttacker.sides} ` +
      `for the crit, then rerolled the whole doubled roll and kept the higher total. ` +
      `Sent as "${coreNotation}".`;
  } else {
    coreNotation = doubleDiceForCrit(notation);
  }

  const diceNotation = withLabel(coreNotation, `${entry.label} Crit`);
  const rollId = await dispatchRoll(diceNotation, rollTarget);
  return { rollId, note };
}

// A single die roll of any type (the quick-dice row in Misc). Advantage /
// disadvantage generalizes here to "roll two, keep the higher/lower" for
// whichever die was clicked, same mechanic as the d20 rows use.
export async function sendQuickDiceRoll(
  sides: number,
  mode: RollMode,
  rollTarget: RollTarget,
): Promise<string> {
  let notation: string;
  switch (mode) {
    case "advantage":
      notation = `2d${sides}kh1`;
      break;
    case "disadvantage":
      notation = `2d${sides}kl1`;
      break;
    default:
      notation = `1d${sides}`;
  }
  return dispatchRoll(notation, rollTarget);
}
