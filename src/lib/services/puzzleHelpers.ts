import { auth } from "@/auth";
import { PremiumRequirement, PuzzleDifficultyTier, PuzzleDto, RawPuzzleDto } from "@/types/puzzle";
import { Prisma } from "@prisma/client";
import prisma from "../prisma";

export function getDifficultyFilter(tier?: PuzzleDifficultyTier): Prisma.IntFilter | undefined {
  if (tier === "EASY") return { lt: 1100 };
  if (tier === "MEDIUM") return { gte: 1100, lte: 1550 };
  if (tier === "HARD") return { gt: 1550 };
  return undefined;
}

export function toPuzzleDto(puzzle: RawPuzzleDto, solved: boolean): PuzzleDto {
  return {
    id: puzzle.id,
    fen: puzzle.fen,
    solution: puzzle.solution.trim().split(/\s+/),
    difficulty: puzzle.difficulty,
    solved,
  };
}

export async function requirePremiumUser(): Promise<PremiumRequirement> {
  const session = await auth();
  const userId = session?.user?.id;
  
  if (!userId) return { ok: false, error: "UNAUTHORIZED" };

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { isPremium: true },
  });

  if (!user) return { ok: false, error: "UNAUTHORIZED" };
  if (!user.isPremium) return { ok: false, error: "PREMIUM_REQUIRED" };

  return { ok: true, userId };
}