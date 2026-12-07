import { PieceSymbol, Square } from "chess.js";

export interface BoardPiece {
  id: string;
  color: "w" | "b";
  type: PieceSymbol;
  square: Square;
}