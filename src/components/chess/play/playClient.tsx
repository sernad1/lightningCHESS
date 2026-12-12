"use client";

import { useGameHasHydrated, useGameStatus } from "@/stores/useGameStore";
import ChessBoardLayout from "./chessBoardLayout";
import { GameSetupCard } from "../GameSetupCard";

interface PlayClientProps {username?: string}

export default function PlayClient({username}: PlayClientProps) {
  const status = useGameStatus();
  const hasHydrated = useGameHasHydrated();
  const isGameOver = status === "COMPLETED";

  if(!hasHydrated) return null;

  return (
    <>
      {status === "WAITING" ? <GameSetupCard/> : <ChessBoardLayout username={username} isGameOver={isGameOver}/>}
    </>
    
  );
}