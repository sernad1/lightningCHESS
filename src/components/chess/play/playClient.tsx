"use client";

import { useState } from "react";
import { Color } from "chess.js";
import ChessBoard from "@/components/chess/chessBoard";
import GameOverModal from "@/components/chess/gameOverModal";
import PlayerInfoBar from "./playerInfoBar";
import GameSidebar from "./gameSidebar";
import { useGamePlayerSide, useGameStatus } from "@/stores/useGameStore";

interface PlayClientProps {
    username?: string
}

export default function PlayClient({username}: PlayClientProps) {
  const playerSide = useGamePlayerSide();
  const status = useGameStatus();
  const [isBoardFlipped, setIsBoardFlipped] = useState(playerSide === "b");
  const isGameOver = status === "COMPLETED";
  const topSide: Color = isBoardFlipped ? "w" : "b";
  const bottomSide: Color = isBoardFlipped ? "b" : "w";
  const handleBoardSideToggle = () => setIsBoardFlipped((prev) => !prev);

      // useEffect(() => {
  //   if (status === "WAITING") initGame({ id: "local-session" });
  // }, [status, initGame]);

  // useEffect(() => {
  //   if (status !== "IN_PROGRESS") return;

  //   const interval = setInterval(() => {
  //     if (turn === "w") {
  //       if (whiteTimeMs <= 1000) {
  //         setClocks(0, blackTimeMs);
  //         endGame("BLACK_WIN", "COMPLETED", "Koniec czasu białych");
  //       } else {
  //         setClocks(whiteTimeMs - 1000, blackTimeMs);
  //       }
  //     } else {
  //       if (blackTimeMs <= 1000) {
  //         setClocks(whiteTimeMs, 0);
  //         endGame("WHITE_WIN", "COMPLETED", "Koniec czasu czarnych");
  //       } else {
  //         setClocks(whiteTimeMs, blackTimeMs - 1000);
  //       }
  //     }
  //   }, 1000);

  //   return () => clearInterval(interval);
  // }, [status, turn, whiteTimeMs, blackTimeMs, setClocks, endGame]);

  return (
    <div className="min-h-full w-full bg-main-darkest text-main-white flex flex-col lg:flex-row items-center xl:items-stretch justify-center gap-6 p-4 sm:p-6 pb-20 md:pb-6">
      {isGameOver && <GameOverModal />}

      <div className="flex flex-col justify-center items-center w-full max-w-[min(100%,540px)] xl:max-w-[min(100%,calc(100dvh-15rem))] gap-2.5">
        <PlayerInfoBar side={topSide} username={topSide === playerSide ? username : undefined}/>

        <div className="w-full aspect-square rounded-xl overflow-hidden shadow-2xl shadow-black/50">
          <ChessBoard boardFlipped={isBoardFlipped} />
        </div>

        <PlayerInfoBar side={bottomSide} username={bottomSide === playerSide ? username : undefined}/>
      </div>

      <GameSidebar onFlipBoard={handleBoardSideToggle} />
    </div>
  );
}