"use server";

import prisma from "@/lib/prisma";
import { getDifficultyFilter, requirePremiumUser, toPuzzleDto } from "@/lib/services/puzzleHelpers";
import { FetchedPuzzlesDto, PuzzleDifficultyTier, RandomPuzzleDto, SolvedPuzzleDto } from "@/types/puzzle";
import { Prisma } from "@prisma/client";

export async function getPuzzles(): Promise<FetchedPuzzlesDto> {
  const access = await requirePremiumUser();
  if (!access.ok) return access;

  try {
    const rows = await prisma.puzzle.findMany({
      orderBy: [{ difficulty: "asc" }, { id: "asc" }],
      include: { solvers: { where: { userId: access.userId }, select: { solvedAt: true }}},
    });
    const puzzles = rows.map((row) => toPuzzleDto(row, row.solvers.length > 0));
    const solvedCount = puzzles.filter((p) => p.solved).length;

    return { ok: true, puzzles, solvedCount, totalCount: puzzles.length };
  } catch (error) {
    console.error("Failed to fetch puzzles:", error);
    return { ok: false, error: "SERVER_ERROR" };
  }
}

export async function getRandomPuzzle(tier?: PuzzleDifficultyTier): Promise<RandomPuzzleDto> {
  const access = await requirePremiumUser();
  if (!access.ok) return access;

  try {
    const difficulty = getDifficultyFilter(tier);
    const unsolved = await prisma.puzzle.findMany({
      where: {...(difficulty ? { difficulty } : {}), solvers: { none: { userId: access.userId } }}});

    if (unsolved.length > 0) {
      const picked = unsolved[Math.floor(Math.random() * unsolved.length)];
      return { ok: true, puzzle: toPuzzleDto(picked, false), allSolved: false };
    }

    const allMatching = await prisma.puzzle.findMany({where: difficulty ? { difficulty } : undefined});

    if (allMatching.length === 0) return { ok: false, error: "NOT_FOUND" };

    const picked = allMatching[Math.floor(Math.random() * allMatching.length)];
    return { ok: true, puzzle: toPuzzleDto(picked, true), allSolved: true };
  } catch (error) {
    console.error("Failed to fetch random puzzle:", error);
    return { ok: false, error: "SERVER_ERROR" };
  }
}

export async function markPuzzleSolved(puzzleId: number): Promise<SolvedPuzzleDto> {
  const access = await requirePremiumUser();
  if (!access.ok) return access;

  if (!Number.isInteger(puzzleId) || puzzleId <= 0) return { ok: false, error: "INVALID_INPUT" };

  try {
    await prisma.solvedPuzzle.upsert({
      where: {userId_puzzleId: {userId: access.userId, puzzleId}},
      update: {},
      create: {userId: access.userId, puzzleId},
    });

    return { ok: true, puzzleId };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") return { ok: false, error: "NOT_FOUND" };
    
    console.error("Failed to mark puzzle as solved:", error);
    return { ok: false, error: "SERVER_ERROR" };
  }
}