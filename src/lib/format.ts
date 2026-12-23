export function formatMoney(n: number | null | undefined): string {
  if (n == null) return "—";
  if (n > 0) return `+£${n.toFixed(2)}`;
  if (n < 0) return `-£${Math.abs(n).toFixed(2)}`;
  return `£${n.toFixed(2)}`;
}

export function formatKickoff(kickoff: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/London",
  }).format(kickoff);
}

export function profitClass(n: number | null | undefined): string {
  if (n == null) return "text-muted-foreground/60";
  if (n > 0) return "text-success";
  if (n < 0) return "text-danger";
  return "text-muted-foreground";
}

/** What a bet cost and what it pays, in words. `profit` is null until it's settled. */
export function betReturnText({
  stake,
  profit,
  potentialReturn,
}: {
  stake: number;
  profit: number | null;
  potentialReturn: number;
}): string {
  const on = `£${stake.toFixed(Number.isInteger(stake) ? 0 : 2)} on`;
  if (profit == null) return `${on}, could pay £${potentialReturn.toFixed(2)}`;
  const paid = stake + profit;
  if (paid > 0) return `${on}, paid £${paid.toFixed(2)}`;
  return `${on}, would have paid £${potentialReturn.toFixed(2)}`;
}
