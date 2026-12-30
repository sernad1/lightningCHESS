import { useEffect, useRef } from "react";
import { useGameMatchType, useGameStatus, useGameStore, useGameStoreActions } from "@/stores/useGameStore";

const TICK_INTERVAL_MS = 100;

export function useGameClock() {
  const status = useGameStatus();
  const { tickClock } = useGameStoreActions();
  const matchType = useGameMatchType();
  const isFirstMove = useGameStore((state) => state.lastMove !== null);
  const lastTickRef = useRef<number | null>(null);

  useEffect(() => {
    if (status !== "IN_PROGRESS" || matchType !== "ONLINE" || !isFirstMove) {
      lastTickRef.current = null;
      return;
    }

    lastTickRef.current = Date.now();

    const interval = setInterval(() => {
      const now = Date.now();
      const delta = now - (lastTickRef.current ?? now);
      lastTickRef.current = now;
      tickClock(delta);
    }, TICK_INTERVAL_MS);

    return () => {
      clearInterval(interval);
      lastTickRef.current = null;
    };
  }, [status, tickClock, matchType, isFirstMove]);
}