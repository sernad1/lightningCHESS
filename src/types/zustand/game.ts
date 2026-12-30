import { GameResult, GameStatus, MatchType, TimeControlMode } from "@prisma/client";
import { Color, Move, PieceSymbol, Square } from "chess.js";
import { AIDifficulty, BoardPiece } from "../chess";

export type CurrentMoveTurn = "w" | "b"
export type PromotionPiece = "q" | "r" | "b" | "n";
export type FENPiece = { square: Square; type: PieceSymbol; color: Color } 
export type GameOverStatus = { isOver: boolean; result?: GameResult; reason?: string };
export type PendingPromotion = { from: Square; to: Square; color: Color;}
export type BotMove = {from: Square; to: Square; promotion?: PromotionPiece}
export interface SaveGameInput {
  id: string;
  matchType: MatchType;
  timeControlMode: TimeControlMode;
  playerSide: Color;
  result: GameResult;
  pgn: string;
  fen: string;
  whiteTimeMs: number;
  blackTimeMs: number;
}

export interface SaveGameResponse {
  ok: boolean;
  alreadySaved?: boolean;
  error?: string;
}

export type GameStore = {
    id: string | null;
    matchType: MatchType;
    timeControlMode: TimeControlMode;
    playerSide: Color
    status: GameStatus;
    result: GameResult | null;
    endingReason: string;
    fen: string;
    pgn: string;
    turn: CurrentMoveTurn;
    whiteTimeMs: number;
    blackTimeMs: number;
    pieces: BoardPiece[];
    lastMove: Move | null;
    lastMovePieceIds: string[];
    moveVersion: number;
    pendingPromotion: PendingPromotion | null;
    hasHydrated: boolean;
    aiDifficulty: AIDifficulty;
    isSaved: boolean;

    actions: {
        initGame: (params: { id: string; matchType?: MatchType; timeControlMode?: TimeControlMode; aiDifficulty?: AIDifficulty;
            timeMs?: number; fen?: string; playerSide?: Color}) => void;
        makeMove: (from: string, to: string, promotion?: PromotionPiece) => boolean
        setMatchType: (matchType: MatchType) => void;
        setTimeControlMode: (timeControlMode: TimeControlMode) => void;
        setClocks: (whiteMs: number, blackMs: number) => void;
        setAiDifficulty: (aiDifficulty: AIDifficulty) => void;
        confirmPromotion: (piece: PromotionPiece) => void;
        cancelPromotion: () => void;
        tickClock: (deltaMs: number) => void;
        markAsSaved: () => void;
        syncAfterHydration: () => void;
        endGame: (result: GameResult, status?: GameStatus, endingReason?: string) => void
        resetGame: () => void
    }
}