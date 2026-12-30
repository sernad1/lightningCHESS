"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useGameAIDifficulty, useGameMatchType, useGameStoreActions, useGameTimeControlMode} from "@/stores/useGameStore";
import { usePreferencesActions, usePreferredSide} from "@/stores/usePreferencesStore";
import { resolveStartingSide } from "@/lib/services/resolveStartingColor";
import { STARTING_TIME_MS } from "@/lib/constants";
import { AI_DIFFICULTIES, TIME_MODES } from "@/lib/ai/constants";



export function GameSetupCard() {
  const preferredSide = usePreferredSide();
  const timeControlMode = useGameTimeControlMode();
  const matchType = useGameMatchType();
  const aiDifficulty = useGameAIDifficulty();
  const { initGame, setMatchType, setTimeControlMode, setAiDifficulty } = useGameStoreActions();
  const { setPreferedSide } = usePreferencesActions();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStartGame = () => {
    setIsLoading(true);
    const playerSide = resolveStartingSide(preferredSide);
    initGame({ id: `local-${Date.now()}`, matchType, timeControlMode, aiDifficulty, timeMs: STARTING_TIME_MS[timeControlMode], playerSide});
  };

  return (
    <div className="w-full max-w-xl space-y-7 text-main-white">
      <div className="space-y-2.5">
        <span className="block text-xs font-semibold uppercase tracking-wider text-main-light/70">Przeciwnik</span>
        <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-main-dark/40">
          <button type="button" onClick={() => setMatchType("ONLINE")}
            className={`py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
              matchType === "ONLINE" ? "bg-main-accent text-main-darkest shadow-sm" : "text-main-light hover:text-main-white"}`}>
            Online
          </button>
          <button type="button" onClick={() => setMatchType("VS_AI")}
            className={`py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
              matchType === "VS_AI" ? "bg-main-accent text-main-darkest shadow-sm" : "text-main-light hover:text-main-white"}`}>
            Bot
          </button>
        </div>
      </div>

      <div className="space-y-2.5">
        <span className="block text-xs font-semibold uppercase tracking-wider text-main-light/70">{matchType === "ONLINE" ? "Czas gry" : "Poziom trudności"}</span>
          {matchType === "ONLINE" ? (
            <div className="grid grid-cols-3 gap-3">
              {TIME_MODES.map((mode) => {
                const isActive = timeControlMode === mode.id;
                return (
                  <button key={mode.id} type="button" onClick={() => setTimeControlMode(mode.id)}
                    className={`py-4 px-3 rounded-2xl transition-all duration-200 cursor-pointer flex flex-col items-center justify-center ${
                      isActive ? "bg-main-dark text-main-white ring-2 ring-main-accent"
                        : "bg-main-dark/35 text-main-light hover:bg-main-dark/60 hover:text-main-white"}`}>
                    <span className="font-bold text-base">{mode.label}</span>
                    <span className={`text-xs mt-0.5 ${isActive ? "text-main-accent font-medium" : "text-main-light/70"}`}>
                      {mode.time}
                    </span>
                  </button>
                );
            })}
          </div>
          ): (
            <div className="grid grid-cols-3 gap-3">
              {AI_DIFFICULTIES.map((difficulty) => {
                const isActive = aiDifficulty === difficulty.value;
                return (
                  <button key={difficulty.value} type="button" onClick={()=> setAiDifficulty(difficulty.value)}
                    className={`py-4 px-3 rounded-2xl transition-all duration-200 cursor-pointer flex flex-col items-center justify-center ${
                      isActive ? "bg-main-dark text-main-white ring-2 ring-main-accent"
                        : "bg-main-dark/35 text-main-light hover:bg-main-dark/60 hover:text-main-white"}`}>
                    <span className="font-bold text-base">{difficulty.label}</span>
                  </button>
                )
              })}
            </div>
          )}
      </div>

      <div className="space-y-2.5">
        <span className="block text-xs font-semibold uppercase tracking-wider text-main-light/70">Grać za ...</span>
        <div className="grid grid-cols-3 p-1.5 rounded-2xl bg-main-dark/40 gap-1.5">
          <button type="button" onClick={() => setPreferedSide("w")}
            className={`py-2.5 px-3 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 ${
              preferredSide === "w" ? "bg-main-white text-main-darkest shadow-sm" : "text-main-light hover:text-main-white"}`}>
            <span className="w-3 h-3 rounded-full bg-main-white border border-main-darkest/20" />
            Białych
          </button>

          <button type="button" onClick={() => setPreferedSide("random")}
            className={`py-2.5 px-3 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 ${
              preferredSide === "random" ? "bg-main-dark text-main-white ring-1 ring-main-accent shadow-sm"
                : "text-main-light hover:text-main-white"}`}>
            <span className="w-3 h-3 rounded-full bg-gradient-to-r from-main-white to-main-darkest border border-main-light/40" />
            Losowo
          </button>

          <button type="button" onClick={() => setPreferedSide("b")}
            className={`py-2.5 px-3 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 ${
              preferredSide === "b" ? "bg-main-darkest text-main-white ring-1 ring-main-light/40 shadow-sm"
                : "text-main-light hover:text-main-white"}`}>
            <span className="w-3 h-3 rounded-full bg-main-darkest border border-main-light/40" />
            Czarnych
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs font-medium">
          {error}
        </div>
      )}

      <Button type="button" onClick={handleStartGame} disabled={isLoading}
        className="w-full bg-main-accent hover:bg-main-accent/90 active:scale-[0.99] text-main-darkest font-bold text-base py-6 rounded-2xl shadow-lg shadow-main-accent/15 transition-all duration-200 cursor-pointer disabled:opacity-50">
        {isLoading ? "Tworzenie partii..." : "Graj"}
      </Button>
    </div>
  );
}
