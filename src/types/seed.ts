import { GameResult, TimeControlMode } from "@prisma/client";


export interface SeedGameInput {
    id: string;
    whitePlayerId: string;
    blackPlayerId: string;
    result: GameResult;
    playedAt: Date;
    pgn: string;
    timeControlMode: TimeControlMode
}

export interface SeedPuzzle {
  fen: string;
  solution: string;
  difficulty: number;
}