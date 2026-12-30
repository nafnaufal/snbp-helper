import { SiteHeader } from '@/components/SiteHeader';
import { Hero } from '@/components/Hero';
import { SeatsChart } from '@/components/HeroData';
import { Workbench } from '@/components/Workbench';
import { NationalStats } from '@/components/NationalStats';
import { ScheduleSection } from '@/components/ScheduleChecklist';
import { AboutData } from '@/components/AboutData';
import { SiteFooter } from '@/components/SiteFooter';
import { Section } from '@/components/ui';

export default function Home() {
  return (
    <>
      <a
        href="#cari"
        className="sr-only z-50 rounded-md bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Langsung ke pencarian
      </a>
      <SiteHeader />
      <main>
        <Hero />
        <Workbench />
        <div className="container-x">
          <Section id="nasional" index={6} title="Angka nasional" desc="Total siswa eligible, pendaftar, dan yang diterima SNBP tiga tahun terakhir.">
            <SeatsChart />
            <div className="mt-12">
              <NationalStats />
            </div>
          </Section>
          <Section id="jadwal" index={7} title="Jadwal SNPMB 2027" desc="Status tiap tahap mengikuti tanggal hari ini.">
            <ScheduleSection />
          </Section>
          <Section id="tentang-data" index={8} title="Tentang data" desc="Dari mana angkanya, apa yang belum ada, dan batasannya.">
            <AboutData />
          </Section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
