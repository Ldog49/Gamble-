import { prisma } from "@/lib/prisma";
import { aggregateSummary } from "@/lib/stats/aggregate";
import { aggregateStandings } from "@/lib/stats/standings";
import { getLockedGameweeks } from "@/lib/footballData/gameweek";
import { getCurrentUser } from "@/lib/session";
import SummaryView from "@/components/summary/SummaryView";

export default async function SummaryPage() {
  const [users, bets, lockedGameweeks, currentUser] = await Promise.all([
    prisma.user.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.bet.findMany({ include: { user: true } }),
    getLockedGameweeks(),
    getCurrentUser(),
  ]);

  const userNames = users.map((u) => u.name);
  const summary = aggregateSummary(bets, userNames, lockedGameweeks);

  if (summary.byGameweek.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-lg font-semibold">Season Summary</h1>
        <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No bets tied to a gameweek yet — upload a bet slip and sync results
          to see the standings and season graph here.
        </p>
      </div>
    );
  }

  const standings = aggregateStandings(bets, userNames, lockedGameweeks);
  const betDetails = bets.map((bet) => ({
    gameweek: bet.gameweek,
    userName: bet.user.name,
    homeTeam: bet.homeTeam,
    awayTeam: bet.awayTeam,
    selection: bet.selection,
    odds: Number(bet.odds),
    potentialReturn: Number(bet.potentialReturn),
  }));

  return (
    <SummaryView
      summary={summary}
      standings={standings}
      betDetails={betDetails}
      currentUserName={currentUser?.name ?? null}
    />
  );
}
