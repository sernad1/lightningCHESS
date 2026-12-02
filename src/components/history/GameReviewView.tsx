"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import {
  ArrowLeft,
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  FlipVertical2,
} from "lucide-react";
import ChessBoard from "@/components/chess/chessBoard";
import { useGameStoreActions } from "@/stores/useGameStore";
import { MOCK_GAMES } from "@/lib/mockHistory";

interface GameReviewViewProps {
  gameId: string;
}

export default function GameReviewView({ gameId }: GameReviewViewProps) {
  const game = useMemo(
    () => MOCK_GAMES.find((g) => g.id === gameId) ?? MOCK_GAMES[0],
    [gameId],
  );

  const { initGame, endGame } = useGameStoreActions();
  const [boardFlipped, setBoardFlipped] = useState(game.userSide === "b");
  const [currentMoveIndex, setCurrentMoveIndex] = useState(0);

  const { fens, movePairs } = useMemo(() => {
    const parser = new Chess();
    const positions: string[] = [parser.fen()];
    const sanList: string[] = [];

    if (game.pgn) {
      parser.loadPgn(game.pgn);
      const history = parser.history();
      parser.reset();

      for (const move of history) {
        parser.move(move);
        positions.push(parser.fen());
        sanList.push(move);
      }
    }

    const pairs: { moveNumber: number; white: string; black?: string }[] = [];
    for (let i = 0; i < sanList.length; i += 2) {
      pairs.push({
        moveNumber: Math.floor(i / 2) + 1,
        white: sanList[i],
        black: sanList[i + 1],
      });
    }

    return { fens: positions, movePairs: pairs };
  }, [game.pgn]);

  useEffect(() => {
    setBoardFlipped(game.userSide === "b");
    setCurrentMoveIndex(fens.length - 1);
  }, [game.id, game.userSide, fens.length]);

  useEffect(() => {
    const targetFen = fens[currentMoveIndex] ?? fens[0];
    initGame({
      id: game.id,
      matchType: game.matchType,
      timeControlMode: game.timeControlMode,
      playerSide: game.userSide,
      fen: targetFen,
    });
    endGame(game.result, "COMPLETED");
  }, [currentMoveIndex, fens, game, initGame, endGame]);

  const goFirst = useCallback(() => setCurrentMoveIndex(0), []);
  const goPrev = useCallback(
    () => setCurrentMoveIndex((prev) => Math.max(0, prev - 1)),
    [],
  );
  const goNext = useCallback(
    () => setCurrentMoveIndex((prev) => Math.min(fens.length - 1, prev + 1)),
    [fens.length],
  );
  const goLast = useCallback(
    () => setCurrentMoveIndex(fens.length - 1),
    [fens.length],
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goPrev, goNext]);

  const topPlayer = boardFlipped ? game.whitePlayer : game.blackPlayer;
  const bottomPlayer = boardFlipped ? game.blackPlayer : game.whitePlayer;

  return (
    <div className="max-w-6xl mx-auto min-h-full text-main-white pb-20 md:pb-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Lewa kolumna: Paski graczy + Szachownica (bez zegarów) */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          {/* Górny gracz */}
          <div className="flex items-center justify-between bg-main-darkest/80 border border-main-dark/60 rounded-2xl px-4 py-3 shadow-lg">
            <div className="flex items-center gap-2.5">
              <span
                className={`w-3.5 h-3.5 rounded-xs border border-main-light/40 ${
                  boardFlipped ? "bg-main-white" : "bg-main-darkest"
                }`}
              />
              <span className="font-semibold text-main-white">
                {topPlayer.username}
              </span>
              <span className="text-xs text-main-light/80">
                ({topPlayer.rating})
              </span>
            </div>
          </div>

          {/* Szachownica */}
          <div className="w-full aspect-square max-w-[640px] mx-auto rounded-2xl overflow-hidden border border-main-dark/60 shadow-lg">
            <ChessBoard boardFlipped={boardFlipped} />
          </div>

          {/* Dolny gracz */}
          <div className="flex items-center justify-between bg-main-darkest/80 border border-main-dark/60 rounded-2xl px-4 py-3 shadow-lg">
            <div className="flex items-center gap-2.5">
              <span
                className={`w-3.5 h-3.5 rounded-xs border border-main-light/40 ${
                  boardFlipped ? "bg-main-darkest" : "bg-main-white"
                }`}
              />
              <span className="font-semibold text-main-white">
                {bottomPlayer.username}
              </span>
              <span className="text-xs text-main-light/80">
                ({bottomPlayer.rating})
              </span>
            </div>
          </div>
        </div>

        {/* Prawa kolumna: Panel boczny z historią ruchów i nawigacją */}
        <div className="lg:col-span-5 bg-main-darkest/80 border border-main-dark/60 rounded-2xl shadow-lg flex flex-col h-[540px] lg:h-[690px]">
          {/* Nagłówek panelu */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-main-dark/60">
            <div className="flex items-center gap-3">
              <Link
                href="/history"
                className="p-2 rounded-xl bg-main-dark/60 hover:bg-main-dark text-main-accent transition-colors"
                title="Wróć do historii"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div>
                <h2 className="font-bold text-main-accent">Przegląd partii</h2>
                <p className="text-xs text-main-light/80">
                  Ruch {currentMoveIndex} z {fens.length - 1}
                </p>
              </div>
            </div>

            <button
              onClick={() => setBoardFlipped((prev) => !prev)}
              className="p-2 rounded-xl bg-main-dark/60 hover:bg-main-dark text-main-accent transition-colors"
              title="Obróć szachownicę"
            >
              <FlipVertical2 className="w-4 h-4" />
            </button>
          </div>

          {/* Lista ruchów */}
          <div className="flex-1 overflow-y-auto p-3">
            {movePairs.length === 0 ? (
              <p className="text-sm text-main-light/80 text-center py-8">
                Brak zapisanych ruchów w tej partii.
              </p>
            ) : (
              <table className="w-full text-sm">
                <tbody className="divide-y divide-main-dark/40">
                  {movePairs.map((pair) => {
                    const whitePly = (pair.moveNumber - 1) * 2 + 1;
                    const blackPly = whitePly + 1;

                    return (
                      <tr
                        key={pair.moveNumber}
                        className="hover:bg-main-dark/30 transition-colors"
                      >
                        <td className="py-1.5 px-2.5 text-main-light/60 w-12 font-mono">
                          {pair.moveNumber}.
                        </td>
                        <td className="py-1 px-1">
                          <button
                            onClick={() => setCurrentMoveIndex(whitePly)}
                            className={`w-full text-left px-3 py-1.5 rounded-lg font-medium transition-colors ${
                              currentMoveIndex === whitePly
                                ? "bg-main-accent/20 text-main-accent border border-main-accent/40"
                                : "text-main-white hover:bg-main-dark/60"
                            }`}
                          >
                            {pair.white}
                          </button>
                        </td>
                        <td className="py-1 px-1">
                          {pair.black && (
                            <button
                              onClick={() => setCurrentMoveIndex(blackPly)}
                              className={`w-full text-left px-3 py-1.5 rounded-lg font-medium transition-colors ${
                                currentMoveIndex === blackPly
                                  ? "bg-main-accent/20 text-main-accent border border-main-accent/40"
                                  : "text-main-white hover:bg-main-dark/60"
                              }`}
                            >
                              {pair.black}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Dolny pasek nawigacji po turach (|<  <  >  >|) */}
          <div className="p-4 border-t border-main-dark/60 bg-main-darkest rounded-b-2xl">
            <div className="grid grid-cols-4 gap-2.5">
              <button
                onClick={goFirst}
                disabled={currentMoveIndex === 0}
                className="flex items-center justify-center py-2.5 rounded-xl bg-main-dark/60 hover:bg-main-dark border border-main-dark disabled:opacity-35 disabled:pointer-events-none text-main-accent transition-colors"
                title="Początek partii"
              >
                <ChevronFirst className="w-5 h-5" />
              </button>
              <button
                onClick={goPrev}
                disabled={currentMoveIndex === 0}
                className="flex items-center justify-center py-2.5 rounded-xl bg-main-dark/60 hover:bg-main-dark border border-main-dark disabled:opacity-35 disabled:pointer-events-none text-main-accent transition-colors"
                title="Poprzedni ruch"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={goNext}
                disabled={currentMoveIndex >= fens.length - 1}
                className="flex items-center justify-center py-2.5 rounded-xl bg-main-dark/60 hover:bg-main-dark border border-main-dark disabled:opacity-35 disabled:pointer-events-none text-main-accent transition-colors"
                title="Następny ruch"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <button
                onClick={goLast}
                disabled={currentMoveIndex >= fens.length - 1}
                className="flex items-center justify-center py-2.5 rounded-xl bg-main-dark/60 hover:bg-main-dark border border-main-dark disabled:opacity-35 disabled:pointer-events-none text-main-accent transition-colors"
                title="Koniec partii"
              >
                <ChevronLast className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
