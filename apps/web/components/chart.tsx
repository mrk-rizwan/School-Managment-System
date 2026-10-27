'use client';

import { useLayoutEffect, useRef, useState } from 'react';

/**
 * The one chart (asms-polaris-ui components.md, home.png): an area line in the primary data colour
 * with a 10% fill, an optional dotted comparison line, a light grid and a legend chip per series.
 * Inline SVG drawn from the tokens: no chart library, nothing loaded from elsewhere (CSP).
 * Screen readers get the figures as a table, not the picture.
 */
export type ChartSeries = { label: string; values: readonly number[] };

const HEIGHT = 156;
const LEFT = 44;
const RIGHT = 6;
const TOP = 10;
const BOTTOM = 26;

export function AreaChart({
  title,
  primary,
  compare,
  xLabels,
  formatValue,
  formatTick = formatValue,
}: {
  /** What the chart shows, read out in place of the picture. */
  title: string;
  primary: ChartSeries;
  compare?: ChartSeries;
  /** One label per point; every label shown under the axis is one of these. */
  xLabels: readonly string[];
  formatValue: (value: number) => string;
  formatTick?: (value: number) => string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const count = xLabels.length;
  const max = niceMax(Math.max(1, ...primary.values, ...(compare?.values ?? [])));
  const x = (i: number) => LEFT + ((width - LEFT - RIGHT) * i) / Math.max(1, count - 1);
  const y = (v: number) => TOP + (HEIGHT - TOP - BOTTOM) * (1 - v / max);
  const ticks = [0, max / 2, max];
  const shownX = xTicks(count);
  const last = primary.values.length - 1;

  return (
    <figure className="m-0">
      <div ref={box} className="h-39" aria-hidden="true">
        {width > 0 && count > 1 && (
          <svg width={width} height={HEIGHT} className="block fill-text-secondary text-xs">
            {ticks.map((tick) => (
              <g key={tick}>
                <line x1={LEFT} x2={width - RIGHT} y1={y(tick)} y2={y(tick)} className="stroke-viz-grid" />
                <text x={LEFT - 10} y={y(tick) + 4} textAnchor="end">
                  {formatTick(tick)}
                </text>
              </g>
            ))}
            {shownX.map((i, n) => (
              <text
                key={i}
                x={x(i)}
                y={HEIGHT - 6}
                textAnchor={n === 0 ? 'start' : n === shownX.length - 1 ? 'end' : 'middle'}
              >
                {xLabels[i]}
              </text>
            ))}
            {compare && compare.values.length > 1 && (
              <path
                d={smoothPath(compare.values, x, y)}
                className="fill-none stroke-viz-compare"
                strokeWidth={2}
                strokeDasharray="2 4"
                strokeLinecap="round"
              />
            )}
            {last > 0 && (
              <>
                <path
                  d={`${smoothPath(primary.values, x, y)} L${x(last)},${y(0)} L${x(0)},${y(0)}Z`}
                  className="fill-viz-primary-fill"
                />
                <path
                  d={smoothPath(primary.values, x, y)}
                  className="fill-none stroke-viz-primary"
                  strokeWidth={2.25}
                  strokeLinecap="round"
                />
                <circle cx={x(last)} cy={y(primary.values[last])} r={3.5} className="fill-surface stroke-viz-primary" strokeWidth={2} />
              </>
            )}
          </svg>
        )}
      </div>
      <figcaption className="mt-1 flex justify-end gap-2">
        <LegendChip label={primary.label} />
        {compare && <LegendChip label={compare.label} dotted />}
      </figcaption>
      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">{primary.label}</th>
            {compare && <th scope="col">{compare.label}</th>}
          </tr>
        </thead>
        <tbody>
          {xLabels.map((label, i) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{i < primary.values.length ? formatValue(primary.values[i]) : '—'}</td>
              {compare && <td>{i < compare.values.length ? formatValue(compare.values[i]) : '—'}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

function LegendChip({ label, dotted = false }: { label: string; dotted?: boolean }) {
  return (
    <span className="inline-flex h-6 items-center gap-1.5 rounded-lg bg-surface-secondary px-2 text-xs text-text-secondary">
      <i
        className={
          dotted
            ? 'inline-block w-3.5 border-t-2 border-dotted border-viz-compare'
            : 'inline-block w-3.5 border-t-2 border-viz-primary'
        }
      />
      {label}
    </span>
  );
}

/** The axis top: the next 1, 1.5, 2, 3, 5 or 10 × a power of ten at or above the largest value. */
function niceMax(value: number): number {
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 1.5, 2, 3, 5, 10].find((s) => s * power >= value) ?? 10;
  return step * power;
}

/** Up to five evenly spaced label positions, always the first and the last. */
function xTicks(count: number): number[] {
  if (count <= 1) return [0];
  const steps = Math.min(4, count - 1);
  return [...new Set(Array.from({ length: steps + 1 }, (_, n) => Math.round(((count - 1) * n) / steps)))];
}

/** A Catmull-Rom curve through the points, kept from dipping below the baseline. */
function smoothPath(values: readonly number[], x: (i: number) => number, y: (v: number) => number): string {
  const points = values.map((v, i) => [x(i), y(v)] as const);
  const floor = y(0);
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const t = 0.18;
    const c1y = Math.min(p1[1] + (p2[1] - p0[1]) * t, floor);
    const c2y = Math.min(p2[1] - (p3[1] - p1[1]) * t, floor);
    d += ` C${(p1[0] + (p2[0] - p0[0]) * t).toFixed(1)},${c1y.toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) * t).toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}
