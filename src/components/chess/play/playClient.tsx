"use client";

import { useGameStatus } from "@/stores/useGameStore";
import ChessBoardLayout from "./chessBoardLayout";
import { GameSetupCard } from "../GameSetupCard";

interface PlayClientProps {username?: string}

export default function PlayClient({username}: PlayClientProps) {
  const status = useGameStatus();
  const isGameOver = status === "COMPLETED";


  return (
    <>
      {status === "WAITING" ? <GameSetupCard/> : <ChessBoardLayout username={username!} isGameOver={isGameOver}/>}
    </>
    
  );
}