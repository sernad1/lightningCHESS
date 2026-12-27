import { SeedPuzzle } from "@/types/seed";
import { PUZZLES } from "../constants";
import { Chess } from "chess.js";
import prisma from "../prisma";

function validatePuzzle(puzzle: SeedPuzzle, index: number) {
  const chess = new Chess(puzzle.fen);
  const moves = puzzle.solution.trim().split(/\s+/);

  for (const uci of moves) {
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const promotion = uci.length === 5 ? uci[4] : undefined;
    const result = chess.move({ from, to, promotion });

    if (!result) throw new Error(`Invalid move "${uci}" in puzzle #${index + 1} (${puzzle.fen})`);
  }
}

export async function populatePuzzles(){
    PUZZLES.forEach(validatePuzzle);

    const existing = await prisma.puzzle.findMany({ select: { fen: true } });
    const existingFens = new Set(existing.map((p) => p.fen));
    const toInsert = PUZZLES.filter((p) => !existingFens.has(p.fen));

    if (toInsert.length === 0) {
        console.log("All puzzles are already seeded.");
        return;
    }

    const { count } = await prisma.puzzle.createMany({ data: toInsert });
    console.log(`Seeded ${count} puzzles (${PUZZLES.length} total verified).`);
}