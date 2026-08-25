import { useEffect, useState } from "react";
import OBR from "@owlbear-rodeo/sdk";
import { checkDicePlusReady } from "../obr/broadcast";

const RETRY_DELAY_MS = 3000;

// Dice+ can still be starting up when our popover first opens (e.g. both
// extensions loading at once when a room opens), so a single failed check
// isn't proof it's missing. Keep retrying quietly in the background and only
// report "not ready" if it never shows up; flip back to ready as soon as it
// responds so the warning banner clears itself without a reopen.
export function useDicePlusReady(): boolean | null {
  const [ready, setReady] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    let retryTimeout: ReturnType<typeof setTimeout> | undefined;
    let attempt = 0;

    async function check() {
      attempt++;
      const result = await checkDicePlusReady(1500);
      if (cancelled) return;
      if (result) {
        setReady(true);
        return;
      }
      // Only report "not ready" once a retry has also failed, so a slow
      // first response (both extensions still starting up) never flashes
      // the warning banner for something that resolves a moment later.
      if (attempt > 1) setReady(false);
      retryTimeout = setTimeout(check, RETRY_DELAY_MS);
    }

    OBR.onReady(() => {
      if (!cancelled) void check();
    });

    return () => {
      cancelled = true;
      if (retryTimeout) clearTimeout(retryTimeout);
    };
  }, []);

  return ready;
}
