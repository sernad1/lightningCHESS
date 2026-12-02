"use client";

import Link from "next/link";
import {
  Bot,
  Clock,
  Plus,
  Minus,
  Equal,
  ArrowLeft,
  Eye,
  Swords,
} from "lucide-react";
import { HistoryGameItem } from "@/actions/history";

interface HistoryViewProps {
  games: HistoryGameItem[];
}

const TIME_LABELS: Record<string, string> = {
  BULLET: "1 min",
  BLITZ: "3 min",
  RAPID: "10 min",
  CLASSICAL: "30 min",
  CHESS960: "10 min",
};

function getOutcomeBadge(game: HistoryGameItem) {
  if (!game.result || game.result === "DRAW") {
    return {
      whiteScore: "½",
      blackScore: "½",
      icon: <Equal className="w-3.5 h-3.5 text-main-darkest stroke-[3]" />,
      bg: "bg-main-accent",
      label: "Remis",
    };
  }

  const userWon =
    (game.result === "WHITE_WIN" && game.userSide === "w") ||
    (game.result === "BLACK_WIN" && game.userSide === "b");

  return {
    whiteScore: game.result === "WHITE_WIN" ? "1" : "0",
    blackScore: game.result === "BLACK_WIN" ? "1" : "0",
    icon: userWon ? (
      <Plus className="w-3.5 h-3.5 text-main-darkest stroke-[3]" />
    ) : (
      <Minus className="w-3.5 h-3.5 text-main-white stroke-[3]" />
    ),
    bg: userWon ? "bg-emerald-400" : "bg-rose-400",
    label: userWon ? "Wygrana" : "Przegrana",
  };
}

export default function HistoryView({ games }: HistoryViewProps) {
  return (
    <div className="max-w-5xl mx-auto min-h-full space-y-8 text-main-white pb-20 md:pb-10">
      <header className="border-b border-main-dark/60 pb-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <Link
            href="/"
            className="p-2.5 rounded-xl bg-main-darkest/80 hover:bg-main-dark/60 border border-main-dark/60 text-main-accent transition-colors"
            title="Powrót do menu"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-main-white">
              Historia partii
            </h1>
            <p className="text-sm text-main-light mt-1">
              Przeglądaj rozegrane partie i analizuj przebieg ruchów
            </p>
          </div>
        </div>
      </header>

      {games.length === 0 ? (
        <div className="bg-main-darkest/80 border border-main-dark/60 rounded-2xl p-12 text-center shadow-lg space-y-4">
          <Swords className="w-10 h-10 text-main-accent mx-auto opacity-80" />
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-main-white">
              Brak rozegranych partii
            </h2>
            <p className="text-sm text-main-light">
              Rozegraj swoją pierwszą partię online lub z botem, aby zobaczyć ją
              tutaj.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-main-accent text-main-darkest font-semibold text-sm hover:opacity-90 transition-opacity"
          >
            Zagraj teraz
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {games.map((game) => {
            const outcome = getOutcomeBadge(game);

            return (
              <div
                key={game.id}
                className="grid grid-cols-12 items-center gap-4 px-5 py-4 bg-main-darkest/80 hover:bg-main-darkest border border-main-dark/60 rounded-2xl shadow-lg transition-colors"
              >
                {/* Tryb gry / Tempo */}
                <div className="col-span-3 sm:col-span-2 flex flex-col items-center justify-center text-center gap-1">
                  {game.matchType === "VS_AI" ? (
                    <>
                      <Bot className="w-6 h-6 text-main-accent" />
                      <span className="text-xs font-medium text-main-light">
                        vs Bot
                      </span>
                    </>
                  ) : (
                    <>
                      <Clock className="w-6 h-6 text-main-accent" />
                      <span className="text-xs font-medium text-main-light">
                        {TIME_LABELS[game.timeControlMode] ??
                          game.timeControlMode}
                      </span>
                    </>
                  )}
                </div>

                {/* Gracze */}
                <div className="col-span-9 sm:col-span-4 space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 truncate">
                    <span className="w-3 h-3 rounded-xs bg-main-white border border-main-dark shrink-0" />
                    <span className="text-sm font-semibold text-main-white truncate">
                      {game.whitePlayer.username}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 truncate">
                    <span className="w-3 h-3 rounded-xs bg-main-darkest border border-main-light/40 shrink-0" />
                    <span className="text-sm font-semibold text-main-white/90 truncate">
                      {game.blackPlayer.username}
                    </span>
                  </div>
                </div>

                {/* Wynik */}
                <div className="col-span-4 sm:col-span-2 flex items-center justify-start sm:justify-center gap-3">
                  <div className="flex flex-col text-xs font-bold leading-5 text-main-white">
                    <span>{outcome.whiteScore}</span>
                    <span>{outcome.blackScore}</span>
                  </div>
                  <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center ${outcome.bg}`}
                    title={outcome.label}
                  >
                    {outcome.icon}
                  </div>
                </div>

                {/* Przycisk Przeglądaj */}
                <div className="col-span-4 sm:col-span-2 flex justify-center">
                  <Link
                    href={`/history/${game.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-main-dark/60 hover:bg-main-dark border border-main-dark text-sm font-semibold text-main-accent transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Przeglądaj</span>
                  </Link>
                </div>

                {/* Liczba ruchów i data */}
                <div className="col-span-4 sm:col-span-2 flex flex-col items-end justify-center text-xs">
                  <span className="font-semibold text-main-white">
                    {game.movesCount} ruchów
                  </span>
                  <span className="text-main-light/80 mt-0.5">
                    {game.createdAt}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
