import { Color } from "chess.js";
import { useGameBlackTime, useGameMatchType, useGameMoveTurn, useGamePieces, useGameResult, useGameStatus, useGameWhiteTime} from "@/stores/useGameStore";
import { getMaterialAdvantage } from "@/lib/services/getMaterialAdvantage";
import { useMemo } from "react";

interface PlayerInfoBarProps {
  side: Color;
  username?: string;
}

function formatTime(ms: number) {
  const clamped = Math.max(0, ms);

  if (clamped < 10_000) {
    const seconds = Math.floor(clamped / 1000);
    const tenths = Math.floor((clamped % 1000) / 100);
    return `0:${seconds.toString().padStart(2, "0")}.${tenths}`;
  }

  const totalSeconds = Math.ceil(clamped / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export default function PlayerInfoBar({ side, username }: PlayerInfoBarProps) {
  const status = useGameStatus();
  const result = useGameResult();
  const turn = useGameMoveTurn();
  const whiteTimeMs = useGameWhiteTime();
  const blackTimeMs = useGameBlackTime();
  const pieces = useGamePieces();
  const matchType = useGameMatchType();
  const isWhite = side === "w";
  const isGameOver = status === "COMPLETED";
  const isActive = !isGameOver && turn === side;
  const hasWon = isGameOver && result === (isWhite ? "WHITE_WIN" : "BLACK_WIN");
  const timeMs = isWhite ? whiteTimeMs : blackTimeMs;
  const materialAdvantage = useMemo(() => getMaterialAdvantage(pieces)[side],[side, pieces]);
  const isLowTime = isActive && timeMs <= 20_000;
  

  return (
    <div className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl transition-all duration-200 ${
        isActive || hasWon ? "bg-main-dark/65 ring-1 ring-main-accent shadow-sm" : "bg-main-dark/30"}`}>
      <div className="flex items-center gap-2.5">
        <div
          className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm ${
            isWhite ? "bg-main-white text-main-darkest font-bold" : "bg-main-darkest text-main-white"}`}>
          {isWhite ? "♔" : "♚"}
        </div>
        <span className="font-semibold text-sm text-main-white">{!username ? isWhite ? "Białe" : "Czarne" : username}</span>
        {materialAdvantage > 0 && (
          <span className="text-xs font-mono font-semibold px-1.5 py-0.5 rounded-md bg-main-darkest/70 text-main-light">
            +{materialAdvantage}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        {hasWon && (
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-main-accent text-main-darkest">Wygrana</span>
        )}
        {isGameOver && result === "DRAW" && (
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-main-dark text-main-light">Remis</span>
        )}
        {matchType === "ONLINE" && (
          <span className={`font-mono text-sm font-bold px-3 py-1 rounded-lg 
            ${isLowTime ? "bg-red-950/80 text-red-300 ring-1 ring-red-500/80" : isActive 
            ? "bg-main-darkest text-main-white ring-1 ring-main-accent/60" : "bg-main-darkest/60 text-main-light"}`}>
            {formatTime(timeMs)}
          </span>
        )}

      </div>
    </div>
  );
}