import { useEffect, useState } from "react";
import OBR from "@owlbear-rodeo/sdk";
import { checkDicePlusReady } from "../obr/broadcast";

export function useDicePlusReady(): boolean | null {
  const [ready, setReady] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    OBR.onReady(() => {
      checkDicePlusReady().then((result) => {
        if (!cancelled) setReady(result);
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return ready;
}
