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