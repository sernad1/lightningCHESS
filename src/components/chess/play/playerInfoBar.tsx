import { Color } from "chess.js";
import { useGameBlackTime, useGameMoveTurn, useGameResult, useGameStatus, useGameWhiteTime} from "@/stores/useGameStore";

interface PlayerInfoBarProps {
  side: Color;
  username?: string;
}

function formatTime(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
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
  const isWhite = side === "w";
  const isGameOver = status === "COMPLETED";
  const isActive = !isGameOver && turn === side;
  const hasWon = isGameOver && result === (isWhite ? "WHITE_WIN" : "BLACK_WIN");
  const timeMs = isWhite ? whiteTimeMs : blackTimeMs;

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
      </div>

      <div className="flex items-center gap-2.5">
        {hasWon && (
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-main-accent text-main-darkest">Wygrana</span>
        )}
        {isGameOver && result === "DRAW" && (
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-main-dark text-main-light">Remis</span>
        )}
        <span
          className={`font-mono text-sm font-bold px-3 py-1 rounded-lg ${
            isActive ? "bg-main-darkest text-main-white ring-1 ring-main-accent/60" : "bg-main-darkest/60 text-main-light"}`}>
          {formatTime(timeMs)}
        </span>
      </div>
    </div>
  );
}