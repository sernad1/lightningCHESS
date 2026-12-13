import { useEffect, useRef } from "react";
import { useGameAIDifficulty, useGameFen, useGameMatchType, useGameMoveTurn, useGamePlayerSide,
  useGameStatus, useGameStoreActions} from "@/stores/useGameStore";
import type { BotWorkerRequest, BotWorkerResponse } from "@/types/chess";

const BOT_DELAY_MS = 400;

export function useChessBot() {
  const matchType = useGameMatchType();
  const status = useGameStatus();
  const turn = useGameMoveTurn();
  const playerSide = useGamePlayerSide();
  const fen = useGameFen();
  const aiDifficulty = useGameAIDifficulty();
  const { makeMove } = useGameStoreActions();

  const workerRef = useRef<Worker | null>(null);
  const requestIdRef = useRef(0);
  const isBotTurn = matchType === "VS_AI" && status === "IN_PROGRESS" && turn !== playerSide;

  useEffect(() => {
    const worker = new Worker(
      new URL("../lib/ai/bot.worker.ts", import.meta.url),
      { type: "module" }
    );
    worker.onerror = (err) => console.error("Chess bot worker error:", err);
    workerRef.current = worker;

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const worker = workerRef.current;
    if (!isBotTurn || !worker) return;

    const requestId = ++requestIdRef.current;
    const startedAt = performance.now();
    let delayTimer: ReturnType<typeof setTimeout> | null = null;
    let isCancelled = false;

    worker.onmessage = (event: MessageEvent<BotWorkerResponse>) => {
      if (isCancelled || event.data.requestId !== requestId) return;

      const { move } = event.data;
      if (!move) return;

      const elapsed = performance.now() - startedAt;
      const remainingDelay = Math.max(0, BOT_DELAY_MS - elapsed);

      delayTimer = setTimeout(() => {
        if (!isCancelled) makeMove(move.from, move.to, move.promotion);
      }, remainingDelay);
    };

    const request: BotWorkerRequest = { requestId, fen, aiDifficulty };
    worker.postMessage(request);

    return () => {
      isCancelled = true;
      if (delayTimer) clearTimeout(delayTimer);
    };
  }, [isBotTurn, fen, aiDifficulty, makeMove]);
}