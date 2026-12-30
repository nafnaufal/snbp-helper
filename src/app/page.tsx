import metaJson from '@/generated/meta.json';
import type { Meta } from '@/lib/types';
import { SiteHeader } from '@/components/SiteHeader';
import { Hero } from '@/components/Hero';
import { Workbench } from '@/components/Workbench';
import { ScheduleChecklist } from '@/components/ScheduleChecklist';
import { AboutData } from '@/components/AboutData';
import { SiteFooter } from '@/components/SiteFooter';
import { Section } from '@/components/ui';

const meta = metaJson as Meta;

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
        <Hero meta={meta} />
        <Workbench coverage2026={meta.counts.coverage2026} />
        <div className="container-x">
          <Section id="jadwal" title="Jadwal SNPMB 2027" desc="Centang yang sudah beres. Tersimpan di browser ini saja.">
            <ScheduleChecklist schedule={meta.schedule} />
          </Section>
          <Section id="tentang-data" title="Tentang data" desc="Dari mana angkanya, apa yang belum ada, dan batasannya.">
            <AboutData meta={meta} />
          </Section>
        </div>
      </main>
      <SiteFooter meta={meta} />
    </>
  );
}
