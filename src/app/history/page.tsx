import { redirect } from "next/navigation";
import { getUserGamesAction } from "@/actions/history";
import HistoryView from "@/components/history/HistoryView";

export default async function HistoryPage() {
  const games = await getUserGamesAction();

  if (!games) {
    redirect("/");
  }

  return <HistoryView games={games} />;
}
