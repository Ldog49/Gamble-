import Link from "next/link";

/** Shown in place of the uploader when this gameweek can't take another bet. */
export default function UploadClosed({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5 pt-2">
      <h1 className="text-xl font-bold tracking-tight">Upload a bet slip</h1>
      <div className="flex flex-col gap-1 text-sm text-muted-foreground">
        <p className="text-base font-semibold text-foreground">{title}</p>
        {children}
      </div>
      <Link
        href="/bets/week"
        className="rounded-lg bg-brand px-4 py-3 text-center text-sm font-medium text-brand-foreground transition hover:bg-brand-strong"
      >
        View this week&apos;s bets
      </Link>
    </div>
  );
}
