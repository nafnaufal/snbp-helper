'use client';

import { useEffect, useRef, useState } from 'react';
import type { Metric, Program, YearRow } from '@/lib/types';
import { METRICS, SERIES, YEARS, histMap, metricValue, ratioOf, uniShortOf } from '@/lib/program';
import { formatInt, formatRatio, isMissing } from '@/lib/format';

interface Point {
  year: number;
  row: YearRow | null;
  value: number | null;
}

function niceScale(maxVal: number, isRatio: boolean) {
  if (!Number.isFinite(maxVal) || maxVal <= 0) {
    return isRatio ? { max: 10, ticks: [0, 5, 10] } : { max: 100, ticks: [0, 50, 100] };
  }
  const raw = maxVal / 4;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const r = raw / mag;
  const step = (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * mag;
  const max = Math.ceil((maxVal * 1.08) / step) * step;
  const ticks: number[] = [];
  for (let v = 0; v <= max + step * 0.001; v += step) ticks.push(Math.round(v * 1000) / 1000);
  return { max, ticks };
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

function Marker({ shape, x, y, color }: { shape: string; x: number; y: number; color: string }) {
  if (shape === 'square') return <rect x={x - 4.5} y={y - 4.5} width={9} height={9} fill={color} stroke="#fff" strokeWidth={1.8} />;
  if (shape === 'diamond')
    return (
      <polygon
        points={`${x},${y - 6} ${x + 6},${y} ${x},${y + 6} ${x - 6},${y}`}
        fill={color}
        stroke="#fff"
        strokeWidth={1.6}
      />
    );
  return <circle cx={x} cy={y} r={4.8} fill={color} stroke="#fff" strokeWidth={1.8} />;
}

export function TrendChart({ selected, metric }: { selected: Program[]; metric: Metric }) {
  const [wrapRef, measured] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<{ s: number; y: number } | null>(null);

  const isRatio = metric === 'ratio';
  const fmt = (v: number) => (isRatio ? formatRatio(v) : formatInt(v));

  const series = selected.map((p, idx) => {
    const m = histMap(p);
    const points: Point[] = YEARS.map((year) => {
      const row = m.get(year) ?? null;
      return { year, row, value: metricValue(row, metric) };
    });
    return { program: p, style: SERIES[idx], points };
  });

  let maxVal = 0;
  let hasAny = false;
  for (const s of series)
    for (const pt of s.points)
      if (pt.value != null && Number.isFinite(pt.value)) {
        hasAny = true;
        maxVal = Math.max(maxVal, pt.value);
      }

  const width = Math.max(320, Math.min(1100, measured || 720));
  const narrow = width < 520;
  const height = narrow ? 300 : 380;
  const pad = { top: 36, right: narrow ? 22 : 32, bottom: 40, left: narrow ? 44 : 56 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const scale = niceScale(maxVal, isRatio);
  const inset = narrow ? 14 : 28; // titik 2021/2026 tidak menempel di sumbu
  const xAt = (i: number) => pad.left + inset + (i / (YEARS.length - 1)) * (plotW - inset * 2);
  const yAt = (v: number) => pad.top + plotH - (v / scale.max) * plotH;
  const eraEnd = (xAt(1) + xAt(2)) / 2;

  // Label nilai per kolom tahun, digeser agar tidak bertumpuk.
  const labels: { x: number; y: number; text: string; color: string; key: string }[] = [];
  YEARS.forEach((_, yi) => {
    const col = series
      .map((s, si) => {
        const v = s.points[yi].value;
        if (v == null) return null;
        const y = yAt(v);
        return { si, x: xAt(yi), y, ly: Math.max(pad.top + 10, y - 11), text: fmt(v), color: s.style.color };
      })
      .filter((c): c is NonNullable<typeof c> => c !== null)
      .sort((a, b) => a.y - b.y);
    const gap = 14;
    if (col.length === 2 && col[1].ly - col[0].ly < gap) {
      col[0].ly = Math.max(pad.top + 10, col[0].y - 11);
      col[1].ly = Math.min(pad.top + plotH - 4, col[1].y + 19);
    } else {
      for (let i = 1; i < col.length; i++)
        if (col[i].ly - col[i - 1].ly < gap) col[i].ly = Math.min(pad.top + plotH - 4, col[i - 1].ly + gap);
    }
    col.forEach((c) => labels.push({ x: c.x, y: c.ly, text: c.text, color: c.color, key: `${c.si}-${yi}` }));
  });

  const tip = hover ? series[hover.s] : null;
  const tipPt = tip ? tip.points[hover!.y] : null;
  const tipX = hover ? xAt(hover.y) : 0;
  const tipY = tipPt?.value != null ? yAt(tipPt.value) : 0;

  return (
    <div ref={wrapRef} className="relative w-full">
      {!hasAny ? (
        <div className="grid h-[300px] place-items-center text-[15px] text-muted">
          Tidak ada data {METRICS[metric].label.toLowerCase()} 2021–2026 untuk prodi terpilih.
        </div>
      ) : (
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width="100%"
          className="block h-auto overflow-visible select-none"
          role="img"
          aria-label={`Grafik tren ${METRICS[metric].label} tahun 2021 hingga 2026`}
          onMouseLeave={() => setHover(null)}
        >
          {/* Era SNMPTN */}
          <rect x={pad.left} y={pad.top} width={eraEnd - pad.left} height={plotH} fill="#f3f2ee" />
          <line x1={eraEnd} x2={eraEnd} y1={pad.top - 16} y2={pad.top + plotH} stroke="#d3d0c8" strokeWidth={1} />
          <text x={pad.left + 8} y={pad.top - 14} fontSize={12} fill="#66655f">
            SNMPTN
          </text>
          <text x={eraEnd + 8} y={pad.top - 14} fontSize={12} fill="#66655f">
            SNBP
          </text>

          {scale.ticks.map((t) => {
            const y = yAt(t);
            return (
              <g key={t}>
                <line x1={pad.left} x2={width - pad.right} y1={y} y2={y} stroke={t === 0 ? '#a3a29b' : '#ecebe6'} strokeWidth={1} />
                <text x={pad.left - 10} y={y + 3.5} textAnchor="end" fontSize={12} fill="#66655f">
                  {isRatio && !Number.isInteger(t) ? formatRatio(t) : formatInt(t)}
                </text>
              </g>
            );
          })}

          {YEARS.map((yr, i) => (
            <text
              key={yr}
              x={xAt(i)}
              y={pad.top + plotH + 24}
              textAnchor="middle"
              fontSize={narrow ? 12 : 13}
              fill="#3d3d3a"
            >
              {yr}
            </text>
          ))}

          {hover && <line x1={tipX} x2={tipX} y1={pad.top} y2={pad.top + plotH} stroke="#a3a29b" strokeDasharray="3 3" />}

          {series.map((s) => {
            const segs: string[] = [];
            let cur: string[] = [];
            s.points.forEach((pt, i) => {
              if (pt.value == null) {
                if (cur.length >= 2) segs.push(cur.join(' '));
                cur = [];
                return;
              }
              cur.push(`${cur.length ? 'L' : 'M'} ${xAt(i).toFixed(1)} ${yAt(pt.value).toFixed(1)}`);
            });
            if (cur.length >= 2) segs.push(cur.join(' '));
            return segs.length ? (
              <path
                key={s.program.id}
                d={segs.join(' ')}
                fill="none"
                stroke={s.style.color}
                strokeWidth={2.5}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ) : null;
          })}

          {series.map((s, si) =>
            s.points.map((pt, yi) =>
              pt.value == null ? null : (
                <Marker key={`${si}-${yi}`} shape={s.style.shape} x={xAt(yi)} y={yAt(pt.value)} color={s.style.color} />
              ),
            ),
          )}

          {labels.map((l) => (
            <text
              key={l.key}
              x={l.x}
              y={l.y}
              textAnchor="middle"
              fontSize={narrow ? 11 : 12}
              fontWeight={600}
              fill={l.color}
              stroke="#ffffff"
              strokeWidth={4}
              paintOrder="stroke"
            >
              {l.text}
            </text>
          ))}

          {series.map((s, si) =>
            s.points.map((pt, yi) =>
              pt.value == null ? null : (
                <circle
                  key={`hit-${si}-${yi}`}
                  cx={xAt(yi)}
                  cy={yAt(pt.value)}
                  r={14}
                  fill="transparent"
                  tabIndex={0}
                  className="cursor-pointer outline-none"
                  aria-label={`${s.program.name} ${pt.year}: ${fmt(pt.value)} ${METRICS[metric].unit}`}
                  onMouseEnter={() => setHover({ s: si, y: yi })}
                  onFocus={() => setHover({ s: si, y: yi })}
                  onBlur={() => setHover(null)}
                  onClick={() => setHover({ s: si, y: yi })}
                />
              ),
            ),
          )}
        </svg>
      )}

      {tip && tipPt && (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-10 w-56 rounded-lg border border-line bg-surface p-3 text-[13px] shadow-[0_8px_24px_rgba(0,0,0,0.10)]"
          style={{
            left: `clamp(0px, calc(${(tipX / width) * 100}% - 7rem), calc(100% - 14rem))`,
            top: `calc(${(tipY / height) * 100}% ${tipY < height * 0.45 ? '+ 18px' : '- 18px - 8rem'})`,
          }}
        >
          <p className="flex items-start gap-1.5 font-semibold leading-snug">
            <Marker2 color={tip.style.color} />
            <span>
              {tip.program.name} <span className="font-normal text-muted">({uniShortOf(tip.program)})</span>
            </span>
          </p>
          <p className="mt-0.5 text-xs text-muted">
            {tipPt.year} · {tipPt.row?.pathway ?? (tipPt.year <= 2022 ? 'SNMPTN' : 'SNBP')}
          </p>
          <dl className="mt-2 grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5">
            <TipRow label="Kursi" v={tipPt.row?.capacity} />
            <TipRow label="Peminat" v={tipPt.row?.applicants} />
            <TipRow label="Diterima" v={tipPt.row?.accepted} />
            <TipRow label="Peminat per kursi" v={ratioOf(tipPt.row)} ratio />
          </dl>
        </div>
      )}
    </div>
  );
}

function Marker2({ color }: { color: string }) {
  return <span className="mt-1 inline-block size-2 shrink-0" style={{ background: color }} aria-hidden="true" />;
}

function TipRow({ label, v, ratio }: { label: string; v: number | null | undefined; ratio?: boolean }) {
  return (
    <>
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium">{isMissing(v) ? <span className="na">Tidak ada data</span> : ratio ? formatRatio(v) : formatInt(v)}</dd>
    </>
  );
}
