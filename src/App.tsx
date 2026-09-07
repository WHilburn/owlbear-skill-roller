import { useEffect, useState } from "react";
import OBR from "@owlbear-rodeo/sdk";
import type { CustomRollEntry, RollEntry, RollMode, RollTarget } from "./types";
import { isBuiltInEntry, isCustomEntry } from "./types";
import { useSheet } from "./hooks/useSheet";
import { useDicePlusReady } from "./hooks/useDicePlusReady";
import {
  sendRollRequest,
  sendCritRollRequest,
  sendQuickDiceRoll,
  onRollResult,
  onRollError,
} from "./obr/broadcast";
import { AdvantageToggle } from "./components/AdvantageToggle";
import { RollList } from "./components/RollList";
import { CustomRollList } from "./components/CustomRollList";
import { AddCustomRollForm } from "./components/AddCustomRollForm";
import "./App.css";

export default function App() {
  const {
    sheet,
    loaded,
    saveError,
    setModifier,
    setNotation,
    addCustomEntry,
    moveCustomEntry,
    removeEntry,
    setRollTarget,
  } = useSheet();
  const dicePlusReady = useDicePlusReady();
  const [mode, setMode] = useState<RollMode>("normal");
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    let unsubscribeResult: (() => void) | undefined;
    let unsubscribeError: (() => void) | undefined;
    let cancelled = false;

    OBR.onReady(() => {
      if (cancelled) return;
      unsubscribeResult = onRollResult((message) => {
        setStatus(`${message.playerName}: ${message.result.rollSummary}`);
      });
      unsubscribeError = onRollError((message) => {
        setStatus(`Roll failed: ${message.error}`);
      });
    });

    return () => {
      cancelled = true;
      unsubscribeResult?.();
      unsubscribeError?.();
    };
  }, []);

  async function handleRoll(entry: RollEntry) {
    const rolledMode = mode;
    setMode("normal");
    try {
      await sendRollRequest(entry, rolledMode, sheet.rollTarget);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to send roll request.");
    }
  }

  async function handleCrit(entry: CustomRollEntry) {
    setMode("normal");
    try {
      const result = await sendCritRollRequest(entry, sheet.rollTarget);
      if (result.note) setStatus(result.note);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to send roll request.");
    }
  }

  async function handleQuickRoll(sides: number) {
    const rolledMode = mode;
    setMode("normal");
    try {
      await sendQuickDiceRoll(sides, rolledMode, sheet.rollTarget);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to send roll request.");
    }
  }

  if (!loaded) {
    return <div className="app-loading">Loading character sheet…</div>;
  }

  const builtIns = sheet.entries.filter(isBuiltInEntry);
  const customEntries = sheet.entries.filter(isCustomEntry);

  return (
    <div className="app">
      <div className="app-header">
        {dicePlusReady === false && (
          <div className="banner banner-warning">
            Dice+ not detected. Make sure the Dice+ extension is installed in this room.
          </div>
        )}

        {saveError && (
          <div className="banner banner-danger">Save failed: {saveError}</div>
        )}

        <div className="controls-row">
          <AdvantageToggle mode={mode} onChange={setMode} />
          <select
            value={sheet.rollTarget}
            onChange={(e) => setRollTarget(e.target.value as RollTarget)}
            aria-label="Roll visibility"
          >
            <option value="everyone">Everyone</option>
            <option value="self">Self</option>
            <option value="dm">GM + Self</option>
            <option value="gm_only">GM Only</option>
          </select>
        </div>

        {status && <div className="status-line">{status}</div>}
      </div>

      <div className="app-scroll">
        <RollList
          entries={builtIns}
          mode={mode}
          onRoll={handleRoll}
          onModifierChange={setModifier}
          onQuickRoll={handleQuickRoll}
        />

        <CustomRollList
          entries={customEntries}
          mode={mode}
          onRoll={handleRoll}
          onCrit={handleCrit}
          onNotationChange={setNotation}
          onMove={moveCustomEntry}
          onRemove={removeEntry}
        />

        <AddCustomRollForm onAdd={addCustomEntry} />
      </div>
    </div>
  );
}
