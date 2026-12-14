import { AIDifficulty, AIDifficultyConfig } from "@/types/chess";
import { TimeControlMode } from "@prisma/client";
import { Color, PieceSymbol } from "chess.js";

export const AI_DIFFICULTIES: { value: AIDifficulty; label: string }[] = [
  { value: "EASY", label: "Łatwy" },
  { value: "MEDIUM", label: "Średni" },
  { value: "HARD", label: "Trudny" },
];
export const TIME_MODES: { id: TimeControlMode; label: string; time: string }[] = [
  { id: "BULLET", label: "Bullet", time: "1 min" },
  { id: "BLITZ", label: "Blitz", time: "3 min" },
  { id: "RAPID", label: "Rapid", time: "10 min" },
];
export const AI_DIFFICULTY_MAP: Record<AIDifficulty, AIDifficultyConfig> = {
    "EASY": {depth: 1, maxEndgameDepth: 1, noise: 300, blunderChance: 0.25, quiescenceDepth: 0, timeLimitMs: 400},
    "MEDIUM": {depth: 2, maxEndgameDepth: 3, noise: 5, blunderChance: 0, quiescenceDepth: 2, timeLimitMs: 1800},
    "HARD": {depth: 3, maxEndgameDepth: 5, noise: 0, blunderChance: 0, quiescenceDepth: 4, timeLimitMs: 3000},
};

export const CHECKMATE_SCORE = 100_000;
export const PIECE_VALUES: Record<PieceSymbol, number> = {p: 100, n: 320, b: 330, r: 500, q: 900, k: 20_000};
export const UI_PIECE_VALUES: Record<PieceSymbol, number> = {p: 1, n: 3, b: 3, r: 5, q: 9, k: 0};

// Indexed by advancement (1 = starting rank, 6 = one step from promotion)
export const PASSED_PAWN_BONUS = [0, 10, 20, 35, 65, 130, 240, 0] as const;
export const PASSED_PAWN_ENDGAME_BONUS = [0, 15, 30, 55, 100, 190, 340, 0] as const;

type PieceSquareTable = readonly (readonly number[])[];

const PAWN_TABLE: PieceSquareTable = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5, 5, 10, 25, 25, 10, 5, 5],
  [0, 0, 0, 20, 20, 0, 0, 0],
  [5, -5, -10, 0, 0, -10, -5, 5],
  [5, 10, 10, -20, -20, 10, 10, 5],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

const KNIGHT_TABLE: PieceSquareTable = [
  [-50, -40, -30, -30, -30, -30, -40, -50],
  [-40, -20, 0, 0, 0, 0, -20, -40],
  [-30, 0, 10, 15, 15, 10, 0, -30],
  [-30, 5, 15, 20, 20, 15, 5, -30],
  [-30, 0, 15, 20, 20, 15, 0, -30],
  [-30, 5, 10, 15, 15, 10, 5, -30],
  [-40, -20, 0, 5, 5, 0, -20, -40],
  [-50, -40, -30, -30, -30, -30, -40, -50],
];

const BISHOP_TABLE: PieceSquareTable = [
  [-20, -10, -10, -10, -10, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 10, 10, 5, 0, -10],
  [-10, 5, 5, 10, 10, 5, 5, -10],
  [-10, 0, 10, 10, 10, 10, 0, -10],
  [-10, 10, 10, 10, 10, 10, 10, -10],
  [-10, 5, 0, 0, 0, 0, 5, -10],
  [-20, -10, -10, -10, -10, -10, -10, -20],
];

const ROOK_TABLE: PieceSquareTable = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [5, 10, 10, 10, 10, 10, 10, 5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [0, 0, 0, 5, 5, 0, 0, 0],
];

const QUEEN_TABLE: PieceSquareTable = [
  [-20, -10, -10, -5, -5, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 5, 5, 5, 0, -10],
  [-5, 0, 5, 5, 5, 5, 0, -5],
  [-5, 0, 5, 5, 5, 5, 0, -5],
  [-10, 0, 5, 5, 5, 5, 0, -10],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-20, -10, -10, -5, -5, -10, -10, -20],
];

const KING_TABLE: PieceSquareTable = [
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-20, -30, -30, -40, -40, -30, -30, -20],
  [-10, -20, -20, -20, -20, -20, -20, -10],
  [20, 20, 0, 0, 0, 0, 20, 20],
  [20, 30, 10, 0, 0, 10, 30, 20],
];

const KING_ENDGAME_TABLE: PieceSquareTable = [
  [-50, -40, -30, -20, -20, -30, -40, -50],
  [-30, -20, -10, 0, 0, -10, -20, -30],
  [-30, -10, 20, 30, 30, 20, -10, -30],
  [-30, -10, 30, 40, 40, 30, -10, -30],
  [-30, -10, 30, 40, 40, 30, -10, -30],
  [-30, -10, 20, 30, 30, 20, -10, -30],
  [-30, -30, 0, 0, 0, 0, -30, -30],
  [-50, -30, -30, -30, -30, -30, -30, -50],
];

export const PIECE_SQUARE_TABLES: Record<PieceSymbol, PieceSquareTable> = {p: PAWN_TABLE, n: KNIGHT_TABLE, b: BISHOP_TABLE, r: ROOK_TABLE,
  q: QUEEN_TABLE, k: KING_TABLE};

export function getPieceSquareBonus(type: PieceSymbol, color: Color, row: number, col: number, isEndgame = false): number{
    const tableRow = color === "w" ? row : 7 - row;
    if(type === "k" && isEndgame) return KING_ENDGAME_TABLE[tableRow][col];
    return PIECE_SQUARE_TABLES[type][tableRow][col];
}