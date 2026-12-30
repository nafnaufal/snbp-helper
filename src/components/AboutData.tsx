'use client';

import type { ReactNode } from 'react';
import { useMeta } from '@/lib/useMeta';
import { formatInt } from '@/lib/format';
import { LoadingBlock, SourceLink } from './ui';

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="border-b border-line pb-3 font-semibold">{title}</h3>
      <div className="mt-4">{children}</div>
    </div>
  );
}

export function AboutData() {
  const { meta } = useMeta();
  if (!meta) return <LoadingBlock rows={4} />;
  const c = meta.counts;
  const upcoming: [string, string][] = [
    ['Kursi dan peminat 2027', 'Biasanya dirilis Februari.'],
    ['Akreditasi prodi', `Belum ada data untuk ${formatInt(c.progAccredMissing)} dari ${formatInt(c.programs)} prodi.`],
    [`UKT ${formatInt(c.universities - c.uktUnis)} PTN lain`, 'Ditambahkan bertahap.'],
    ['Kuota sekolah setelah sanggah', 'Angka kuota sekarang dari pengumuman awal.'],
  ];
  const accredNotes = [
    c.uniAccredExpired && `masa berlaku SK akreditasi ${c.uniAccredExpired} kampus sudah lewat`,
    c.uniAccredNoDecree && `${c.uniAccredNoDecree} kampus belum ada data nomor SK-nya`,
  ].filter(Boolean);

  return (
    <div>
      <div className="grid gap-10 md:grid-cols-2 xl:grid-cols-3">
        <Block title="Sumber">
          <ul className="space-y-3 text-sm sm:text-[15px] leading-relaxed text-ink-2">
            <li>
              Kursi, peminat, dan jumlah diterima SNMPTN 2021–2022 dan SNBP 2023–2026. Sebagian angka 2026 dari paparan resmi
              SNPMB.
            </li>
            <li>Mapel pendukung dari Kepmendikdasmen No. 102/M/2025.</li>
            <li>Akreditasi kampus dan prodi dari direktori BAN-PT dan LAM.</li>
            <li>
              UKT {formatInt(c.uktPrograms)} prodi di {formatInt(c.uktUnis)} PTN dan syarat khusus, dari laman resmi kampus.
              Tiap tabel UKT dan syarat punya tautan sumbernya.
            </li>
            <li>
              Kuota {formatInt(c.schoolsWithQuota)} sekolah, status PDSS, jadwal, dan angka nasional dari SNPMB.
            </li>
            {meta.documents.length > 0 && (
              <li>
                Dokumen SNPMB 2027:{' '}
                {meta.documents.map((d, i) => (
                  <span key={d.url}>
                    {i > 0 && ', '}
                    <SourceLink href={d.url}>{d.title}</SourceLink>
                  </span>
                ))}
                .
              </li>
            )}
          </ul>
        </Block>
        <Block title="Menyusul">
          <dl className="space-y-3 text-sm sm:text-[15px] leading-relaxed">
            {upcoming.map(([k, v]) => (
              <div key={k}>
                <dt className="font-medium">{k}</dt>
                <dd className="text-ink-2">{v}</dd>
              </div>
            ))}
          </dl>
        </Block>
        <Block title="Perlu diingat">
          <ul className="space-y-3 text-sm sm:text-[15px] leading-relaxed text-ink-2">
            <li>Angka tahun lalu tidak menjamin hasil tahun ini.</li>
            <li>
              Tiap PTN punya cara menilai sendiri (nilai rapor, mapel pendukung, prestasi, rekam jejak sekolah) dan tidak
              membukanya.
            </li>
            {c.ptkinUnconfirmed > 0 && (
              <li>Belum ada data keikutsertaan {formatInt(c.ptkinUnconfirmed)} PTKIN di SNBP 2027.</li>
            )}
            {accredNotes.length > 0 && <li>Akreditasi: {accredNotes.join(', ')}.</li>}
            <li>Tidak perlu akun. Pilihan prodi dan sekolah hanya disimpan di browsermu.</li>
          </ul>
        </Block>
      </div>

      <p className="mt-12 border-t border-line pt-6 text-sm sm:text-[15px] leading-relaxed text-ink-2">
        <span className="font-semibold text-ink">Tidak ada di sini:</span> persentase peluang lolos, passing grade, label aman
        atau ambisius, dan ranking prodi. Cara PTN menilai tidak dibuka, jadi angka seperti itu hanya tebakan.
      </p>
    </div>
  );
}
