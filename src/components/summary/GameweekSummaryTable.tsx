"use client";

import { useState } from "react";
import type { SummaryResponse, UserProfitCell } from "@/types";
import { formatMoney, profitClass } from "@/lib/format";
import PlainSelect from "./PlainSelect";

export interface BetDetail {
  gameweek: number | null;
  userName: string;
  homeTeam: string;
  awayTeam: string;
  selection: string;
  odds: number;
  potentialReturn: number;
}

function returnText(cell: UserProfitCell, potentialReturn: number): string {
  const stake = `£${cell.stake.toFixed(Number.isInteger(cell.stake) ? 0 : 2)} on`;
  if (cell.profit == null) return `${stake}, could pay £${potentialReturn.toFixed(2)}`;
  if (cell.return > 0) return `${stake}, paid £${cell.return.toFixed(2)}`;
  return `${stake}, would have paid £${potentialReturn.toFixed(2)}`;
}

export default function GameweekSummaryTable({
  summary,
  betDetails,
}: {
  summary: SummaryResponse;
  betDetails: BetDetail[];
}) {
  const last = summary.byGameweek.length - 1;
  const [selected, setSelected] = useState(last);
  const week = summary.byGameweek[selected];
  const season = summary.cumulativeByGameweek[selected];
  const detailByUser = new Map(
    betDetails.filter((d) => d.gameweek === week.gameweek).map((d) => [d.userName, d])
  );
  const users = [...summary.users].sort((a, b) => (season[b] ?? 0) - (season[a] ?? 0));

  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight">Gameweek bets</h2>
        <PlainSelect
          aria-label="Gameweek"
          value={selected}
          onChange={(e) => setSelected(Number(e.target.value))}
        >
          {summary.byGameweek
            .map((gw, i) => (
              <option key={gw.gameweek} value={i}>
                GW {gw.gameweek}
              </option>
            ))
            .reverse()}
        </PlainSelect>
      </div>
      <ul className="lg:grid lg:grid-cols-2 lg:gap-x-12">
        {users.map((user) => {
          const cell = week.perUser[user];
          const bet = detailByUser.get(user);
          return (
            <li key={user} className="flex justify-between gap-3 border-t border-border py-3">
              <div className="min-w-0">
                <p className="font-semibold">{user}</p>
                <div className="text-sm text-muted-foreground">
                  {bet ? (
                    <>
                      <p>
                        {bet.selection} at {bet.odds.toFixed(2)}
                      </p>
                      <p>
                        {bet.homeTeam} v {bet.awayTeam}
                      </p>
                      <p>{returnText(cell, bet.potentialReturn)}</p>
                    </>
                  ) : (
                    <p className={cell.missed ? "text-danger" : ""}>
                      {cell.missed ? "No bet placed" : "No bet yet"}
                    </p>
                  )}
                </div>
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <p className={`font-semibold ${cell.profit == null ? "text-muted-foreground" : profitClass(cell.profit)}`}>
                  {cell.profit != null ? formatMoney(cell.profit) : bet ? "to play" : ""}
                </p>
                <p className="text-sm text-muted-foreground">
                  season {season[user] == null ? "£0.00" : formatMoney(season[user])}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
