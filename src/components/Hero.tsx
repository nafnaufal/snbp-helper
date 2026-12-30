import { cx } from './ui';
import { HeroData, SeatsChart } from './HeroData';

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

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden bg-tint">
      <GridLines />
      <div className="container-x relative">
        <div className="grid-12 items-end gap-y-12 pt-14 sm:pt-20 lg:pt-24">
          <div className="col-span-4 sm:col-span-8 lg:col-span-6 lg:pb-16">
            <p className="label">Untuk persiapan SNBP 2027</p>
            <h1 className="mt-4 text-display font-semibold">
              Bandingkan
              <br />
              prodi SNBP
            </h1>
            <p className="mt-6 max-w-[34rem] text-[15px] leading-relaxed sm:text-lg text-ink-2">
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
            <HeroData />
          </div>
          <div className="col-span-4 sm:col-span-8 lg:col-span-5 lg:col-start-8">
            <SeatsChart />
          </div>
        </div>
      </div>
    </section>
  );
}
