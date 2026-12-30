import { HeroFacts, SeatsSkyline } from './HeroData';

export function Hero() {
  return (
    <section id="top" className="bg-paper">
      <div className="container-x pb-8 sm:pb-12">
        <div className="flex items-baseline justify-between gap-4 pt-8 sm:pt-12 lg:pt-14">
          <p className="label flex items-center gap-2 text-ink">
            <span className="size-2 bg-accent" aria-hidden="true" />
            Untuk persiapan SNBP 2027
          </p>
          <p className="label hidden sm:block">Bukan situs resmi SNPMB</p>
        </div>

        <div className="relative border-b-2 border-ink lg:min-h-[36rem]">
          <div className="relative z-10">
            <h1 className="mt-5 text-[clamp(3.25rem,10vw,9rem)] leading-[0.86] font-semibold tracking-[-0.055em] sm:mt-8">
              Bandingkan
              <br />
              prodi SNBP
            </h1>
            <div className="mt-8 max-w-[30rem] pb-12 sm:mt-10 lg:pb-0">
              <p className="text-[15px] leading-relaxed text-ink-2 sm:text-lg">
                Cek jumlah kursi, peminat, dan siswa yang diterima tiap prodi dari 2021 sampai 2026. Pilih sampai tiga
                prodi, lalu lihat angkanya berdampingan.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href="#cari" className="btn btn-primary h-11 px-5">
                  Cari prodi
                </a>
                <a href="#jadwal" className="btn btn-secondary h-11 px-5">
                  Jadwal SNPMB 2027
                </a>
              </div>
            </div>
          </div>
          <SeatsSkyline />
        </div>

        <HeroFacts />
      </div>
    </section>
  );
}
