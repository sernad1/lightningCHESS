import { GameResult, MatchType, TimeControlMode } from "@prisma/client";

export interface HistoryGameItem {
  id: string;
  whitePlayer: { username: string; rating: number };
  blackPlayer: { username: string; rating: number };
  userSide: "w" | "b";
  matchType: MatchType;
  timeControlMode: TimeControlMode;
  result: GameResult;
  pgn: string;
  movesCount: number;
  createdAt: string;
}

export const MOCK_GAMES: HistoryGameItem[] = [
  {
    id: "game-1",
    whitePlayer: { username: "ukurlovich", rating: 656 },
    blackPlayer: { username: "Marko (AI)", rating: 300 },
    userSide: "w",
    matchType: "VS_AI",
    timeControlMode: "RAPID",
    result: "WHITE_WIN",
    pgn: "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. Bxf7+ Kxf7 5. Nxe5+ Nxe5 6. Qh5+ Ng6 7. Qxc5",
    movesCount: 7,
    createdAt: "Nov 21, 2026",
  },
  {
    id: "game-2",
    whitePlayer: { username: "ukurlovich", rating: 656 },
    blackPlayer: { username: "bernbabybern123", rating: 688 },
    userSide: "w",
    matchType: "ONLINE",
    timeControlMode: "RAPID",
    result: "BLACK_WIN",
    pgn: "1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bg5 Be7 5. e3 O-O 6. Nf3 h6 7. Bh4 b6",
    movesCount: 7,
    createdAt: "Oct 3, 2026",
  },
  {
    id: "game-3",
    whitePlayer: { username: "Huinca43", rating: 674 },
    blackPlayer: { username: "ukurlovich", rating: 664 },
    userSide: "b",
    matchType: "ONLINE",
    timeControlMode: "BLITZ",
    result: "WHITE_WIN",
    pgn: "1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6",
    movesCount: 5,
    createdAt: "Oct 3, 2026",
  },
];