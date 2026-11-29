import { GameResult, GameStatus, MatchType, User } from "@prisma/client";
import { STARTING_TIME_MS } from "@/lib/constants";
import { SeedGameInput } from "@/types/seed";
import prisma from "@/lib/prisma";
import { Chess } from "chess.js";

async function syncUserStats(userId: string){
    const [wins, losses, draws] = await Promise.all([
        prisma.game.count({
            where: {status: GameStatus.COMPLETED,
                OR: [{whitePlayerId: userId, result: GameResult.WHITE_WIN}, {blackPlayerId: userId, result: GameResult.BLACK_WIN}]
            }
        }),
        prisma.game.count({
            where: {status: GameStatus.COMPLETED,
                OR: [{whitePlayerId: userId, result: GameResult.BLACK_WIN}, {blackPlayerId: userId, result: GameResult.WHITE_WIN}]
            }
        }),
        prisma.game.count({
            where: { status: GameStatus.COMPLETED, result: GameResult.DRAW,
                OR: [{whitePlayerId: userId}, {blackPlayerId: userId}]
            }
        })
    ]);

    await prisma.user.update({
        where: {id: userId},
        data: {wins, losses, draws}
    });
}

export async function populateGames(user1: User, user2: User){
    const now = Date.now();
    const hourMs = 60 * 60 * 1000;
    const realLifeGames: SeedGameInput[] = [
        // Aronian vs. Moussard (FIDE World Blitz Team Final, London 2025)
        {
            id: "00000000-0000-4000-8000-000000000001",
            whitePlayerId: user1.id,
            blackPlayerId: user2.id,
            result: GameResult.WHITE_WIN,
            playedAt: new Date(now - 72 * hourMs),
            pgn: "1. e4 c5 2. Nf3 d6 3. Bb5+ Nd7 4. d4 cxd4 5. Qxd4 a6 6. Be2 Ngf6 7. c4 e5 8. Qe3 d5 9. cxd5 Bc5 10. Qd3 Ng4 11. Rf1 Qb6 12. h3 Bxf2+ 13. Kd1 Ne3+ 14. Bxe3 Bxe3 15. Nbd2 Bxd2 16. Qxd2 O-O 17. Rc1 Nf6 18. Bd3 Re8 19. Kc2 Bd7 20. Kb1 h6 21. g4 Nxd5 22. exd5 e4 23. Bc2 exf3 24. Qd3 Qg6 25. Qxf3 f5 26. Bxf5 Bxf5+ 27. Qxf5 Qxf5+ 28. Rxf5 Re7 29. a4 Rd8 30. Rc5 Re3 31. Rc7 Rxh3 32. Rff7 Rxd5 33. Rxg7+ Kf8 34. Rcf7+ Ke8 35. Rxb7 Kf8 36. Rbf7+ Ke8 37. Ra7 Kf8 38. Rgb7 Rd8 39. Rxa6 Rh4 40. Rf6+ Kg8 41. Rg6+ Kf8 42. a5 Ra8 43. a6 Rh1+ 44. Ka2 Rd1 45. Rxh6 Kg8 46. a7 Rdd8 47. Ra6 1-0",
            timeControlMode: "BLITZ"
        },
        // Ognean vs. Zhigalko (Titled Tuesday Blitz, 2021)
        {
            id: "00000000-0000-4000-8000-000000000002",
            whitePlayerId: user1.id,
            blackPlayerId: user2.id,
            result: GameResult.BLACK_WIN,
            playedAt: new Date(now - 48 * hourMs),
            pgn: "1. e4 c5 2. Nf3 Nc6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 e5 6. Ndb5 d6 7. Nd5 Nxd5 8. exd5 Nb8 9. a4 Be7 10. Be2 O-O 11. Bd2 f5 12. a5 Nd7 13. Bb4 Nf6 14. Qd2 f4 15. f3 Bf5 16. g4 Bg6 17. h4 a6 18. Na3 e4 19. O-O-O Rc8 20. h5 Bf7 21. h6 Nxd5 22. hxg7 Re8 23. fxe4 f3 24. Kb1 Bg5 25. Qd4 fxe2 26. exd5 exd1=Q+ 27. Qxd1 Bg6 28. Ka2 Bf6 29. c3 Bxg7 30. Qf3 Re4 31. Qh3 Qd7 32. Qh4 Rxg4 33. Qh2 Be5 34. Qd2 Rf8 35. Re1 Rf5 36. Nc4 0-1",
            timeControlMode: "BLITZ"
        },
        // Nakamura vs. Obolenskikh (Titled Tuesday Blitz, 2021)
        {
            id: "00000000-0000-4000-8000-000000000003",
            whitePlayerId: user1.id,
            blackPlayerId: user2.id,
            result: GameResult.WHITE_WIN,
            playedAt: new Date(now - 24 * hourMs),
            pgn: "1. Nf3 d5 2. e3 Nf6 3. c4 c6 4. d4 Bf5 5. Nc3 e6 6. Nh4 Bg4 7. Qb3 Qb6 8. h3 Bh5 9. Bd2 Nbd7 10. g4 Bg6 11. Nxg6 hxg6 12. Bg2 g5 13. c5 Qxb3 14. axb3 a6 15. b4 Rc8 16. f4 Nh7 17. Bf1 Be7 18. Bd3 gxf4 19. exf4 g6 20. Kf2 Bf6 21. Ne2 Ke7 22. g5 Bg7 23. h4 Rcg8 24. Rag1 Nhf8 25. Be3 f6 26. Nc1 Rh7 27. Ne2 Rgh8 28. Kg3 Kf7 29. Rf1 Ke8 30. Bc2 e5 31. fxe5 fxe5 32. Kg4 exd4 33. Bxd4 Ne5+ 34. Bxe5 Bxe5 35. Nf4 Bxf4 36. Rxf4 Re7 37. Rhf1 Rg8 38. Rxf8+ Rxf8 39. Bxg6+ Rff7 40. h5 Kf8 41. Bxf7 Rxf7 42. Rxf7+ Kxf7 43. Kf5 Kg7 44. h6+ Kh7 45. b3 Kg8 46. g6 Kh8 47. Kf6 d4 48. Kf7 d3 49. g7+ Kh7 50. g8=Q+ Kxh6 51. Qg6# 1-0",
            timeControlMode: "BLITZ"
        },
        // Nakamura vs. Carlsen (World Blitz Tiebreak Round 1, Moscow 2019)
        {
            id: "00000000-0000-4000-8000-000000000004",
            whitePlayerId: user1.id,
            blackPlayerId: user2.id,
            result: GameResult.DRAW,
            playedAt: new Date(now - 6 * hourMs),
            pgn: "1. e4 e5 2. Nf3 Nc6 3. Bb5 Nf6 4. d3 Bc5 5. c3 O-O 6. O-O d6 7. h3 a6 8. Ba4 b5 9. Bc2 h6 10. Re1 Re8 11. b4 Bb6 12. a4 Bd7 13. Nbd2 Ne7 14. Nf1 a5 15. bxa5 Rxa5 16. Be3 Bxe3 17. Nxe3 Ng6 18. axb5 Rxb5 19. Ba4 Rb8 20. Bxd7 Qxd7 21. Qc2 Nf4 22. Kh2 Qb5 23. Red1 Qb2 24. Ra2 Qxc2 25. Rxc2 Rb3 26. g3 Ne6 27. Nd2 Rb7 28. Ndc4 Ra8 29. Kg2 Ra4 30. f3 Nd7 31. d4 f6 32. h4 h5 33. Kf2 Kf8 34. Rdd2 Rb1 35. d5 Nec5 36. Ra2 Rc1 37. Rdc2 Kf7 38. Ke2 Rxc2+ 39. Rxc2 g6 40. Rb2 f5 41. exf5 gxf5 42. f4 exf4 43. gxf4 Nf6 44. Rb8 Nxd5 45. Nxd6+ cxd6 46. Nxd5 Ke6 47. Nb4 Ne4 48. Kd3 Ra3 49. Rc8 Kd7 50. Rh8 Nxc3 51. Rh7+ Ke6 52. Rh6+ Kf7 53. Kc4 Ne2 54. Nd5 Nxf4 55. Nxf4 Ra4+ 56. Kd5 Rxf4 57. Rxh5 Kg6 58. Rh8 Re4 59. h5+ Kg5 60. h6 Rh4 61. h7 Kg6 62. Kxd6 Rxh7 1/2-1/2",
            timeControlMode: "BLITZ"
        }
    ];

    for (const game of realLifeGames){
        const chess = new Chess();
        chess.loadPgn(game.pgn);

        const gameData = {
            whitePlayer: { connect: { id: game.whitePlayerId } },            
            blackPlayer: { connect: { id: game.blackPlayerId } },            
            matchType: MatchType.ONLINE,
            timeControlMode: game.timeControlMode,
            status: GameStatus.COMPLETED,
            result: game.result,
            pgn: game.pgn,
            fen: chess.fen(),
            whiteTimeRemainingMs: STARTING_TIME_MS[game.timeControlMode],
            blackTimeRemainingMs: STARTING_TIME_MS[game.timeControlMode],
            lastMoveAt: game.playedAt,
            createdAt: game.playedAt
        };

        await prisma.game.upsert({
            where: {id: game.id},
            update: gameData,
            create: { id: game.id, ...gameData }
        });

    }
    await syncUserStats(user1.id);
    await syncUserStats(user2.id);

    console.log(`${realLifeGames.length} games seeded successfully`);
}