"use client";

import { useState } from "react";
import { BET_TYPE_LABELS, type BetDTO } from "@/types";
import { betReturnText, formatMoney, profitClass } from "@/lib/format";
import ResultBadge from "./ResultBadge";

export default function WeekTable({
  bets: initialBets,
  canEdit,
}: {
  bets: BetDTO[];
  /** Only the admin can change results. */
  canEdit: boolean;
}) {
  const [bets, setBets] = useState(initialBets);

  function handleBetUpdated(updated: BetDTO) {
    setBets((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
  }

  return (
    <section>
      <h2 className="mb-2 text-lg font-semibold tracking-tight">Bets</h2>
      {bets.length === 0 ? (
        <p className="border-t border-border py-3 text-sm text-muted-foreground">
          No bets for this gameweek yet.
        </p>
      ) : (
        <ul className="lg:grid lg:grid-cols-2 lg:gap-x-12">
          {bets.map((bet) => (
            <li key={bet.id} className="flex justify-between gap-3 border-t border-border py-3">
              <div className="min-w-0">
                <p className="font-semibold">{bet.userName}</p>
                <div className="text-sm text-muted-foreground">
                  <p>
                    {bet.selection} at {bet.odds.toFixed(2)}
                    {bet.betType !== "MATCH_RESULT" && ` (${BET_TYPE_LABELS[bet.betType]})`}
                  </p>
                  <p>
                    {bet.homeTeam} v {bet.awayTeam}
                  </p>
                  <p>{betReturnText(bet)}</p>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5 tabular-nums">
                <ResultBadge bet={bet} onChanged={canEdit ? handleBetUpdated : undefined} />
                {bet.profit != null && (
                  <p className={`font-semibold ${profitClass(bet.profit)}`}>
                    {formatMoney(bet.profit)}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
