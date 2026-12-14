"use server";

import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { SaveGameInput, SaveGameResponse } from "@/types/zustand/game";
import { GameResult, MatchType, Prisma, TimeControlMode } from "@prisma/client";
import { Color } from "chess.js";

const VALID_MATCH_TYPES = new Set<MatchType>(["VS_AI", "ONLINE"]);
const VALID_TIME_CONTROLS = new Set<TimeControlMode>(["BULLET", "BLITZ", "RAPID"]);
const VALID_RESULTS = new Set<GameResult>(["WHITE_WIN", "BLACK_WIN", "DRAW"]);

function getUserStatField(result: GameResult, playerSide: Color): "wins" | "losses" | "draws" {
  if (result === "DRAW") return "draws";
  const playerWon =
    (result === "WHITE_WIN" && playerSide === "w") ||
    (result === "BLACK_WIN" && playerSide === "b");
  return playerWon ? "wins" : "losses";
}

export async function saveCompletedGame(input: SaveGameInput): Promise<SaveGameResponse> {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) return { ok: false, error: "Unauthorized" };
    if (!input.id || !VALID_MATCH_TYPES.has(input.matchType) || !VALID_TIME_CONTROLS.has(input.timeControlMode) ||
        !VALID_RESULTS.has(input.result) || (input.playerSide !== "w" && input.playerSide !== "b")) 
    {
        return { ok: false, error: "Invalid game payload" };
    }

    const whitePlayerId = input.playerSide === "w" ? userId : null;
    const blackPlayerId = input.playerSide === "b" ? userId : null;
    const statField = getUserStatField(input.result, input.playerSide);

    try {
    const alreadySaved = await prisma.$transaction(async (tx) => {
        const existing = await tx.game.findUnique({where: { id: input.id }, select: { id: true }});

        if (existing) return true;

        await tx.game.create({
            data: {
                id: input.id, whitePlayerId, blackPlayerId, matchType: input.matchType, timeControlMode: input.timeControlMode, 
                status: "COMPLETED", result: input.result, pgn: input.pgn, fen: input.fen,
                whiteTimeRemainingMs: Math.max(0, Math.round(input.whiteTimeMs)),
                blackTimeRemainingMs: Math.max(0, Math.round(input.blackTimeMs)),
                lastMoveAt: new Date(),
            },
        });

        await tx.user.update({where: { id: userId }, data: { [statField]: { increment: 1 } }});

        return false;
    });

    return { ok: true, alreadySaved };
    } 
    catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            return { ok: true, alreadySaved: true };
        }
        console.error("Failed to save completed game:", error);
        return { ok: false, error: "Failed to save game" };
    }
}