"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useGameMoveTurn, useGameStatus, useGameStoreActions } from "@/stores/useGameStore";
import { usePreferencesActions, usePreferredViewMode } from "@/stores/usePreferencesStore";

interface GameControlsProps {
  onFlipBoard: () => void;
}

export default function GameControls({ onFlipBoard }: GameControlsProps) {
  const status = useGameStatus();
  const turn = useGameMoveTurn();
  const { resetGame, endGame } = useGameStoreActions();
  const viewMode = usePreferredViewMode();
  const { setViewMode } = usePreferencesActions();
  const isGameOver = status === "COMPLETED";
  const handleResign = () => {
    if (isGameOver) return;
    endGame(turn === "w" ? "BLACK_WIN" : "WHITE_WIN", "COMPLETED", turn === "w" ? "Białe poddały partię" : "Czarne poddały partię");
  };

  return (
    <div className="p-4 sm:p-5 bg-main-dark/35 border-t border-main-dark/60 space-y-2.5">
      <Button type="button" variant="default" className="w-full bg-main-accent hover:bg-main-accent/90 active:scale-[0.99] text-main-darkest font-bold py-5 rounded-xl shadow-md transition-all cursor-pointer"
        onClick={() => setViewMode(viewMode === "2D" ? "3D" : "2D")}>
        Przełącz na widok {viewMode === "2D" ? "3D" : "2D"}
      </Button>

      <div className="grid grid-cols-3 gap-2">
        <Button type="button" variant="ghost" className="w-full bg-main-dark/50 hover:bg-main-dark text-main-light hover:text-main-white font-medium py-5 rounded-xl transition-all cursor-pointer text-xs sm:text-sm"
          onClick={resetGame}>
          Resetuj
        </Button>

        <Button type="button" variant="ghost" className="w-full bg-main-dark/50 hover:bg-main-dark text-main-light hover:text-main-white font-medium py-5 rounded-xl transition-all cursor-pointer text-xs sm:text-sm"
          onClick={onFlipBoard}>
          Odwróć
        </Button>

        <Button type="button" variant="ghost" disabled={isGameOver} className="w-full bg-red-950/40 hover:bg-red-900/60 text-red-200 hover:text-white font-medium py-5 rounded-xl transition-all cursor-pointer disabled:opacity-40 text-xs sm:text-sm"
          onClick={handleResign}>
          Poddaj się
        </Button>
      </div>

      <Link href="/settings" className="block w-full">
        <Button type="button" variant="ghost" className="w-full bg-main-darkest/60 hover:bg-main-dark/60 text-main-light hover:text-main-white text-xs font-semibold py-4 rounded-xl transition-all cursor-pointer">
          Zmień motyw szachownicy
        </Button>
      </Link>
    </div>
  );
}