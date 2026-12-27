import { SeedPuzzle } from "@/types/seed";
import { BoardTheme, PieceTheme} from "@/types/zustand/preferences";
import { TimeControlMode } from "@prisma/client";
import { PieceSymbol } from "chess.js";

export const PIECE_MODELS: Partial<Record<PieceSymbol, string>> = {
  p: "/assets/models/pawn.glb",
  r: "/assets/models/rook.glb",
  n: "/assets/models/knight.glb",
  b: "/assets/models/bishop.glb",
  q: "/assets/models/queen.glb",
  k: "/assets/models/king.glb",
};

export const BOARD_MODEL: string = "/assets/models/board.glb";

export const DEFAULT_BOARD_THEME: BoardTheme = { name: "Classic Wood", lightSquare: "#f0d9b5", 
  darkSquare: "#b58863", boardFrame: "#5c3a21"};
export const DEFAULT_PIECE_THEME: PieceTheme = { name: "Classic Ivory & Ebony", whitePrimary: "#f8fafc", blackPrimary: "#334155"};
export const BOARD_THEMES: BoardTheme[] = [ DEFAULT_BOARD_THEME,
  { name: "Emerald Tournament", lightSquare: "#eeeed2", darkSquare: "#769656", boardFrame: "#2d401e"},
  { name: "Cyberpunk Neon", lightSquare: "#2e1065", darkSquare: "#090d16", boardFrame: "#701a75"},
];

export const PIECE_THEMES: PieceTheme[] = [
  DEFAULT_PIECE_THEME,
  { name: "Royal Gold & Obsidian", whitePrimary: "#fef08a", blackPrimary: "#312e81"},
  { name: "Minimalist Matte", whitePrimary: "#ffffff", blackPrimary: "#18181b"},
];

export const PIECE_UNICODES: Record<string, string> = {
  wP: "♙", wR: "♖", wN: "♘", wB: "♗", wQ: "♕", wK: "♔",
  bP: "♟", bR: "♜", bN: "♞", bB: "♝", bQ: "♛", bK: "♚",
};


export const BOARD_THEME_PICKERS_UI = [
  { key: "lightSquare", label: "Jasne pola" },
  { key: "darkSquare", label: "Ciemne pola" },
  { key: "boardFrame", label: "Ramka" }
] as const

export const PIECE_THEME_PICKERS_UI = [
  { key: "whitePrimary", label: "Białe bierki" },
  { key: "blackPrimary", label: "Czarne bierki" },
] as const

export const STARTING_TIME_MS = {
    [TimeControlMode.BULLET]: 60_000,   // 1 min
    [TimeControlMode.BLITZ]: 180_000,   // 3 min
    [TimeControlMode.RAPID]: 600_000    // 10 min
} as const;

export const PUZZLES: SeedPuzzle[] = [
  {fen: "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", solution: "d1d8", difficulty: 600},
  {fen: "5rk1/ppp2p1p/6pQ/8/8/8/PBP2PPP/6K1 w - - 0 1", solution: "h6g7", difficulty: 650},
  {fen: "6k1/5ppp/2Q5/8/8/8/PP2rPPP/6K1 b - - 0 1", solution: "e2e1", difficulty: 700},
  {fen: "7k/R7/pp3N2/8/8/8/2r2PPP/6K1 w - - 0 1", solution: "a7h7", difficulty: 750},
  {fen: "6rk/pp4pp/8/4N3/8/8/PP3PPP/6K1 w - - 0 1", solution: "e5f7", difficulty: 800},
  {fen: "6k1/5ppp/3b4/8/7q/8/5PPP/5RK1 b - - 0 1", solution: "h4h2", difficulty: 850},
  {fen: "2q1k3/pp3ppp/8/1N6/8/8/PP3PPP/6K1 w - - 0 1", solution: "b5d6 e8e7 d6c8", difficulty: 900},
  {fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", solution: "h5f7", difficulty: 950},
  {fen: "2r3k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1", solution: "d2d8 c8d8 d1d8", difficulty: 1100},
  {fen: "r4r1k/pp2Nppp/8/8/4Q3/4R3/PP3PPP/6K1 w - - 0 1", solution: "e4h7 h8h7 e3h3", difficulty: 1150},
  {fen: "3r2k1/5ppp/8/8/8/8/3q1PPP/R5K1 b - - 0 1", solution: "d2d1 a1d1 d8d1", difficulty: 1200},
  {fen: "2kr3r/pp1n1ppp/2n5/8/5B2/5Q2/PPP1BPPP/2KR4 w - - 0 1", solution: "f3c6 b7c6 e2a6", difficulty: 1250},
  {fen: "rn1qkbnr/ppp2p1p/3p2p1/4N3/2B1P3/2N5/PPPP1PPP/R1BbK2R w KQkq - 0 6", solution: "c4f7 e8e7 c3d5", difficulty: 1300},
  {fen: "6k1/5ppp/1q6/8/8/7n/6PP/5R1K b - - 0 1", solution: "b6g1 f1g1 h3f2", difficulty: 1350},
  {fen: "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 16", solution: "b3b8 d7b8 d1d8", difficulty: 1400},
  {fen: "rb6/kpP5/p7/P7/8/8/4rPPP/6K1 w - - 0 1", solution: "c7c8n", difficulty: 1420},
  {fen: "6k1/5ppp/8/3q4/8/3B4/5PPP/3R2K1 w - - 0 1", solution: "d3h7 g8h7 d1d5", difficulty: 1450},
  {fen: "6k1/5ppp/3r4/8/7q/8/4nPPP/2R4K b - - 0 1", solution: "h4h2 h1h2 d6h6", difficulty: 1500},
  {fen: "5rk1/5Npp/8/8/8/1Q6/5PPP/6K1 w - - 0 1", solution: "f7h6 g8h8 b3g8 f8g8 h6f7", difficulty: 1600},
  {fen: "r4rk1/pp3ppp/8/3N4/4Q3/4R3/PP3PPP/6K1 w - - 0 1", solution: "d5e7 g8h8 e4h7 h8h7 e3h3", difficulty: 1650},
  {fen: "1rr3k1/5ppp/8/8/8/3Q4/3R1PPP/3R2K1 w - - 0 1", solution: "d3d8 c8d8 d2d8 b8d8 d1d8", difficulty: 1750},
  {fen: "6k1/pp3ppp/8/2q5/Q7/8/PP3nPP/5RK1 b - - 0 1", solution: "f2h3 g1h1 c5g1 f1g1 h3f2", difficulty: 1800},
  {fen: "r4rk1/pp3pp1/8/8/8/3B4/PP3PP1/3Q2KR w - - 0 1", solution: "h1h8 g8h8 d1h5 h8g8 h5h7", difficulty: 1900},
  {fen: "5rk1/5p1p/6p1/8/7Q/3R4/1B2rPPP/6K1 w - - 0 1", solution: "h4h7 g8h7 d3h3 h7g8 h3h8", difficulty: 2000},
];

