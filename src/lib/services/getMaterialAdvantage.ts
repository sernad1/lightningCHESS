import { BoardPiece } from "@/types/chess";
import { UI_PIECE_VALUES } from "../ai/constants";
import { Color } from "chess.js";

export function getMaterialAdvantage(pieces: BoardPiece[]): Record<Color, number>{
    let diff = 0;

    for (const piece of pieces){
        const value = UI_PIECE_VALUES[piece.type];
        diff += piece.color === "w" ? value : -value;
    }

    return {
        w: diff > 0 ? diff : 0,
        b: diff < 0 ? -diff : 0
    }
}