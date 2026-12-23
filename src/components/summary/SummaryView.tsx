import type { StandingsRow } from "@/lib/stats/standings";
import type { SummaryResponse } from "@/types";
import GameweekSummaryTable, { type BetDetail } from "./GameweekSummaryTable";
import SeasonGraph from "./SeasonGraph";
import StandingsTable from "./StandingsTable";

export default function SummaryView({
  summary,
  standings,
  betDetails,
  currentUserName,
}: {
  summary: SummaryResponse;
  standings: StandingsRow[];
  betDetails: BetDetail[];
  currentUserName: string | null;
}) {
  const latest = summary.byGameweek[summary.byGameweek.length - 1];
  const toPlay = betDetails.filter(
    (bet) => bet.gameweek === latest.gameweek && latest.perUser[bet.userName]?.profit == null
  ).length;

  return (
    <div className="flex flex-col gap-9 pt-2">
      <div className="grid grid-cols-1 gap-9 lg:grid-cols-2 lg:gap-12">
        <StandingsTable
          rows={standings}
          throughGameweek={latest.gameweek}
          toPlay={toPlay}
          currentUserName={currentUserName}
        />
        <SeasonGraph
          summary={summary}
          playerNames={standings.map((row) => row.userName)}
          currentUserName={currentUserName}
        />
      </div>
      <GameweekSummaryTable summary={summary} betDetails={betDetails} />
      <a
        href="/api/export/bets"
        className="self-start rounded-lg border border-faint px-3.5 py-2.5 text-sm text-muted-foreground transition hover:bg-surface-secondary hover:text-foreground"
      >
        Download backup (CSV + slip photos)
      </a>
    </div>
  );
}
