import { useEffect, useState } from "react";
import OBR from "@owlbear-rodeo/sdk";
import type { RollEntry, RollMode, RollTarget } from "./types";
import { useSheet } from "./hooks/useSheet";
import { useDicePlusReady } from "./hooks/useDicePlusReady";
import { sendRollRequest, onRollResult, onRollError } from "./obr/broadcast";
import { AdvantageToggle } from "./components/AdvantageToggle";
import { RollList } from "./components/RollList";
import { AddCustomRollForm } from "./components/AddCustomRollForm";
import "./App.css";

export default function App() {
  const {
    sheet,
    loaded,
    saveError,
    setModifier,
    addCustomEntry,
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
    } catch {
      setStatus("Failed to send roll request.");
    }
  }

  if (!loaded) {
    return <div className="app-loading">Loading character sheet…</div>;
  }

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
          entries={sheet.entries}
          onRoll={handleRoll}
          onModifierChange={setModifier}
          onRemove={removeEntry}
        />

        <AddCustomRollForm onAdd={addCustomEntry} />
      </div>
    </div>
  );
}
