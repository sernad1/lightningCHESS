import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getGameByIdAction } from "@/actions/history";
import GameReviewView from "@/components/history/GameReviewView";

interface GameReviewPageProps {
  params: Promise<{ gameId: string }>;
}

async function GameReviewContent({ params }: GameReviewPageProps) {
  const { gameId } = await params;
  const game = await getGameByIdAction(gameId);

  if (!game) redirect("/history");

  return <GameReviewView game={game} />;
}

export default function GameReviewPage({ params }: GameReviewPageProps) {
  return (
    <Suspense fallback={<div className="p-8 text-main-light">Ładowanie partii...</div>}>
      <GameReviewContent params={params} />
    </Suspense>
  );
}