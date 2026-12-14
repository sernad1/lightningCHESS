import { Chess } from "chess.js";
import { getPieceSquareBonus, PASSED_PAWN_BONUS, PASSED_PAWN_ENDGAME_BONUS, PIECE_VALUES } from "./constants";

function getMopUpBonus(winnerKing: [number, number], loserKing: [number, number]): number{
    const [wRow, wCol] = winnerKing;
    const [lRow, lCol] = loserKing;

    const centerDist = Math.max(3 - lRow, lRow - 4) + Math.max(3 - lCol, lCol - 4);
    const kingDist = Math.abs(wRow - lRow) + Math.abs(wCol - lCol);

    return centerDist * 20 + (14 - kingDist) * 10;
}

function isWhitePassedPawn(row: number, col: number, minBlackPawnRow: number[]): boolean{
    const startCol = col > 0 ? col - 1 : 0;
    const endCol = col < 7 ? col + 1 : 7;

    for (let f = startCol; f <= endCol; f++){
        if(minBlackPawnRow[f] < row) return false;
    }
    return true;
}

function isBlackPassedPawn(row: number, col: number, maxWhitePawnRow: number[]): boolean{
    const startCol = col > 0 ? col - 1 : 0;
    const endCol = col < 7 ? col + 1 : 7;

    for (let f = startCol; f <= endCol; f++){
        if(maxWhitePawnRow[f] > row) return false;
    }
    return true;
}

export function evaluateBoard(chess: Chess): number{
    const board = chess.board();
    let score = 0;
    let whiteNonPawn = 0;
    let blackNonPawn = 0;
    let whiteHasQueen = false;
    let blackHasQueen = false;
    let whiteKing: [number, number] | null = null;
    let blackKing: [number, number] | null = null;

    const whitePawns: [number, number][] = [];
    const blackPawns: [number, number][] = [];
    const minBlackPawnRow = [8, 8, 8, 8, 8, 8, 8, 8];
    const maxWhitePawnRow = [-1, -1, -1, -1, -1, -1, -1, -1];

    for (let row = 0; row < 8; row++){
        for (let col = 0; col < 8; col++){
            const piece = board[row][col];
            if(!piece) continue;

            if(piece.type === "k"){
                if(piece.color === "w") whiteKing = [row, col];
                else blackKing = [row, col];
                continue;
            }

            const pieceValue = PIECE_VALUES[piece.type];

            if(piece.type === "p"){
                if(piece.color === "w"){
                    whitePawns.push([row, col]);
                    if(row > maxWhitePawnRow[col]) maxWhitePawnRow[col] = row;
                } else {
                    blackPawns.push([row, col]);
                    if(row < minBlackPawnRow[col]) minBlackPawnRow[col] = row;
                }
            } else {
                if(piece.color === "w"){
                    whiteNonPawn += pieceValue;
                    if(piece.type === "q") whiteHasQueen = true;
                } else {
                    blackNonPawn += pieceValue;
                    if(piece.type === "q") blackHasQueen = true;
                }
            }

            const value = pieceValue + getPieceSquareBonus(piece.type, piece.color, row, col);
            score += piece.color === "w" ? value : -value;
        }
    }

    const isEndgame =
        (!whiteHasQueen && !blackHasQueen) ||
        (whiteNonPawn <= 1300 && blackNonPawn <= 1300) ||
        (!whiteHasQueen && whiteNonPawn <= 500) ||
        (!blackHasQueen && blackNonPawn <= 500);

    const passedBonusTable = isEndgame ? PASSED_PAWN_ENDGAME_BONUS : PASSED_PAWN_BONUS;

    for (const [row, col] of whitePawns){
        if(isWhitePassedPawn(row, col, minBlackPawnRow)) score += passedBonusTable[7 - row];
    }
    for (const [row, col] of blackPawns){
        if(isBlackPassedPawn(row, col, maxWhitePawnRow)) score -= passedBonusTable[row];
    }

    if(whiteKing) score += getPieceSquareBonus("k", "w", whiteKing[0], whiteKing[1], isEndgame);
    if(blackKing) score -= getPieceSquareBonus("k", "b", blackKing[0], blackKing[1], isEndgame);

    if(whiteKing && blackKing){
        if(whiteNonPawn >= 500 && blackNonPawn <= 330 && score > 400){
            score += getMopUpBonus(whiteKing, blackKing);
        } else if(blackNonPawn >= 500 && whiteNonPawn <= 330 && score < -400){
            score -= getMopUpBonus(blackKing, whiteKing);
        }
    }

    return score;
}