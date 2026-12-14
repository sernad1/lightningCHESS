"use client";

import { usePreferredViewMode } from "@/stores/usePreferencesStore";
import { useGameFen, useGameMatchType, useGameMoveTurn, useGamePlayerSide, useGameStatus, useGameStoreActions} from "@/stores/useGameStore";
import { useSquareClick } from "@/hooks/useSquareClick";
import ChessBoard2D from "./chessBoard2D";
import ChessBoard3D from "./chessBoard3D";
import { Move } from "chess.js";
import PromotionPicker from "./PromotionPicker";

interface ChessBoardProps {
  boardFlipped: boolean;
}

const EMPTY_MOVES: Move[] = [];

export default function ChessBoard({ boardFlipped }: ChessBoardProps) {
  const viewMode = usePreferredViewMode();
  const fen = useGameFen();
  const turn = useGameMoveTurn();
  const status = useGameStatus();
  const matchType = useGameMatchType();
  const playerSide = useGamePlayerSide();
  const is2D = viewMode === "2D";
  const is3D = viewMode === "3D";
  const isMoveBlocked = status !== "IN_PROGRESS" || (matchType === "VS_AI" && turn !== playerSide);
  const { makeMove } = useGameStoreActions();
  const { selectedSquare, possibleMoves, handleSquareClick } = useSquareClick({fen, turn, disabled: isMoveBlocked, makeMove});

  return (
    <div className="relative w-full h-full">
      <div className={`absolute inset-0 ${is2D ? "visible" : "invisible pointer-events-none"}`}>
        <ChessBoard2D isBoardFlipped={boardFlipped} selectedSquare={is2D ? selectedSquare : null}
          possibleMoves={is2D ? possibleMoves : EMPTY_MOVES} onSquareClick={is2D ? handleSquareClick : undefined} disabled={isMoveBlocked}/>
      </div>
      <div className={`absolute inset-0 ${is3D ? "visible" : "invisible pointer-events-none"}`}>
        <ChessBoard3D isActive={is3D} viewFromOpposite={boardFlipped} possibleMoves={is3D ? possibleMoves : EMPTY_MOVES}
          onSquareClick={is3D ? handleSquareClick : undefined}/>
      </div>
      <PromotionPicker boardFlipped={boardFlipped} />
    </div>
  );
}
