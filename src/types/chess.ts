import { PieceSymbol, Square } from "chess.js";
import { BotMove } from "./zustand/game";

export interface BoardPiece {
  id: string;
  color: "w" | "b";
  type: PieceSymbol;
  square: Square;
}

export type AIDifficulty = "EASY" | "MEDIUM" | "HARD";
export interface AIDifficultyConfig {
  depth: number;
  maxEndgameDepth: number;
  noise: number;
  blunderChance: number;
  quiescenceDepth: number;
  timeLimitMs: number;
}
export interface BotWorkerRequest {
  requestId: number;
  fen: string;
  aiDifficulty: AIDifficulty;
}

export interface BotWorkerResponse {
  requestId: number;
  move: BotMove | null;
}
