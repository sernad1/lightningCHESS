import { BotWorkerRequest, BotWorkerResponse } from "@/types/chess";
import { getBestMove } from "./getBestMove";


self.onmessage = (event: MessageEvent<BotWorkerRequest>) => {
  const { requestId, fen, aiDifficulty } = event.data;
  const move = getBestMove(fen, aiDifficulty);

  const response: BotWorkerResponse = { requestId, move };
  self.postMessage(response);
};