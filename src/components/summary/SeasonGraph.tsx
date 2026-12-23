"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { SummaryResponse } from "@/types";
import { formatMoney, profitClass } from "@/lib/format";
import PlainSelect from "./PlainSelect";

const HEIGHT = 230;
const PAD = { top: 10, right: 10, bottom: 26, left: 44 };
const PLAYER_COLORS = ["var(--player-1)", "var(--player-2)", "var(--player-3)", "var(--player-4)"];

/** The slot is fixed when a player is added, so removing someone never recolours the rest. */
interface Pick {
  name: string;
  slot: number;
}

function ordinal(n: number): string {
  const suffix = ["st", "nd", "rd"][(((n + 90) % 100) - 10) % 10 - 1] ?? "th";
  return `${n}${suffix}`;
}

/**
 * Season profit over time. One player is shown against everyone else faded
 * behind; adding more compares just those players, each in their own colour.
 * The readings sit above the plot and update as you drag, so nothing ever
 * covers the lines on a phone.
 */
export default function SeasonGraph({
  summary,
  playerNames,
  currentUserName,
}: {
  summary: SummaryResponse;
  /** In standings order, for the picker. */
  playerNames: string[];
  currentUserName: string | null;
}) {
  const weeks = summary.cumulativeByGameweek;
  const last = weeks.length - 1;
  const [picks, setPicks] = useState<Pick[]>([
    {
      name:
        currentUserName && playerNames.includes(currentUserName) ? currentUserName : playerNames[0],
      slot: 0,
    },
  ]);
  const comparing = picks.length > 1;
  const player = picks[0].name;
  const available = playerNames.filter((name) => !picks.some((pick) => pick.name === name));
  const [picked, setPicked] = useState(last);
  const week = Math.min(picked, last);

  const plotRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const clipId = useId();

  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const valueAt = (name: string, i: number) => weeks[i][name] ?? 0;
  // Comparing zooms the scale to the chosen players; on its own, a line needs the whole group
  const scaled = comparing ? picks.map((pick) => pick.name) : playerNames;
  const all = weeks.flatMap((_, i) => scaled.map((name) => valueAt(name, i)));
  const low = Math.floor(Math.min(0, ...all) / 50) * 50;
  const high = Math.max(50, Math.ceil(Math.max(0, ...all) / 50) * 50);

  const plotWidth = Math.max(0, width - PAD.left - PAD.right);
  const x = (i: number) => PAD.left + (last === 0 ? plotWidth / 2 : (plotWidth * i) / last);
  const y = (value: number) =>
    PAD.top + ((HEIGHT - PAD.top - PAD.bottom) * (high - value)) / (high - low);
  const pathFor = (name: string) =>
    weeks
      .map((_, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(valueAt(name, i)).toFixed(1)}`)
      .join("");

  const reading = weeks[week][player];
  const value = reading ?? 0;
  const rankOf = (name: string) =>
    ordinal(1 + playerNames.filter((n) => valueAt(n, week) > valueAt(name, week)).length);
  const xLabels = Array.from(new Set([0, Math.round(last / 2), last]));

  const swap = (from: string, to: string) =>
    setPicks(picks.map((pick) => (pick.name === from ? { ...pick, name: to } : pick)));
  const remove = (name: string) => setPicks(picks.filter((pick) => pick.name !== name));
  function add(name: string) {
    const slot = PLAYER_COLORS.findIndex((_, i) => !picks.some((pick) => pick.slot === i));
    if (slot !== -1) setPicks([...picks, { name, slot }]);
  }

  const playerSelect = (name: string, className: string) => (
    <PlainSelect
      aria-label={comparing ? `Change ${name}` : "Player to highlight"}
      className={className}
      value={name}
      onChange={(e) => swap(name, e.target.value)}
    >
      {playerNames
        .filter((n) => n === name || available.includes(n))
        .map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
    </PlainSelect>
  );
  const addSelect = picks.length < PLAYER_COLORS.length && available.length > 0 && (
    <PlainSelect
      aria-label="Add a player to compare"
      value=""
      onChange={(e) => add(e.target.value)}
    >
      <option value="" disabled>
        {comparing ? "Add another" : "Compare with"}
      </option>
      {available.map((name) => (
        <option key={name} value={name}>
          {name}
        </option>
      ))}
    </PlainSelect>
  );

  function pickFrom(event: React.PointerEvent<SVGSVGElement>) {
    const left = event.currentTarget.getBoundingClientRect().left;
    const i = plotWidth ? Math.round(((event.clientX - left - PAD.left) / plotWidth) * last) : last;
    setPicked(Math.max(0, Math.min(last, i)));
  }

  return (
    <section className="min-w-0">
      <h2 className="text-lg font-semibold tracking-tight">Season graph</h2>
      {comparing ? (
        <>
          <ul className="mt-1">
            {picks.map(({ name, slot }) => (
              <li
                key={slot}
                className="grid grid-cols-[1rem_minmax(0,1fr)_2.25rem_5rem_2.75rem] items-center gap-x-2"
              >
                <span
                  aria-hidden
                  className="h-1 rounded-full"
                  style={{ background: PLAYER_COLORS[slot] }}
                />
                {playerSelect(name, "min-w-0")}
                <span className="text-right text-sm text-muted-foreground">{rankOf(name)}</span>
                <span
                  className={`text-right font-semibold tabular-nums ${profitClass(weeks[week][name])}`}
                >
                  {formatMoney(valueAt(name, week))}
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${name}`}
                  onClick={() => remove(name)}
                  className="grid size-11 cursor-pointer place-items-center rounded-lg text-muted-foreground transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-brand-text"
                >
                  <svg aria-hidden viewBox="0 0 12 12" className="size-3">
                    <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.6" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-1 flex min-h-11 items-center justify-between gap-3">
            {addSelect || <span className="text-sm text-muted-foreground">Four players is the most</span>}
            <span className="text-sm text-muted-foreground">After GW {weeks[week].gameweek}</span>
          </div>
        </>
      ) : (
        <>
          <div className="mt-1 grid grid-cols-2 gap-5">
            {playerSelect(player, "min-w-0")}
            {addSelect}
          </div>
          <p className="mt-2 flex items-baseline justify-between gap-3" aria-live="polite">
            <span
              className={`text-[1.625rem] leading-tight font-bold tracking-tight ${profitClass(reading)}`}
            >
              {reading == null ? "No result yet" : formatMoney(reading)}
            </span>
            <span className="text-sm text-muted-foreground">
              {rankOf(player)} of {playerNames.length} after GW {weeks[week].gameweek}
            </span>
          </p>
        </>
      )}
      <div ref={plotRef} className="mt-3" style={{ height: HEIGHT }}>
        {width > 0 && (
          <svg
            width={width}
            height={HEIGHT}
            role="slider"
            tabIndex={0}
            aria-label={`Season profit by gameweek: ${picks.map((pick) => pick.name).join(", ")}`}
            aria-valuemin={weeks[0].gameweek}
            aria-valuemax={weeks[last].gameweek}
            aria-valuenow={weeks[week].gameweek}
            aria-valuetext={`Gameweek ${weeks[week].gameweek}: ${picks
              .map((pick) => `${pick.name} ${formatMoney(valueAt(pick.name, week))}`)
              .join(", ")}`}
            className="block cursor-ew-resize touch-pan-y rounded-sm select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-text"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              pickFrom(e);
            }}
            onPointerMove={(e) => {
              if (e.pointerType === "mouse" || e.buttons) pickFrom(e);
            }}
            onKeyDown={(e) => {
              const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
              if (!step) return;
              e.preventDefault();
              setPicked(Math.max(0, Math.min(last, week + step)));
            }}
          >
            <defs>
              <clipPath id={`${clipId}-up`}>
                <rect x={0} y={0} width={width} height={y(0)} />
              </clipPath>
              <clipPath id={`${clipId}-down`}>
                <rect x={0} y={y(0)} width={width} height={HEIGHT - y(0)} />
              </clipPath>
            </defs>

            {Array.from(new Set([high, 0, low])).map((tick) => (
              <g key={tick}>
                <line
                  x1={PAD.left}
                  x2={width - PAD.right}
                  y1={y(tick)}
                  y2={y(tick)}
                  className={tick === 0 ? "stroke-faint" : "stroke-border"}
                />
                <text
                  x={PAD.left - 8}
                  y={y(tick) + 4}
                  textAnchor="end"
                  className="fill-muted-foreground text-xs"
                >
                  {tick < 0 ? "-" : ""}£{Math.abs(tick)}
                </text>
              </g>
            ))}
            {xLabels.map((i) => (
              <text
                key={i}
                x={x(i)}
                y={HEIGHT - 5}
                textAnchor={last === 0 ? "middle" : i === 0 ? "start" : i === last ? "end" : "middle"}
                className="fill-muted-foreground text-xs"
              >
                GW {weeks[i].gameweek}
              </text>
            ))}

            <g fill="none" strokeLinejoin="round" strokeLinecap="round">
              {comparing ? (
                picks.map(({ name, slot }) => (
                  <path
                    key={slot}
                    d={pathFor(name)}
                    style={{ stroke: PLAYER_COLORS[slot] }}
                    strokeWidth={2.5}
                  />
                ))
              ) : (
                <>
                  {available.map((name) => (
                    <path key={name} d={pathFor(name)} className="stroke-faint" strokeWidth={1} />
                  ))}
                  {/* Same line twice, clipped at £0: green while up, red while down */}
                  <path
                    d={pathFor(player)}
                    clipPath={`url(#${clipId}-up)`}
                    className="stroke-success"
                    strokeWidth={3}
                  />
                  <path
                    d={pathFor(player)}
                    clipPath={`url(#${clipId}-down)`}
                    className="stroke-danger"
                    strokeWidth={3}
                  />
                </>
              )}
            </g>

            <line
              x1={x(week)}
              x2={x(week)}
              y1={PAD.top}
              y2={HEIGHT - PAD.bottom}
              className="stroke-muted-foreground/50"
            />
            {picks.map(({ name, slot }) => (
              <circle
                key={slot}
                cx={x(week)}
                cy={y(valueAt(name, week))}
                r={6}
                strokeWidth={2.5}
                className="stroke-background"
                style={{
                  fill: comparing
                    ? PLAYER_COLORS[slot]
                    : value < 0
                      ? "var(--danger)"
                      : "var(--success)",
                }}
              />
            ))}
          </svg>
        )}
      </div>
    </section>
  );
}
