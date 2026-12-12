import { useEffect } from "react";
import { useGameFen, useGameMatchType, useGameMoveTurn, useGamePlayerSide, useGameStatus, useGameStoreActions} from "@/stores/useGameStore";
import { getRandomBotMove } from "@/lib/services/getRandomBotMove";

const BOT_DELAY_MS = 400;

export function useChessBot() {
  const matchType = useGameMatchType();
  const status = useGameStatus();
  const turn = useGameMoveTurn();
  const playerSide = useGamePlayerSide();
  const fen = useGameFen();
  const { makeMove } = useGameStoreActions();
  const isBotTurn = matchType === "VS_AI" && status === "IN_PROGRESS" && turn !== playerSide;

  useEffect(() => {
    if (!isBotTurn) return;

    const timer = setTimeout(() => {
      const move = getRandomBotMove(fen);
      if (move) makeMove(move.from, move.to, move.promotion);
    }, BOT_DELAY_MS);

    return () => clearTimeout(timer);
  }, [isBotTurn, fen, makeMove]);
}