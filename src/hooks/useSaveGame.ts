import { useEffect, useRef } from "react";
import { useGameId, useGameIsSaved, useGameResult, useGameStatus, useGameStore, useGameStoreActions} from "@/stores/useGameStore";
import { saveCompletedGame } from "@/actions/savegame";

export function useSaveGame() {
  const id = useGameId();
  const status = useGameStatus();
  const result = useGameResult();
  const isSaved = useGameIsSaved();
  const { markAsSaved } = useGameStoreActions();
  const inFlightGameIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (status !== "COMPLETED" || isSaved || !id || !result) return;
    if (inFlightGameIdRef.current === id) return;

    inFlightGameIdRef.current = id;
    const { matchType, timeControlMode, playerSide, pgn, fen, whiteTimeMs, blackTimeMs } =
      useGameStore.getState();

    saveCompletedGame({id, matchType, timeControlMode, playerSide, result, pgn, fen, whiteTimeMs, blackTimeMs})
      .then((res) => {
        if (res.ok) {
          markAsSaved();
        } else {
          inFlightGameIdRef.current = null;
          console.error("Save game failed:", res.error);
        }
      })
      .catch((err) => {
        inFlightGameIdRef.current = null;
        console.error("Save game error:", err);
      });
  }, [status, isSaved, id, result, markAsSaved]);
}