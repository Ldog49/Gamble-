"use client";

import { useState } from "react";
import { BET_TYPE_LABELS, type BetDTO } from "@/types";
import BetConfirmForm, { type BetFormValues } from "@/components/bets/BetConfirmForm";
import ResultBadge from "@/components/bets/ResultBadge";
import { betReturnText, formatMoney, profitClass } from "@/lib/format";

function betFormValuesFromBet(bet: BetDTO): BetFormValues {
  return {
    betType: bet.betType,
    betTypeRaw: bet.betTypeRaw ?? "",
    homeTeam: bet.homeTeam,
    awayTeam: bet.awayTeam,
    selection: bet.selection,
    odds: String(bet.odds),
    stake: String(bet.stake),
    potentialReturn: String(bet.potentialReturn),
  };
}

export default function AdminBetsList({ bets: initialBets }: { bets: BetDTO[] }) {
  const [bets, setBets] = useState(initialBets);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleBetUpdated(updated: BetDTO) {
    setBets((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
  }

  async function handleSaveEdit(betId: string, values: BetFormValues) {
    setSavingId(betId);
    setError(null);
    try {
      const res = await fetch(`/api/bets/${betId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          betType: values.betType,
          betTypeRaw: values.betTypeRaw || null,
          homeTeam: values.homeTeam,
          awayTeam: values.awayTeam,
          selection: values.selection,
          odds: Number(values.odds),
          stake: Number(values.stake),
          potentialReturn: Number(values.potentialReturn),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Could not save changes");
      }
      const patched = (await res.json()) as BetDTO;

      // Corrected team names might now resolve to a fixture that didn't
      // match before — re-run grading immediately so the fix takes effect
      // straight away rather than waiting for the next sync.
      const gradeRes = await fetch(`/api/bets/${betId}/grade`, { method: "POST" });
      const finalBet = gradeRes.ok ? ((await gradeRes.json()) as BetDTO) : patched;

      handleBetUpdated(finalBet);
      setEditingId(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(betId: string) {
    setSavingId(betId);
    setError(null);
    try {
      const res = await fetch(`/api/bets/${betId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Could not delete bet");
      setBets((prev) => prev.filter((b) => b.id !== betId));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSavingId(null);
      setConfirmingDeleteId(null);
    }
  }

  if (bets.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No bets yet.</p>
    );
  }

  return (
    <div className="lg:grid lg:grid-cols-2 lg:gap-x-12">
      {error && (
        <p className="mb-3 rounded-lg bg-danger-subtle px-3 py-2 text-sm text-danger lg:col-span-2">{error}</p>
      )}
      {bets.map((bet) => (
        <div key={bet.id} className="border-t border-border py-3">
          {editingId === bet.id ? (
            <BetConfirmForm
              initialValues={betFormValuesFromBet(bet)}
              onSubmit={(values) => handleSaveEdit(bet.id, values)}
              onCancel={() => setEditingId(null)}
              submitting={savingId === bet.id}
              submitLabel="Save changes"
            />
          ) : (
            <>
              <div className="flex justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">
                    {bet.userName}{" "}
                    <span className="text-sm font-normal text-muted-foreground">
                      {bet.gameweek == null ? "no gameweek" : `GW ${bet.gameweek}`}
                    </span>
                  </p>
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
                  <ResultBadge bet={bet} onChanged={handleBetUpdated} />
                  {bet.profit != null && (
                    <p className={`font-semibold ${profitClass(bet.profit)}`}>
                      {formatMoney(bet.profit)}
                    </p>
                  )}
                </div>
              </div>
              <div className="-mb-2 flex gap-5">
                <button
                  onClick={() => setEditingId(bet.id)}
                  className="min-h-11 cursor-pointer pr-1 text-sm font-medium text-muted-foreground transition hover:text-foreground"
                >
                  Edit
                </button>
                {confirmingDeleteId === bet.id ? (
                  <>
                    <button
                      onClick={() => handleDelete(bet.id)}
                      disabled={savingId === bet.id}
                      className="min-h-11 cursor-pointer rounded-lg bg-danger-subtle px-3.5 text-sm font-medium text-danger disabled:opacity-50"
                    >
                      Confirm delete
                    </button>
                    <button
                      onClick={() => setConfirmingDeleteId(null)}
                      className="min-h-11 cursor-pointer px-1 text-sm font-medium text-muted-foreground transition hover:text-foreground"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setConfirmingDeleteId(bet.id)}
                    className="min-h-11 cursor-pointer px-1 text-sm font-medium text-danger transition hover:underline underline-offset-4"
                  >
                    Delete
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
