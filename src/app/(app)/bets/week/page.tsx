import { prisma } from "@/lib/prisma";
import { toBetDTO } from "@/lib/serialize";
import { getCurrentUser } from "@/lib/session";
import { isAdminUser } from "@/lib/admin";
import { getCurrentGameweek } from "@/lib/footballData/gameweek";
import WeekTable from "@/components/bets/WeekTable";
import SyncResultsButton from "@/components/bets/SyncResultsButton";
import GameweekFixtures from "@/components/bets/GameweekFixtures";

export default async function WeekPage() {
  const [user, gameweek] = await Promise.all([getCurrentUser(), getCurrentGameweek()]);

  const [bets, fixtures] = gameweek
    ? await Promise.all([
        prisma.bet.findMany({
          where: { gameweek },
          include: { user: true },
          orderBy: { createdAt: "asc" },
        }),
        prisma.fixture.findMany({
          where: { gameweek },
          orderBy: { kickoff: "asc" },
        }),
      ])
    : [[], []];

  return (
    <div className="flex flex-col gap-9 pt-2">
      <div className="flex items-start justify-between gap-3">
        <h1 className="text-xl font-bold tracking-tight leading-11">
          {gameweek ? `Gameweek ${gameweek}` : "This Week's Bets"}
        </h1>
        <SyncResultsButton />
      </div>
      {gameweek == null ? (
        <p className="text-sm text-muted-foreground">
          No fixtures synced yet. Tap &quot;Sync results&quot; to load the
          Premier League schedule, then upload a bet.
        </p>
      ) : (
        <>
          <GameweekFixtures fixtures={fixtures} />
          <WeekTable
            bets={bets.map(toBetDTO)}
            canEdit={user != null && isAdminUser(user.name)}
          />
        </>
      )}
    </div>
  );
}
