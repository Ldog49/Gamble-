"use client";

import { useState } from "react";
import type { StandingsRow } from "@/lib/stats/standings";
import { formatMoney, profitClass } from "@/lib/format";

const RANK_MEDALS = ["🥇", "🥈", "🥉"];

function formatFavourite(favourite: StandingsRow["favourite"]): string {
  if (!favourite) return "None yet";
  const { names, timesBacked } = favourite;
  return `${names.join(", ")} (${timesBacked} times${names.length > 1 ? " each" : ""})`;
}

function formatRoi(roi: number | null): string {
  if (roi == null) return "n/a";
  return `${roi > 0 ? "+" : ""}${roi.toFixed(0)}%`;
}

export default function StandingsTable({
  rows,
  throughGameweek,
  toPlay,
  currentUserName,
}: {
  rows: StandingsRow[];
  throughGameweek: number;
  /** Bets in the latest gameweek still waiting on a result. */
  toPlay: number;
  currentUserName: string | null;
}) {
  const [open, setOpen] = useState<string[]>([]);
  const toggle = (name: string) =>
    setOpen(open.includes(name) ? open.filter((n) => n !== name) : [...open, name]);

  return (
    <section>
      <div className="flex items-baseline justify-between gap-3">
        <h1 className="text-xl font-bold tracking-tight">Season standings</h1>
        <span className="text-sm text-muted-foreground">
          GW {throughGameweek}
          {toPlay > 0 && `, ${toPlay} to play`}
        </span>
      </div>
      <ol className="mt-2 divide-y divide-border">
        {rows.map((row, i) => {
          const expanded = open.includes(row.userName);
          const stats = [
            ["wins", row.winCount],
            ["ROI", formatRoi(row.roi)],
            ["avg odds", row.avgOdds?.toFixed(2) ?? "n/a"],
            ["H / A / D", `${row.home} / ${row.away} / ${row.draw}`],
          ];
          return (
            <li key={row.userName}>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => toggle(row.userName)}
                className="grid min-h-11 w-full cursor-pointer grid-cols-[1.75rem_minmax(0,1fr)_auto] items-center gap-2 py-1.5 text-left focus-visible:outline-2 focus-visible:outline-brand-text"
              >
                <span className="text-center text-sm font-semibold text-muted-foreground">
                  {i === rows.length - 1 && rows.length > 3 ? "👟" : (RANK_MEDALS[i] ?? i + 1)}
                </span>
                <span
                  className={`leading-tight ${row.userName === currentUserName ? "font-bold" : "font-medium"}`}
                >
                  {row.userName}
                </span>
                <span className={`font-semibold tabular-nums ${profitClass(row.runningProfit)}`}>
                  {formatMoney(row.runningProfit)}
                </span>
              </button>
              {expanded && (
                <dl className="grid grid-cols-4 gap-x-2 gap-y-3 pb-4 pl-9">
                  {stats.map(([label, value]) => (
                    <div key={label} className="flex flex-col-reverse justify-end">
                      <dt className="text-xs text-muted-foreground">{label}</dt>
                      <dd className="text-[0.9375rem] font-semibold whitespace-nowrap">{value}</dd>
                    </div>
                  ))}
                  <div className="col-span-4 flex flex-col-reverse">
                    <dt className="text-xs text-muted-foreground">favourite team to back</dt>
                    <dd className="text-[0.9375rem] font-semibold">
                      {formatFavourite(row.favourite)}
                    </dd>
                  </div>
                </dl>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
