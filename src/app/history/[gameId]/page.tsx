import GameReviewView from "@/components/history/GameReviewView";

interface GameReviewPageProps {
  params: Promise<{ gameId: string }>;
}

export default async function GameReviewPage({ params }: GameReviewPageProps) {
  const { gameId } = await params;
  return <GameReviewView gameId={gameId} />;
}
