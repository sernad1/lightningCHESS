import { auth } from "@/auth";
import Sidebar from "@/components/Sidebar";
import LandingPage from "@/components/LandingPage";
import { GameSetupCard } from "@/components/chess/GameSetupCard";

export const instant = false;

export default async function HomePage() {
  const session = await auth();

  if (!session) {
    return <LandingPage />;
  }

  return (
    <div className="flex min-h-screen bg-main-darkest text-main-white">
      <Sidebar />

      <main className="flex-1 p-6 md:p-8 flex flex-col items-center justify-center">
        <div className="w-full max-w-xl space-y-6">
          <header className="text-center">
            <h1 className="text-3xl font-bold text-main-white">
              Witaj, {session.user?.name || session.user?.email}! 👋
            </h1>
            <p className="text-main-light text-sm mt-1.5">
              Skonfiguruj nową partię poniżej lub wybierz opcję z Sidebaru.
            </p>
          </header>

          <div className="bg-main-darkest/80 border border-main-dark/60 rounded-2xl p-6 sm:p-8 shadow-lg flex justify-center">
            <GameSetupCard />
          </div>
        </div>
      </main>
    </div>
  );
}
