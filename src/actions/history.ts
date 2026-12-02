"use server";

import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { Chess } from "chess.js";
import { GameResult, MatchType, TimeControlMode } from "@prisma/client";

export interface HistoryGameItem {
  id: string;
  whitePlayer: { username: string };
  blackPlayer: { username: string };
  userSide: "w" | "b";
  matchType: MatchType;
  timeControlMode: TimeControlMode;
  result: GameResult | null;
  pgn: string;
  movesCount: number;
  createdAt: string;
}

function countMovesFromPgn(pgn: string | null): number {
  if (!pgn) return 0;
  try {
    const chess = new Chess();
    chess.loadPgn(pgn);
    return Math.ceil(chess.history().length / 2);
  } catch {
    return 0;
  }
}

function formatGameDate(date: Date): string {
  return new Intl.DateTimeFormat("pl-PL", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export async function getUserGamesAction(): Promise<HistoryGameItem[] | null> {
  const session = await auth();
  if (!session?.user?.email) return null;

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, username: true },
  });

  if (!user) return null;

  const games = await prisma.game.findMany({
    where: {
      status: "COMPLETED",
      OR: [{ whitePlayerId: user.id }, { blackPlayerId: user.id }],
    },
    include: {
      whitePlayer: { select: { username: true } },
      blackPlayer: { select: { username: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return games.map((game) => {
    const userSide: "w" | "b" = game.whitePlayerId === user.id ? "w" : "b";

    const whiteUsername =
      game.whitePlayer?.username ??
      (game.matchType === "VS_AI" ? "Bot AI" : "Anonim");

    const blackUsername =
      game.blackPlayer?.username ??
      (game.matchType === "VS_AI" ? "Bot AI" : "Anonim");

    return {
      id: game.id,
      whitePlayer: { username: whiteUsername },
      blackPlayer: { username: blackUsername },
      userSide,
      matchType: game.matchType,
      timeControlMode: game.timeControlMode,
      result: game.result,
      pgn: game.pgn ?? "",
      movesCount: countMovesFromPgn(game.pgn),
      createdAt: formatGameDate(game.createdAt),
    };
  });
}

export async function getGameByIdAction(
  gameId: string
): Promise<HistoryGameItem | null> {
  const session = await auth();
  if (!session?.user?.email) return null;

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true },
  });

  if (!user) return null;

  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: {
      whitePlayer: { select: { username: true } },
      blackPlayer: { select: { username: true } },
    },
  });

  if (!game) return null;

  const isParticipant =
    game.whitePlayerId === user.id || game.blackPlayerId === user.id;
  if (!isParticipant) return null;

  const userSide: "w" | "b" = game.whitePlayerId === user.id ? "w" : "b";

  return {
    id: game.id,
    whitePlayer: {
      username:
        game.whitePlayer?.username ??
        (game.matchType === "VS_AI" ? "Bot AI" : "Anonim"),
    },
    blackPlayer: {
      username:
        game.blackPlayer?.username ??
        (game.matchType === "VS_AI" ? "Bot AI" : "Anonim"),
    },
    userSide,
    matchType: game.matchType,
    timeControlMode: game.timeControlMode,
    result: game.result,
    pgn: game.pgn ?? "",
    movesCount: countMovesFromPgn(game.pgn),
    createdAt: formatGameDate(game.createdAt),
  };
}