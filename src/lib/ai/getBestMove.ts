import { BotMove, PromotionPiece } from "@/types/zustand/game";
import { Chess, Move } from "chess.js";
import { evaluateBoard } from "./evaluateBoard";
import { AIDifficulty } from "@/types/chess";
import { AI_DIFFICULTY_MAP, CHECKMATE_SCORE, PIECE_VALUES } from "./constants";

function getMoveScore(move: Move): number{
    let score = 0;

    if(move.captured) score += PIECE_VALUES[move.captured] * 10 - PIECE_VALUES[move.piece]
    if(move.promotion) score += PIECE_VALUES[move.promotion]

    return score;
}

function sortMoves(moves: Move[]): Move[]{
    return moves.sort((a, b) => getMoveScore(b) - getMoveScore(a));
}

function shuffleMoves(moves: Move[]): Move[] {
  for (let i = moves.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [moves[i], moves[j]] = [moves[j], moves[i]];
  }
  return moves;
}


function minimax(chess: Chess, depth: number, alpha: number, beta: number, isMaximizing: boolean): number{
    if(chess.isCheckmate()) {
        return chess.turn() === "w" ? -(CHECKMATE_SCORE+depth) : CHECKMATE_SCORE + depth; 
    }

    if(chess.isDraw()) return 0;
    if(depth === 0) return evaluateBoard(chess);

    const sortedMoves = sortMoves(chess.moves({verbose: true}));
    if (isMaximizing){
        let maxScore = -Infinity;

        for (const move of sortedMoves){
            chess.move(move);
            const score = minimax(chess, depth-1,alpha,beta,false);
            chess.undo();
            
            if (score > maxScore) maxScore = score;
            if (score > alpha) alpha = score;
            if (beta <= alpha) break;

        }
        return maxScore;
    }

    let minScore = Infinity;

    for (const move of sortedMoves){
        chess.move(move);
        const score = minimax(chess,depth-1,alpha,beta,true);
        chess.undo();

        if (score < minScore) minScore = score;
        if (score < beta) beta = score;
        if (beta <= alpha) break;
    }
    return minScore;
}

export function getBestMove(fen: string, aiDifficulty: AIDifficulty = "EASY") : BotMove | null{
    const chess = new Chess(fen);
    const rawMoves = chess.moves({verbose: true});
    const isMaximizing = chess.turn() === "w";
    const {depth, noise} = AI_DIFFICULTY_MAP[aiDifficulty];
    let bestScore = isMaximizing ? -Infinity : Infinity;
    let alpha = -Infinity;
    let beta = Infinity;

    if(rawMoves.length === 0) return null;
    if(rawMoves.length <= 1) return {from: rawMoves[0].from, to: rawMoves[0].to, promotion: rawMoves[0].promotion as PromotionPiece | undefined}

    const moves = sortMoves(shuffleMoves(rawMoves));
    let bestMove = moves[0];
    
    for (const move of moves){
        chess.move(move);
        const baseScore = minimax(chess,depth-1,alpha,beta,isMaximizing);
        chess.undo();


        const score = noise > 0 ? baseScore + (Math.random() * 2 - 1) * noise : baseScore;
        const isBetter = isMaximizing ? score > bestScore : score < bestScore;

        if (isBetter) {
            bestScore = score;
            bestMove = move;
        }

        if (noise === 0) {
            if (isMaximizing && baseScore > alpha) alpha = baseScore;
            if (!isMaximizing && baseScore < beta) beta = baseScore;
        }

    }

    return {
        from: bestMove.from,
        to: bestMove.to,
        promotion: bestMove.promotion as PromotionPiece | undefined,
    };
}   