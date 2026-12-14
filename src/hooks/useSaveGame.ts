import { useEffect, useRef } from "react";
import { useGameBlackTime, useGameFen, useGameId, useGameIsSaved, useGameMatchType, useGamePgn, useGamePlayerSide, useGameResult,
  useGameStatus, useGameStoreActions, useGameTimeControlMode, useGameWhiteTime} from "@/stores/useGameStore";
import { saveCompletedGame } from "@/actions/savegame";

export function useSaveGame() {
  const id = useGameId();
  const matchType = useGameMatchType();
  const timeControlMode = useGameTimeControlMode();
  const playerSide = useGamePlayerSide();
  const status = useGameStatus();
  const result = useGameResult();
  const pgn = useGamePgn();
  const fen = useGameFen();
  const whiteTimeMs = useGameWhiteTime();
  const blackTimeMs = useGameBlackTime();
  const isSaved = useGameIsSaved();
  const { markAsSaved } = useGameStoreActions();
  const inFlightGameIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (status !== "COMPLETED" || isSaved || !id || !result) return;
    if (inFlightGameIdRef.current === id) return;

    inFlightGameIdRef.current = id;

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
  }, [status, isSaved, id, result, matchType, timeControlMode, playerSide, pgn, fen, whiteTimeMs, blackTimeMs, markAsSaved]);
}