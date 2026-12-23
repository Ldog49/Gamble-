import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { getCurrentGameweek, getGameweekLockTime } from "@/lib/footballData/gameweek";
import { formatKickoff } from "@/lib/format";
import UploadClosed from "@/components/bets/UploadClosed";
import UploadFlow from "@/components/bets/UploadFlow";

export default async function UploadPage() {
  const user = await getCurrentUser();
  const gameweek = await getCurrentGameweek();

  const [existingBet, lockTime] = await Promise.all([
    user && gameweek != null
      ? prisma.bet.findFirst({ where: { userId: user.id, gameweek } })
      : null,
    gameweek != null ? getGameweekLockTime(gameweek) : null,
  ]);
  const locked = lockTime != null && new Date() >= lockTime;

  if (locked) {
    return (
      <UploadClosed title={`Too late. The first game of Gameweek ${gameweek} has already kicked off.`}>
        <p>Betting closed at {formatKickoff(lockTime)}.</p>
      </UploadClosed>
    );
  }

  if (existingBet) {
    return (
      <UploadClosed title={`You've already got a bet in for Gameweek ${gameweek}.`}>
        <p>
          {existingBet.selection}, {existingBet.homeTeam} v {existingBet.awayTeam}
        </p>
        <p>One bet per person per gameweek. Ask an admin if this needs correcting.</p>
      </UploadClosed>
    );
  }

  return <UploadFlow userName={user?.name ?? ""} />;
}
