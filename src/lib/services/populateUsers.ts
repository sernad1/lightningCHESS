import prisma from "@/lib/prisma";
import { User } from "@prisma/client";


export async function populateUsers(hash: string): Promise<[User, User]>{
    const user1 = await prisma.user.upsert({
        where: {email: "chessuser1@gmail.com"},
        update: {},
        create: {
            email: "chessuser1@gmail.com",
            username: "User1",
            password: hash
        }
    });

   const user2 = await prisma.user.upsert({
        where: {email: "chessuser2@gmail.com"},
        update: {},
        create: {
            email: "chessuser2@gmail.com",
            username: "User2",
            password: hash
        }
    });
    console.log("Users seeded successfully");

    return [user1, user2]
}