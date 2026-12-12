import { BotMove, PromotionPiece } from "@/types/zustand/game";
import { Chess, validateFen } from "chess.js";


export function getRandomBotMove(fen: string): BotMove | null {
    const validatedFen = validateFen(fen);
    if(!validatedFen.ok){
        throw new Error(validatedFen.error);
    }
    const chess = new Chess(fen);
    const legalMoves = chess.moves({verbose: true});

    if(legalMoves.length === 0) return null;

    const chosenMove = legalMoves[Math.floor(Math.random() * (legalMoves.length - 1) + 1 )];

    return {from: chosenMove.from, to: chosenMove.to, promotion: chosenMove.promotion as PromotionPiece | undefined}

}