import prisma from "@/lib/prisma";
import { populateGames } from "@/lib/services/populateGames";
import { populatePuzzles } from "@/lib/services/populatePuzzles";
import { populateUsers } from "@/lib/services/populateUsers";
import bcrypt from "bcryptjs";

async function main(){
    const userHash = await bcrypt.hash("test1234", 10);
    const [user1, user2] = await populateUsers(userHash);
    await populateGames(user1, user2);
    await populatePuzzles();
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });