import type { Meta } from '@/lib/types';
import { formatInt, formatIsoDate } from '@/lib/format';
import { cx } from './ui';

function GridLines() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div className="container-x grid-12 h-full">
        {Array.from({ length: 12 }, (_, i) => (
          <div
            key={i}
            className={cx(
              'border-l border-ink/[0.07]',
              i === 3 && 'border-r sm:border-r-0',
              i === 7 && 'sm:border-r lg:border-r-0',
              i === 11 && 'lg:border-r',
              i >= 4 && 'hidden sm:block',
              i >= 8 && 'sm:hidden lg:block',
            )}
          />
        ))}
      </div>
    </div>
  );
}

function SeatsChart({ data }: { data: Meta['yearTotals'] }) {
  const max = Math.max(...data.map((d) => d.capacity));
  const last = data[data.length - 1]?.year;
  return (
    <figure>
      <figcaption className="label">Jumlah kursi per tahun, semua prodi di data ini</figcaption>
      <div className="mt-5 grid h-56 grid-cols-6 items-end gap-2 sm:h-72 sm:gap-3">
        {data.map((d) => {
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

export function Hero({ meta }: { meta: Meta }) {
  return (
    <section id="top" className="relative overflow-hidden bg-tint">
      <GridLines />
      <div className="container-x relative">
        <div className="grid-12 items-end gap-y-12 pt-14 sm:pt-20 lg:pt-24">
          <div className="col-span-4 sm:col-span-8 lg:col-span-6 lg:pb-16">
            <p className="label">Untuk persiapan SNBP 2027</p>
            <h1 className="mt-4 text-display font-semibold">Bandingkan prodi SNBP</h1>
            <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-ink-2">
              Cek jumlah kursi, peminat, dan siswa yang diterima tiap prodi dari 2021 sampai 2026. Pilih sampai tiga prodi,
              lalu lihat angkanya berdampingan.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#cari" className="btn btn-primary h-11 px-5">
                Cari prodi
              </a>
              <a href="#jadwal" className="btn btn-secondary h-11 px-5">
                Jadwal SNPMB 2027
              </a>
            </div>
            <p className="mt-10 text-[13px] text-muted">
              {formatInt(meta.counts.programs)} prodi dari {formatInt(meta.counts.universities)} PTN. Data per{' '}
              {formatIsoDate(meta.generated)}. Bukan situs resmi SNPMB.
            </p>
          </div>
          <div className="col-span-4 sm:col-span-8 lg:col-span-5 lg:col-start-8">
            <SeatsChart data={meta.yearTotals} />
          </div>
        </div>
      </div>
    </section>
  );
}
