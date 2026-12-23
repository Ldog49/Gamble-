import type { Fixture } from "@prisma/client";

function formatKickoff(kickoff: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/London",
  }).format(kickoff);
}

function matchStatus(fixture: Fixture): { label: string; live: boolean } {
  const { status, homeScore, awayScore } = fixture;
  const hasScore = homeScore != null && awayScore != null;

  if (status === "FINISHED" && hasScore) {
    return { label: `FT ${homeScore}-${awayScore}`, live: false };
  }
  if ((status === "IN_PLAY" || status === "PAUSED") && hasScore) {
    return { label: `${homeScore}-${awayScore}`, live: true };
  }
  if (status === "POSTPONED") return { label: "Postponed", live: false };
  if (status === "CANCELLED") return { label: "Cancelled", live: false };
  if (status === "SUSPENDED") return { label: "Suspended", live: false };
  return { label: formatKickoff(fixture.kickoff), live: false };
}

export default function GameweekFixtures({ fixtures }: { fixtures: Fixture[] }) {
  if (fixtures.length === 0) return null;

  return (
    <section>
      <h2 className="mb-2 text-lg font-semibold tracking-tight">Matches</h2>
      <ul className="lg:grid lg:grid-cols-2 lg:gap-x-12">
        {fixtures.map((fixture) => {
          const status = matchStatus(fixture);
          return (
            <li
              key={fixture.id}
              className="flex min-h-11 items-center justify-between gap-3 border-t border-border py-2 text-[0.9375rem]"
            >
              <span className="min-w-0 font-medium">
                {fixture.homeTeam} <span className="text-muted-foreground">v</span>{" "}
                {fixture.awayTeam}
              </span>
              <span
                className={
                  status.live
                    ? "flex shrink-0 items-center gap-1 text-sm font-semibold text-danger"
                    : "shrink-0 text-sm text-muted-foreground"
                }
              >
                {status.live && (
                  <span aria-hidden className="size-1.5 rounded-full bg-danger" />
                )}
                {status.label}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
