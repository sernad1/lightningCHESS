import { PieceSymbol, Square } from "chess.js";

export interface BoardPiece {
  id: string;
  color: "w" | "b";
  type: PieceSymbol;
  square: Square;
}

export type AIDifficulty = "EASY" | "MEDIUM" | "HARD";
export interface AIDifficultyConfig {
    depth: number;
    noise: number;
}