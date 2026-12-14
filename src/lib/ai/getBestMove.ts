import { BotMove, PromotionPiece } from "@/types/zustand/game";
import { Chess, Move } from "chess.js";
import { evaluateBoard } from "./evaluateBoard";
import { AIDifficulty } from "@/types/chess";
import { AI_DIFFICULTY_MAP, CHECKMATE_SCORE, PIECE_VALUES } from "./constants";

type TTFlag = "EXACT" | "LOWER" | "UPPER";

interface TTEntry {
    depth: number;
    score: number;
    flag: TTFlag;
    bestMoveKey: string | null;
}

interface SearchContext {
    tt: Map<string, TTEntry>;
    nodes: number;
    deadline: number;
    timedOut: boolean;
    allowTimeout: boolean;
}

const TT_MAX_SIZE = 100_000;
const MATE_THRESHOLD = CHECKMATE_SCORE - 100;

function getMoveKey(move: Move): string{
    return move.from + move.to + (move.promotion ?? "");
}

function getPositionKey(chess: Chess): string{
    const fen = chess.fen();
    let spaces = 0;

    for (let i = 0; i < fen.length; i++){
        if(fen.charCodeAt(i) === 32 && ++spaces === 4) return fen.slice(0, i);
    }
    return fen;
}

function getExtraEndgameDepth(fen: string): number{
    const placement = fen.split(" ")[0];
    let majorAndMinorCount = 0;

    for (const ch of placement){
        if("nbrqNBRQ".includes(ch)) majorAndMinorCount++;
    }

    if(majorAndMinorCount <= 3) return 2;
    if(majorAndMinorCount <= 6) return 1;
    return 0;
}

function checkTimeout(ctx: SearchContext): boolean{
    if(ctx.timedOut) return true;
    if(ctx.allowTimeout && (++ctx.nodes & 1023) === 0 && performance.now() >= ctx.deadline){
        ctx.timedOut = true;
        return true;
    }
    return false;
}

function getMoveScore(move: Move, ttMoveKey?: string | null): number{
    if(ttMoveKey && getMoveKey(move) === ttMoveKey) return 1_000_000;
    if(move.san.endsWith("#")) return CHECKMATE_SCORE;

    let score = 0;

    if(move.captured) score += PIECE_VALUES[move.captured] * 10 - PIECE_VALUES[move.piece];
    if(move.promotion) score += PIECE_VALUES[move.promotion];
    if(move.san.endsWith("+")) score += 50;

    return score;
}

function sortMoves(moves: Move[], ttMoveKey?: string | null): Move[]{
    return moves.sort((a, b) => getMoveScore(b, ttMoveKey) - getMoveScore(a, ttMoveKey));
}

function shuffleMoves(moves: Move[]): Move[]{
    for (let i = moves.length - 1; i > 0; i--){
        const j = Math.floor(Math.random() * (i + 1));
        [moves[i], moves[j]] = [moves[j], moves[i]];
    }
    return moves;
}

function quiescence(chess: Chess, alpha: number, beta: number, isMaximizing: boolean, qDepth: number, ply: number, ctx: SearchContext): number{
    if(checkTimeout(ctx)) return 0;

    const inCheck = chess.inCheck();

    if(inCheck){
        const evasions = chess.moves({verbose: true});
        if(evasions.length === 0){
            return chess.turn() === "w" ? -(CHECKMATE_SCORE - ply) : CHECKMATE_SCORE - ply;
        }
        if(qDepth <= 0) return evaluateBoard(chess);

        const sortedEvasions = sortMoves(evasions);
        let bestScore = isMaximizing ? -Infinity : Infinity;

        for (const move of sortedEvasions){
            chess.move(move);
            const score = quiescence(chess, alpha, beta, !isMaximizing, qDepth - 1, ply + 1, ctx);
            chess.undo();

            if(ctx.timedOut) return 0;

            if(isMaximizing){
                if(score > bestScore) bestScore = score;
                if(score > alpha) alpha = score;
            } else {
                if(score < bestScore) bestScore = score;
                if(score < beta) beta = score;
            }
            if(beta <= alpha) break;
        }
        return bestScore;
    }

    const standPat = evaluateBoard(chess);
    if(qDepth <= 0) return standPat;

    if(isMaximizing){
        if(standPat >= beta) return standPat;
        if(standPat > alpha) alpha = standPat;

        let bestScore = standPat;
        const captures = sortMoves(chess.moves({verbose: true}).filter((m) => m.captured || m.promotion));

        for (const move of captures){
            chess.move(move);
            const score = quiescence(chess, alpha, beta, false, qDepth - 1, ply + 1, ctx);
            chess.undo();

            if(ctx.timedOut) return 0;
            if(score > bestScore) bestScore = score;
            if(score > alpha) alpha = score;
            if(beta <= alpha) break;
        }
        return bestScore;
    }

    if(standPat <= alpha) return standPat;
    if(standPat < beta) beta = standPat;

    let bestScore = standPat;
    const captures = sortMoves(chess.moves({verbose: true}).filter((m) => m.captured || m.promotion));

    for (const move of captures){
        chess.move(move);
        const score = quiescence(chess, alpha, beta, true, qDepth - 1, ply + 1, ctx);
        chess.undo();

        if(ctx.timedOut) return 0;
        if(score < bestScore) bestScore = score;
        if(score < beta) beta = score;
        if(beta <= alpha) break;
    }
    return bestScore;
}

function minimax(chess: Chess, depth: number, alpha: number, beta: number, isMaximizing: boolean, quiescenceDepth: number, ply: number, ctx: SearchContext): number{
    if(checkTimeout(ctx)) return 0;
    if(chess.isInsufficientMaterial() || chess.isThreefoldRepetition()) return 0;

    if(depth <= 0){
        if(quiescenceDepth > 0){
            return quiescence(chess, alpha, beta, isMaximizing, quiescenceDepth, ply, ctx);
        }
        if(chess.inCheck() && chess.isCheckmate()){
            return chess.turn() === "w" ? -(CHECKMATE_SCORE - ply) : CHECKMATE_SCORE - ply;
        }
        return evaluateBoard(chess);
    }

    const origAlpha = alpha;
    const origBeta = beta;
    const posKey = getPositionKey(chess);
    const ttEntry = ctx.tt.get(posKey);

    if(ttEntry && ttEntry.depth >= depth){
        if(ttEntry.flag === "EXACT") return ttEntry.score;
        if(ttEntry.flag === "LOWER" && ttEntry.score > alpha) alpha = ttEntry.score;
        else if(ttEntry.flag === "UPPER" && ttEntry.score < beta) beta = ttEntry.score;
        if(beta <= alpha) return ttEntry.score;
    }

    const rawMoves = chess.moves({verbose: true});
    if(rawMoves.length === 0){
        if(chess.inCheck()){
            return chess.turn() === "w" ? -(CHECKMATE_SCORE - ply) : CHECKMATE_SCORE - ply;
        }
        return 0;
    }

    const sortedMoves = sortMoves(rawMoves, ttEntry?.bestMoveKey);
    let bestScore = isMaximizing ? -Infinity : Infinity;
    let bestMoveKey: string | null = null;

    for (const move of sortedMoves){
        chess.move(move);
        const score = minimax(chess, depth - 1, alpha, beta, !isMaximizing, quiescenceDepth, ply + 1, ctx);
        chess.undo();

        if(ctx.timedOut) return 0;

        const isBetter = isMaximizing ? score > bestScore : score < bestScore;
        if(isBetter){
            bestScore = score;
            bestMoveKey = getMoveKey(move);
        }

        if(isMaximizing){
            if(score > alpha) alpha = score;
        } else {
            if(score < beta) beta = score;
        }
        if(beta <= alpha) break;
    }

    if(!ctx.timedOut && Math.abs(bestScore) < MATE_THRESHOLD){
        const flag: TTFlag = bestScore <= origAlpha ? "UPPER" : bestScore >= origBeta ? "LOWER" : "EXACT";
        if(ctx.tt.size >= TT_MAX_SIZE) ctx.tt.clear();
        ctx.tt.set(posKey, {depth, score: bestScore, flag, bestMoveKey});
    }

    return bestScore;
}

export function getBestMove(fen: string, aiDifficulty: AIDifficulty = "EASY"): BotMove | null{
    const chess = new Chess(fen);
    const rawMoves = chess.moves({verbose: true});

    if(rawMoves.length === 0) return null;
    if(rawMoves.length === 1){
        return {from: rawMoves[0].from, to: rawMoves[0].to, promotion: rawMoves[0].promotion as PromotionPiece | undefined};
    }

    const {depth, maxEndgameDepth, noise, blunderChance, quiescenceDepth, timeLimitMs} = AI_DIFFICULTY_MAP[aiDifficulty];

    if(blunderChance > 0 && Math.random() < blunderChance){
        const randomMove = rawMoves[Math.floor(Math.random() * rawMoves.length)];
        return {from: randomMove.from, to: randomMove.to, promotion: randomMove.promotion as PromotionPiece | undefined};
    }

    const isMaximizing = chess.turn() === "w";
    const targetDepth = Math.min(maxEndgameDepth, depth + getExtraEndgameDepth(fen));
    const baseMoves = sortMoves(shuffleMoves(rawMoves));
    let bestMove = baseMoves[0];

    const ctx: SearchContext = {
        tt: new Map(),
        nodes: 0,
        deadline: performance.now() + timeLimitMs,
        timedOut: false,
        allowTimeout: false,
    };

    for (let currentDepth = 1; currentDepth <= targetDepth; currentDepth++){
        ctx.allowTimeout = currentDepth > 1;

        const orderedRootMoves = currentDepth > 1
            ? [bestMove, ...baseMoves.filter((m) => m !== bestMove)]
            : baseMoves;

        let iterBestMove = orderedRootMoves[0];
        let iterBestScore = isMaximizing ? -Infinity : Infinity;
        let alpha = -Infinity;
        let beta = Infinity;
        let completedRootMoves = 0;

        for (const move of orderedRootMoves){
            chess.move(move);
            const baseScore = minimax(chess, currentDepth - 1, alpha, beta, !isMaximizing, quiescenceDepth, 1, ctx);
            chess.undo();

            if(ctx.timedOut) break;

            completedRootMoves++;
            const isMateScore = Math.abs(baseScore) >= MATE_THRESHOLD;
            const score = noise > 0 && !isMateScore ? baseScore + (Math.random() * 2 - 1) * noise : baseScore;
            const isBetter = isMaximizing ? score > iterBestScore : score < iterBestScore;

            if(isBetter){
                iterBestScore = score;
                iterBestMove = move;
            }

            if(isMaximizing && baseScore === CHECKMATE_SCORE - 1) break;
            if(!isMaximizing && baseScore === -(CHECKMATE_SCORE - 1)) break;

            if(isMaximizing){
                const nextAlpha = isMateScore ? iterBestScore : iterBestScore - noise;
                if(nextAlpha > alpha) alpha = nextAlpha;
            } else {
                const nextBeta = isMateScore ? iterBestScore : iterBestScore + noise;
                if(nextBeta < beta) beta = nextBeta;
            }
        }

        if(completedRootMoves > 0) bestMove = iterBestMove;
        if(ctx.timedOut) break;

        const foundWinningMate = isMaximizing
            ? iterBestScore >= MATE_THRESHOLD
            : iterBestScore <= -MATE_THRESHOLD;
        if(foundWinningMate) break;
    }

    return {
        from: bestMove.from,
        to: bestMove.to,
        promotion: bestMove.promotion as PromotionPiece | undefined,
    };
}