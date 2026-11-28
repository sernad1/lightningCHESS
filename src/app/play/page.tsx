import { auth } from "@/auth";
import PlayClient from "@/components/chess/play/playClient";

export default async function ChessPage() {
  const session = await auth();
  const userName = session?.user.username;
  
  return (
        <PlayClient username={userName!} />
  )


}