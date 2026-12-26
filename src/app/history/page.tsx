import { redirect } from "next/navigation";
import { getUserGamesAction } from "@/actions/history";
import HistoryView from "@/components/history/HistoryView";
import { Suspense } from "react";

async function HistoryContent() {
  const games = await getUserGamesAction();
  if (!games) redirect("/");

  return <HistoryView games={games} />;
}

export default function HistoryPage() {
  return (
    <Suspense fallback={<div className="p-8 text-main-light">Ładowanie historii...</div>}>
      <HistoryContent />
    </Suspense>
  );
}