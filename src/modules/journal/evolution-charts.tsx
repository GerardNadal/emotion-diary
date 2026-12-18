"use client";
import { useState } from "react";
import { moods, emotions } from "./emotions";
import { descriptiveTrend } from "./evolution";
import { statisticsDayCount } from "./dates";
import type { Statistics } from "./evolution-types";

export function dayLabel(day: string) {
  return new Intl.DateTimeFormat("es", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${day}T12:00:00Z`));
}
// Stored scale is 1–5 with 3 = the retired neutral; the four current moods are drawn evenly spaced.
const scale = [
  { value: 5, mood: moods[3] },
  { value: 4, mood: moods[2] },
  { value: 2, mood: moods[1] },
  { value: 1, mood: moods[0] },
];
function moodName(v: number) {
  if (v >= 4.5) return moods[3].label;
  if (v >= 3.5) return moods[2].label;
  if (v > 2.5) return "Entre mal y bien";
  if (v >= 1.5) return moods[1].label;
  return moods[0].label;
}

function MoodTimeline({ stats }: { stats: Statistics }) {
  const [hover, setHover] = useState<number | null>(null);
  // Fixed pixel height, x in percent: the chart stretches to any width without shrinking its text.
  const [top, bottom, height] = [14, 176, 190];
  const n = stats.days.length;
  const x = (i: number) => (n === 1 ? 50 : (i / (n - 1)) * 100);
  // 1,2,4,5 -> rows 0..3; anything in between (old neutral, daily averages) is interpolated.
  const row = (v: number) => (v <= 2 ? v - 1 : v <= 4 ? 1 + (v - 2) / 2 : v - 2);
  const y = (v: number) => bottom - (row(v) / 3) * (bottom - top);
  const points = stats.days.flatMap((d, i) =>
    d.mood_average === null ? [] : [{ i, v: d.mood_average }],
  );
  const tickEvery = Math.max(1, Math.ceil(n / 6));
  const ticks = stats.days.map((_, i) => i).filter((i) => i % tickEvery === 0);
  // Add the last day unless it would crowd the previous tick.
  if (n - 1 - ticks[ticks.length - 1] >= tickEvery / 2) ticks.push(n - 1);
  const hovered = hover === null ? null : stats.days[hover];
  return (
    <section className="surface evolution-chart">
      <h2>Ánimo diario</h2>
      <p className="metric-note">Cómo te has sentido cada día del período.</p>
      <div
        className="mood-chart"
        role="img"
        aria-label={`Ánimo diario del ${stats.from} al ${stats.to}: ${points.length} días con registro.`}
      >
        <div className="mood-chart-axis" style={{ height }} aria-hidden="true">
          {scale.map(({ value, mood }) => (
            <span key={value} style={{ top: y(value) }}>
              {mood.emoji} {mood.label}
            </span>
          ))}
        </div>
        <div className="mood-chart-plot" onMouseLeave={() => setHover(null)}>
          <svg width="100%" height={height} aria-hidden="true">
            {scale.map(({ value }) => (
              <line key={value} x1="0" x2="100%" y1={y(value)} y2={y(value)} className="chart-gridline" />
            ))}
            {points.slice(1).map((p, k) => {
              const prev = points[k];
              // Consecutive days get a solid line; a dashed one bridges days without a record.
              return (
                <line
                  key={p.i}
                  x1={`${x(prev.i)}%`}
                  y1={y(prev.v)}
                  x2={`${x(p.i)}%`}
                  y2={y(p.v)}
                  className={p.i === prev.i + 1 ? "chart-line" : "chart-gap"}
                />
              );
            })}
            {hover !== null ? (
              <line x1={`${x(hover)}%`} x2={`${x(hover)}%`} y1={0} y2={bottom} className="chart-crosshair" />
            ) : null}
            {points.map((p) => (
              <circle key={p.i} cx={`${x(p.i)}%`} cy={y(p.v)} r={hover === p.i ? 6 : 4.5} className="chart-dot" />
            ))}
            {stats.days.map((d, i) => (
              <rect
                key={d.day}
                x={`${x(i) - 50 / Math.max(1, n - 1)}%`}
                y={0}
                width={`${100 / Math.max(1, n - 1)}%`}
                height={height}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
              />
            ))}
          </svg>
          <div className="mood-chart-ticks" aria-hidden="true">
            {ticks.map((i) => (
              <span key={i} style={{ left: `${x(i)}%` }}>
                {dayLabel(stats.days[i].day)}
              </span>
            ))}
          </div>
          {hovered && hover !== null ? (
            <div
              className="mood-chart-tip"
              style={{ left: `${Math.min(Math.max(x(hover), 15), 85)}%` }}
            >
              {dayLabel(hovered.day)} ·{" "}
              {hovered.mood_average === null ? "Sin registro" : moodName(hovered.mood_average)}
            </div>
          ) : null}
        </div>
      </div>
      <p className="metric-note">
        Línea discontinua: días sin registro entre medias.
      </p>
    </section>
  );
}

// children render right below the metric cards (the calendar).
export function EvolutionCharts({
  stats,
  children,
}: {
  stats: Statistics;
  children?: React.ReactNode;
}) {
  const most = stats.distributions
    .filter((d) => d.present && d.kind === "emotion")
    .sort((a, b) => b.count - a.count);
  const leaders = most
    .filter((d) => d.count === most[0]?.count)
    .map((d) => emotions.find((e) => e.value === d.value)?.label)
    .join(", ");
  return (
    <>
      <div className="evolution-metrics">
        <section className="surface">
          <strong>{stats.current.entries}</strong>
          <h2>Entradas emocionales</h2>
          <p className="metric-note">
            {stats.previous.entries} en el período anterior
          </p>
        </section>
        <section className="surface">
          <strong>{stats.current.recorded_days}</strong>
          <h2>Días con registros</h2>
          <p className="metric-note">
            De {statisticsDayCount(stats.days)} días
          </p>
        </section>
        <section className="surface">
          <h2>Más frecuente</h2>
          <p className="frequent-emotion">{leaders || "Aún sin registros"}</p>
          <p className="metric-note">
            {most[0]
              ? `${most[0].count} entradas por emoción${most.filter((d) => d.count === most[0].count).length > 1 ? " · frecuencia compartida" : ""}`
              : ""}
          </p>
        </section>
      </div>
      {children}
      <section className="surface trend-note">
        <h2>Tendencia</h2>
        <p>{descriptiveTrend(stats)}</p>
      </section>
      {!stats.current.entries ? (
        <section className="surface">
          <h2>Sin entradas en este período</h2>
          <p className="metric-note">
            Selecciona otro período o registra una entrada.
          </p>
        </section>
      ) : (
        <MoodTimeline stats={stats} />
      )}
    </>
  );
}
