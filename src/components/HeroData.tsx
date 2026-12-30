'use client';

import { useMeta } from '@/lib/useMeta';
import { formatInt, formatIsoDate } from '@/lib/format';
import { cx } from './ui';

export function HeroFacts() {
  const { meta } = useMeta();
  const seats = meta?.yearTotals.at(-1);
  const facts: [string, string][] = [
    [seats ? formatInt(seats.capacity) : '–', seats ? `kursi SNBP ${seats.year}` : 'kursi SNBP'],
    [meta ? formatInt(meta.counts.programs) : '–', 'prodi'],
    [meta ? formatInt(meta.counts.universities) : '–', 'PTN'],
    [meta ? formatIsoDate(meta.dataDate) : '–', 'data diperbarui'],
  ];
  return (
    <dl className="grid grid-cols-2 lg:grid-cols-4">
      {facts.map(([value, label], i) => (
        <div
          key={label}
          className={cx(
            'flex flex-col-reverse py-4 sm:py-5',
            i % 2 === 1 && 'border-l border-ink pl-4 sm:pl-6',
            i >= 2 && 'border-t border-ink lg:border-t-0',
            i === 2 && 'lg:border-l lg:pl-6',
          )}
        >
          <dt className="label mt-1">{label}</dt>
          <dd className="text-xl font-semibold tracking-[-0.02em] tabular-nums sm:text-2xl" aria-busy={!meta}>
            {value}
          </dd>
        </div>
      ))}
      <p className="label col-span-2 border-t border-ink py-3 sm:hidden">Bukan situs resmi SNPMB</p>
    </dl>
  );
}

export function SeatsChart() {
  const { meta } = useMeta();
  const data = meta?.yearTotals ?? [];
  const max = Math.max(1, ...data.map((d) => d.capacity));
  const last = data[data.length - 1]?.year;
  return (
    <figure>
      <figcaption className="label">Jumlah kursi SNBP per tahun, semua PTN di data ini</figcaption>
      <div className="mt-5 grid h-52 grid-cols-6 items-end gap-2 sm:h-64 sm:gap-3" aria-busy={!meta}>
        {!meta
          ? Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="flex h-full flex-col justify-end">
                <div style={{ height: `${40 + i * 7}%` }} className="animate-pulse bg-ink/[0.06]" />
                <p className="border-t-2 border-ink pt-2 text-xs text-transparent sm:text-[13px]">0</p>
              </div>
            ))
          : data.map((d) => {
              const isLast = d.year === last;
              return (
                <div key={d.year} className="flex h-full flex-col justify-end">
                  <p className={cx('text-xs sm:text-[13px]', isLast ? 'font-semibold text-accent' : 'text-ink-2')}>
                    <span className="sm:hidden">{Math.round(d.capacity / 1000)} rb</span>
                    <span className="hidden sm:inline">{formatInt(d.capacity)}</span>
                  </p>
                  <div
                    className={cx('mt-1.5', isLast ? 'bg-accent' : 'bg-ink')}
                    style={{ height: `${(d.capacity / max) * 78}%` }}
                  />
                  <p className={cx('border-t-2 border-ink pt-2 text-xs tabular-nums sm:text-[13px]', isLast ? 'font-semibold text-accent' : 'text-muted')}>{d.year}</p>
                </div>
              );
            })}
      </div>
    </figure>
  );
}

/** Latar hero: satu garis per PTN, tinggi = kursi SNBP tahun terbaru, urut naik. */
export function SeatsSkyline() {
  const { meta } = useMeta();
  const rows = meta?.uniSeats ? [...meta.uniSeats].sort((a, b) => a[1] - b[1]) : [];
  const max = rows.length ? rows[rows.length - 1][1] : 1;
  const top = rows[rows.length - 1];
  const year = meta?.yearTotals.at(-1)?.year;
  return (
    <figure
      className="pointer-events-none relative h-44 sm:h-60 lg:absolute lg:inset-x-0 lg:bottom-0 lg:h-[72%]"
      aria-label={top ? `Kursi SNBP ${year} di ${rows.length} PTN. Terbanyak ${top[0]}, ${formatInt(top[1])} kursi.` : undefined}
    >
      <div className="absolute inset-0 flex items-end gap-px sm:gap-[2px]" aria-hidden="true">
        {rows.map(([name, seats], i) => (
          <div
            key={name + i}
            className={cx('min-w-0 flex-1', i === rows.length - 1 ? 'bg-accent' : 'bg-ink')}
            style={{ height: `${Math.max(1.5, (seats / max) * 100)}%` }}
          />
        ))}
      </div>
      {top && (
        <figcaption className="container-x absolute inset-x-0 top-0 flex justify-end">
          <span className="text-right text-xs leading-snug sm:text-[13px]">
            <span className="font-semibold text-accent">
              {top[0]} {formatInt(top[1])}
            </span>
            <br />
            <span className="text-muted">
              kursi SNBP {year}, {rows.length} PTN
            </span>
          </span>
        </figcaption>
      )}
    </figure>
  );
}
