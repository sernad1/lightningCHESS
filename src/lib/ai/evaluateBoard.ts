import { Chess } from "chess.js";
import { CHECKMATE_SCORE, getPieceSquareBonus, PIECE_VALUES } from "./constants";

export function evaluateBoard(chess: Chess) : number {
    if (chess.isCheckmate()) return chess.turn() === "w" ? -CHECKMATE_SCORE : CHECKMATE_SCORE;
    if (chess.isDraw()) return 0;

    const board = chess.board();
    let score = 0;

    for (let row = 0; row < 8; row++){
        for (let col = 0; col < 8; col++){
            const piece = board[row][col];
            if(!piece) continue;

            const value = PIECE_VALUES[piece.type] + getPieceSquareBonus(piece.type,piece.color,row,col);
            score += piece.color === "w" ? value : -value;
        }
    }

    return score;
} 