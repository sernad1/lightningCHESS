import { redirect } from "next/navigation";
import { getGameByIdAction } from "@/actions/history";
import GameReviewView from "@/components/history/GameReviewView";

interface GameReviewPageProps {
  params: Promise<{ gameId: string }>;
}

export default async function GameReviewPage({ params }: GameReviewPageProps) {
  const { gameId } = await params;
  const game = await getGameByIdAction(gameId);

  if (!game) {
    redirect("/history");
  }

  return <GameReviewView game={game} />;
}
