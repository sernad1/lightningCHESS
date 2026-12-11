"use client";

import { usePreferredViewMode } from "@/stores/usePreferencesStore";
import MoveHistory from "./moveHIstory";
import GameControls from "./gameControls";

interface GameSidebarProps {
  onFlipBoard: () => void;
}

export default function GameSidebar({ onFlipBoard }: GameSidebarProps) {
  const viewMode = usePreferredViewMode();

  return (
    <aside className="w-full max-w-[min(92vw,640px)] lg:w-96 lg:max-w-none lg:h-[min(650px,calc(100dvh-6rem))] xl:h-[calc(100dvh-8.25rem)] flex flex-col justify-between rounded-2xl bg-main-dark/30 border border-main-dark/60 shadow-xl overflow-hidden">      <div className="p-4 sm:p-5 bg-main-dark/40 border-b border-main-dark/60 space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="font-bold text-lg tracking-tight text-main-white">Partia Szachowa</h1>
          <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-main-darkest text-main-light uppercase tracking-wider">
            {viewMode}
          </span>
        </div>
      </div>

      <MoveHistory />
      <GameControls onFlipBoard={onFlipBoard} />
    </aside>
  );
}