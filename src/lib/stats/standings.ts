import type { Bet } from "@prisma/client";
import { teamCandidateStrings } from "@/lib/footballData/teamNameMatch";
import { classifySide } from "@/lib/grading/matchers/matchResult";
import { computeProfit, MISSED_BET_PENALTY } from "./aggregate";
import type { BetWithUser } from "./aggregate";

export interface FavouriteTeams {
  /** More than one when teams are tied. */
  names: string[];
  timesBacked: number;
}

export interface StandingsRow {
  userName: string;
  runningProfit: number;
  totalStaked: number;
  winCount: number;
  avgOdds: number | null;
  home: number;
  away: number;
  draw: number;
  roi: number | null; // percentage
  favourite: FavouriteTeams | null;
}

/**
 * The team(s) someone has backed to win most often. Draws don't count, and
 * nor does a team backed only once: that's a pick, not a favourite.
 */
export function favouriteTeams(
  bets: Pick<Bet, "betType" | "selection" | "homeTeam" | "awayTeam">[]
): FavouriteTeams | null {
  const backed = new Map<string, { name: string; times: number }>();
  for (const bet of bets) {
    if (bet.betType !== "MATCH_RESULT") continue;
    const side = classifySide(bet.selection, bet.homeTeam, bet.awayTeam);
    if (side !== "home" && side !== "away") continue;
    const name = side === "home" ? bet.homeTeam : bet.awayTeam;
    // Slips spell clubs differently ("Man Utd", "Man United"), so count by canonical name
    const [key] = teamCandidateStrings(name);
    const entry = backed.get(key) ?? { name, times: 0 };
    entry.times++;
    backed.set(key, entry);
  }

  const timesBacked = Math.max(0, ...Array.from(backed.values(), (team) => team.times));
  if (timesBacked < 2) return null;
  return {
    names: Array.from(backed.values())
      .filter((team) => team.times === timesBacked)
      .map((team) => team.name),
    timesBacked,
  };
}

/**
 * Season-long leaderboard: one row per user, sorted by running profit
 * (highest first). Home/away/draw counts only classify MATCH_RESULT bets —
 * other bet types (BTTS, over/under, etc.) don't map onto a side pick, so
 * they're counted in profit/odds/wins but not in H/A/D.
 */
export function aggregateStandings(
  bets: BetWithUser[],
  userNames: string[],
  lockedGameweeks: Set<number> = new Set()
): StandingsRow[] {
  const rows = userNames.map((name): StandingsRow => {
    const userBets = bets.filter((b) => b.user.name === name);
    const betGameweeks = new Set(userBets.map((b) => b.gameweek));

    let runningProfit = 0;
    let totalStaked = 0;
    let winCount = 0;
    let oddsSum = 0;
    let oddsCount = 0;
    let home = 0;
    let away = 0;
    let draw = 0;

    for (const bet of userBets) {
      totalStaked += Number(bet.stake);

      const profit = computeProfit(bet);
      if (profit != null) runningProfit += profit;

      if (bet.status === "WON") winCount++;

      const odds = Number(bet.odds);
      if (Number.isFinite(odds)) {
        oddsSum += odds;
        oddsCount++;
      }

      if (bet.betType === "MATCH_RESULT") {
        const side = classifySide(bet.selection, bet.homeTeam, bet.awayTeam);
        if (side === "home") home++;
        else if (side === "away") away++;
        else if (side === "draw") draw++;
      }
    }

    for (const gameweek of lockedGameweeks) {
      if (!betGameweeks.has(gameweek)) {
        totalStaked += MISSED_BET_PENALTY;
        runningProfit -= MISSED_BET_PENALTY;
      }
    }

    return {
      userName: name,
      runningProfit,
      totalStaked,
      winCount,
      avgOdds: oddsCount > 0 ? oddsSum / oddsCount : null,
      home,
      away,
      draw,
      roi: totalStaked > 0 ? (runningProfit / totalStaked) * 100 : null,
      favourite: favouriteTeams(userBets),
    };
  });

  return rows.sort((a, b) => b.runningProfit - a.runningProfit);
}
