"use client"

import { Color } from "chess.js";
import ChessBoard from "../chessBoard";
import GameSidebar from "./gameSidebar";
import PlayerInfoBar from "./playerInfoBar";
import { useState } from "react";
import { useGamePlayerSide } from "@/stores/useGameStore";
import GameOverModal from "../gameOverModal";
import { useChessBot } from "@/hooks/useChessBot";
import { useSaveGame } from "@/hooks/useSaveGame";
import { useGameClock } from "@/hooks/useGameClock";

interface ChessBoardLayoutProps {
    username?: string;
    isGameOver: boolean;
}

export default function ChessBoardLayout({username, isGameOver}: ChessBoardLayoutProps){
    useChessBot();
    useGameClock();
    useSaveGame();
    const playerSide = useGamePlayerSide();
    const [isBoardFlipped, setIsBoardFlipped] = useState(playerSide === "b");
    const topSide: Color = isBoardFlipped ? "w" : "b";
    const bottomSide: Color = isBoardFlipped ? "b" : "w";
    const handleBoardSideToggle = () => setIsBoardFlipped((prev) => !prev);


    return (
        <div className="min-h-full w-full bg-main-darkest text-main-white flex flex-col lg:flex-row items-center justify-center gap-6 p-4 sm:p-6 pb-20 md:pb-6">      
            {isGameOver && <GameOverModal/>}
    
            <div className="flex flex-col justify-center items-center w-full max-w-[min(100%,540px)] xl:max-w-[min(100%,calc(100dvh-15rem))] gap-2.5">
                <PlayerInfoBar side={topSide} username={topSide === playerSide ? username : "Bot"}/>
        
                <div className="w-full aspect-square rounded-xl overflow-hidden shadow-2xl shadow-black/50">
                <ChessBoard boardFlipped={isBoardFlipped} />
                </div>
        
                <PlayerInfoBar side={bottomSide} username={bottomSide === playerSide ? username : "Bot"}/>
            </div>
    
            <GameSidebar onFlipBoard={handleBoardSideToggle} />
        </div>
      );
}