'use client';

import { useMeta } from '@/lib/useMeta';
import { formatInt, formatIsoDate } from '@/lib/format';
import { cx } from './ui';

export function HeroData() {
  const { meta } = useMeta();
  return (
    <p className="mt-10 min-h-5 text-[13px] text-muted">
      {meta ? (
        <>
          {formatInt(meta.counts.programs)} prodi dari {formatInt(meta.counts.universities)} PTN. Data per{' '}
          {formatIsoDate(meta.dataDate)}. Bukan situs resmi SNPMB.
        </>
      ) : (
        'Bukan situs resmi SNPMB.'
      )}
    </p>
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
      <div className="mt-5 grid h-56 grid-cols-6 items-end gap-2 sm:h-72 sm:gap-3" aria-busy={!meta}>
        {!meta
          ? Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="flex h-full flex-col justify-end">
                <div style={{ height: `${40 + i * 7}%` }} className="animate-pulse rounded-t-[3px] bg-ink/[0.06]" />
                <p className="border-t border-ink pt-2 pb-5 text-xs text-transparent sm:text-[13px]">0</p>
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
                    className={cx('mt-1.5 rounded-t-[3px]', isLast ? 'bg-accent' : 'bg-ink/15')}
                    style={{ height: `${(d.capacity / max) * 78}%` }}
                  />
                  <p className="border-t border-ink pt-2 pb-5 text-xs text-muted sm:text-[13px]">{d.year}</p>
                </div>
              );
            })}
      </div>
    </figure>
  );
}
