import { DefaultSession} from "next-auth";

declare module "next-auth" {
  interface User  {
    username: string | null;
    boardTheme: Prisma.JsonValue;
    pieceTheme: Prisma.JsonValue;
    isPremium: boolean;
  }

  interface Session {
    user: {
      id: string;
      username: string | null;
      boardTheme: Prisma.JsonValue;
      pieceTheme: Prisma.JsonValue;
      isPremium: boolean;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    username: string | null;
    boardTheme?: string;
    pieceTheme?: string;
    isPremium?: boolean;
  }
}