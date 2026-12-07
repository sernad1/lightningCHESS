import { FENPiece } from "@/types/zustand/game";
import { Chess, Move, Square } from "chess.js";
import { BoardPiece } from "@/types/chess";

const FILES = "abcdefgh";

export function initializeBoardPieces(chess: Chess): BoardPiece[] {
  return chess.board().flatMap((row, rowIndex) =>
    row.flatMap((piece, colIndex) => {
      if (!piece) return [];

      const square = `${FILES[colIndex]}${8 - rowIndex}` as Square;

      return [{
        id: `${piece.color}-${square}`,
        color: piece.color,
        type: piece.type,
        square,
      }];
    })
  );
}

export function applyMoveToPieces(
  pieces: BoardPiece[],
  move: Move
): BoardPiece[] {
  let next = [...pieces];

  // Remove captured piece.
  if (move.captured) {
    const capturedSquare = move.flags.includes("e")
      ? `${move.to[0]}${move.from[1]}` as Square
      : move.to;

    next = next.filter(
      (piece) => piece.square !== capturedSquare
    );
  }

  // Move the main piece.
  next = next.map((piece) => {
    if (piece.square !== move.from) return piece;

    return {
      ...piece,
      square: move.to,
      type: move.promotion ?? piece.type,
    };
  });

  // Handle castling.
  if (move.flags.includes("k") || move.flags.includes("q")) {
    const rank = move.color === "w" ? "1" : "8";
    const isKingSide = move.flags.includes("k");

    const rookFrom = `${isKingSide ? "h" : "a"}${rank}`;
    const rookTo = `${isKingSide ? "f" : "d"}${rank}`;

    next = next.map((piece) =>
      piece.square === rookFrom
        ? { ...piece, square: rookTo as Square }
        : piece
    );
  }

  return next;
}


export { cn } from "cn";

export function getPiecesFromFen(fen: string): FENPiece[] {
  return new Chess(fen).board().flat().filter((cell): cell is NonNullable<typeof cell> => cell !== null);
}

export function getSquareCoords(square: string): [x: number, y: number, z: number] {
  const rank = parseInt(square[1], 10);
  const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
  const fileIdx = files.indexOf(square[0]);

  return [fileIdx - 3.5, 0, 4.5 - rank];
}