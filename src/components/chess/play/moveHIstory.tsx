"use client";

import { useGamePgn } from "@/stores/useGameStore";

export default function MoveHistory() {
  const pgn = useGamePgn();

  const cleanMoves = pgn ? pgn.replace(/\[[^\]]*\]\s*/g, "").replace(/\*$/, "").trim() : "";
  const movePairs = cleanMoves ? cleanMoves.split(/\d+\.\s*/).filter(Boolean).map((pair, index) => {
          const [white, black] = pair.trim().split(/\s+/);
          return { number: index + 1, white: white || "", black: black || "" };
        }) : [];

  return (
    <div className="flex-1 min-h-0 flex flex-col p-4 sm:p-5">
      <span className="text-xs font-semibold uppercase tracking-wider text-main-light/80 mb-2.5">Historia ruchów</span>

      <div className="flex-1 min-h-0 max-h-60 lg:max-h-none w-full rounded-xl bg-main-darkest/70 text-sm font-mono text-main-white overflow-y-auto">
        {movePairs.length > 0 ? (
          <div className="divide-y divide-main-dark/40">
            {movePairs.map((m) => (
              <div key={m.number} className="grid grid-cols-[2.5rem_1fr_1fr] items-center px-3 py-2 hover:bg-main-dark/30 transition-colors">
                <span className="text-main-light/60 text-xs">{m.number}.</span>
                <span className="font-semibold text-main-white">{m.white}</span>
                <span className="font-semibold text-main-light">{m.black}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-3.5 text-main-light/50 italic">Brak wykonanych ruchów. Rozpocznij partię białymi.</div>
        )}
      </div>
    </div>
  );
}