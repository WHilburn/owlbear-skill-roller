import OBR from "@owlbear-rodeo/sdk";
import type { RollEntry, RollMode, RollTarget } from "../types";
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

export async function sendRollRequest(
  entry: RollEntry,
  mode: RollMode,
  rollTarget: RollTarget,
): Promise<string> {
  if (isCustomEntry(entry) && !entry.notation.trim()) {
    throw new Error(`"${entry.label}" has no dice notation set.`);
  }

  const rollId = `roll_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  const diceNotation = isCustomEntry(entry)
    ? withLabel(entry.notation.trim(), entry.label)
    : buildNotation(entry.modifier, mode, entry.label);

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
