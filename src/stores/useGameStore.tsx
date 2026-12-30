import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { Chess, Square } from "chess.js";
import { GameStore, PromotionPiece } from "@/types/zustand/game";
import { getGameOverStatus } from "@/lib/services/gameover";
import { initializeBoardPieces, applyMoveToPieces } from "@/lib/utils";

const chess = new Chess();

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => {
      const applyChessMove = (from: string, to: string, promotion?: PromotionPiece): boolean => {
        try {
          const move = chess.move({ from, to, promotion });
          if (!move) return false;

          const currentPieces = get().pieces;
          const movingPiece = currentPieces.find((piece) => piece.square === move.from);
          const animatedIds = movingPiece ? [movingPiece.id] : [];

          if (move.flags.includes("k") || move.flags.includes("q")) {
            const rank = move.color === "w" ? "1" : "8";
            const isKingSide = move.flags.includes("k");
            const rookSquare = `${isKingSide ? "h" : "a"}${rank}`;
            const rook = currentPieces.find((piece) => piece.square === rookSquare);

            if (rook) animatedIds.push(rook.id);
          }

          const nextPieces = applyMoveToPieces(currentPieces, move);
          const { isOver, result: gameResult, reason } = getGameOverStatus(chess);

          set({ fen: chess.fen(), pgn: chess.pgn(), turn: chess.turn(), status: isOver ? "COMPLETED" : "IN_PROGRESS",
            result: gameResult ?? null, endingReason: reason ?? "", pieces: nextPieces, lastMove: move,
            lastMovePieceIds: animatedIds, moveVersion: get().moveVersion + 1, pendingPromotion: null});

          return true;
        } catch {
          return false;
        }
      };

      return { id: null, matchType: "ONLINE", timeControlMode: "RAPID", playerSide: "w", status: "WAITING",
        result: null, endingReason: "", fen: chess.fen(), pgn: "", turn: chess.turn(), whiteTimeMs: 600000,
        blackTimeMs: 600000, pieces: initializeBoardPieces(chess), lastMove: null, lastMovePieceIds: [],
        moveVersion: 0, pendingPromotion: null, hasHydrated: false, aiDifficulty: "EASY", isSaved: false,

        actions: {
          initGame: ({ id, matchType = "ONLINE", timeControlMode = "RAPID", aiDifficulty = get().aiDifficulty, 
            timeMs = 600000, fen, playerSide = get().playerSide}) => {
            if (fen) chess.load(fen);
            else chess.reset();

            set({ id, matchType, timeControlMode, aiDifficulty, playerSide, status: "IN_PROGRESS", result: null, endingReason: "",
              fen: chess.fen(), pgn: chess.pgn(), turn: chess.turn(), whiteTimeMs: timeMs, blackTimeMs: timeMs, isSaved: false,
              pieces: initializeBoardPieces(chess), lastMove: null, lastMovePieceIds: [], moveVersion: 0, pendingPromotion: null});
          },

          makeMove: (from, to, promotion) => {
            if (get().status !== "IN_PROGRESS") return false;
            if (!promotion) {
              const piece = chess.get(from as Square);
              const isPromotionRank = to[1] === "8" || to[1] === "1";

              if (piece?.type === "p" && isPromotionRank) {
                const isLegalPromotion = chess.moves({ square: from as Square, verbose: true }).some((m) => m.to === to && m.flags.includes("p"));

                if (isLegalPromotion) {
                  set({pendingPromotion: {from: from as Square, to: to as Square, color: chess.turn()}});
                  return false;
                }
              }
            }
            return applyChessMove(from, to, promotion);
          },

          confirmPromotion: (piece) => {
            const pending = get().pendingPromotion;
            if (!pending || get().status !== "IN_PROGRESS") return;
            applyChessMove(pending.from, pending.to, piece);
          },
          cancelPromotion: () => set({ pendingPromotion: null }),
          setMatchType: (matchType) => set({ matchType }),
          setTimeControlMode: (timeControlMode) => set({ timeControlMode }),
          setClocks: (whiteTimeMs, blackTimeMs) => set({ whiteTimeMs, blackTimeMs }),
          setAiDifficulty: (aiDifficulty) => set({aiDifficulty}),
          tickClock: (deltaMs) => {
            const { status, turn, whiteTimeMs, blackTimeMs } = get();
            if (status !== "IN_PROGRESS" || deltaMs <= 0) return;

            const isWhite = turn === "w";
            const nextTime = Math.max(0, (isWhite ? whiteTimeMs : blackTimeMs) - deltaMs);

            if (nextTime === 0) {
              set({...(isWhite ? { whiteTimeMs: 0 } : { blackTimeMs: 0 }), status: "COMPLETED",
                result: isWhite ? "BLACK_WIN" : "WHITE_WIN", endingReason: "Koniec czasu", pendingPromotion: null});
              return;
            }

            set(isWhite ? { whiteTimeMs: nextTime } : { blackTimeMs: nextTime });
          },
          endGame: (result, status = "COMPLETED", endingReason = "") => set({ status, result, endingReason, pendingPromotion: null }),
          resetGame: () => {
            chess.reset();
            set({ id: null, status: "WAITING", result: null, endingReason: "", fen: chess.fen(), pgn: "", turn: chess.turn(),
              whiteTimeMs: 600000, blackTimeMs: 600000, pieces: initializeBoardPieces(chess), lastMove: null, lastMovePieceIds: [],
              moveVersion: 0, pendingPromotion: null, isSaved: false,
            });
          },
          markAsSaved: () => set({isSaved: true}),
          syncAfterHydration: () => {
            const { status, pgn, fen } = get();

            if (status === "WAITING") {
              chess.reset();
              set({ hasHydrated: true });
              return;
            }

            try {
              if (pgn) chess.loadPgn(pgn);
              else if (fen) chess.load(fen);
              else chess.reset();

              set({ fen: chess.fen(), pgn: chess.pgn(), turn: chess.turn(), pieces: initializeBoardPieces(chess),
                lastMovePieceIds: [], moveVersion: 0, pendingPromotion: null, hasHydrated: true});
            } catch {
              chess.reset();
              set({ id: null, status: "WAITING", result: null, endingReason: "", fen: chess.fen(), pgn: "", turn: chess.turn(),
                whiteTimeMs: 600000, blackTimeMs: 600000, pieces: initializeBoardPieces(chess), lastMove: null, lastMovePieceIds: [],
                moveVersion: 0, pendingPromotion: null, hasHydrated: true});
            }
          },
        },
      };
    },
    {
      name: "lightning-chess-game", storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        id: state.id, matchType: state.matchType, timeControlMode: state.timeControlMode, playerSide: state.playerSide, 
        status: state.status, result: state.result, endingReason: state.endingReason, fen: state.fen, pgn: state.pgn, isSaved: state.isSaved,
        turn: state.turn, whiteTimeMs: state.whiteTimeMs, blackTimeMs: state.blackTimeMs, lastMove: state.lastMove, aiDifficulty: state.aiDifficulty
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error || !state) {
          queueMicrotask(() => useGameStore.setState({ hasHydrated: true }));
          return;
        }
        state.actions.syncAfterHydration();
      },
    }
  )
);

export const useGameId = () => useGameStore((state) => state.id);
export const useGameMatchType = () => useGameStore((state) => state.matchType);
export const useGameTimeControlMode = () => useGameStore((state) => state.timeControlMode);
export const useGamePlayerSide = () => useGameStore((state) => state.playerSide);
export const useGameStatus = () => useGameStore((state) => state.status);
export const useGameResult = () => useGameStore((state) => state.result);
export const useGameAIDifficulty = () => useGameStore((state) => state.aiDifficulty);
export const useGameEndingReason = () => useGameStore((state) => state.endingReason);
export const useGamePgn = () => useGameStore((state) => state.pgn);
export const useGameFen = () => useGameStore((state) => state.fen);
export const useGameMoveTurn = () => useGameStore((state) => state.turn);
export const useGameWhiteTime = () => useGameStore((state) => state.whiteTimeMs);
export const useGameBlackTime = () => useGameStore((state) => state.blackTimeMs);
export const useGamePieces = () => useGameStore((state) => state.pieces);
export const useLastMove = () => useGameStore((state) => state.lastMove);
export const useLastMovePieceIds = () => useGameStore((state) => state.lastMovePieceIds);
export const useMoveVersion = () => useGameStore((state) => state.moveVersion);
export const usePendingPromotion = () => useGameStore((state) => state.pendingPromotion);
export const useGameHasHydrated = () => useGameStore((state) => state.hasHydrated);
export const useGameStoreActions = () => useGameStore((state) => state.actions);
export const useGameIsSaved = () => useGameStore((state) => state.isSaved);