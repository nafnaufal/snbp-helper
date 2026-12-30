import type { ReactNode } from 'react';
import type { Meta } from '@/lib/types';
import { formatInt } from '@/lib/format';

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="border-b border-line pb-3 font-semibold">{title}</h3>
      <div className="mt-4">{children}</div>
    </div>
  );
}

export function AboutData({ meta }: { meta: Meta }) {
  const { uktUnis, universities } = meta.counts;
  const upcoming: [string, string][] = [
    ['Kuota sekolah 2027 di web ini', 'Sudah ada data 42.634 sekolah, belum ditampilkan. Sisa 2 kabupaten masih error di server SNPMB.'],
    ['Kursi dan peminat 2027', 'Biasanya dirilis Februari.'],
    ['Akreditasi prodi 146 prodi', 'Belum ada data untuk 146 dari 6.608 prodi.'],
    [`UKT ${formatInt(universities - uktUnis)} PTN lain`, 'Ditambahkan bertahap.'],
    ['Cek kelayakan per siswa', 'Setelah data kuota sekolah masuk.'],
  ];

  return (
    <div>
      <div className="grid gap-10 md:grid-cols-2 xl:grid-cols-3">
        <Block title="Sumber">
          <ul className="space-y-3 text-[15px] leading-relaxed text-ink-2">
            <li>
              Kursi, peminat, dan jumlah diterima SNMPTN 2021–2022 dan SNBP 2023–2026. Sebagian angka 2026 dari paparan resmi
              SNPMB.
            </li>
            <li>Mapel pendukung dari Kepmendikdasmen No. 102/M/2025.</li>
            <li>Akreditasi kampus dan prodi dari direktori BAN-PT dan LAM, dan jadwal SNPMB 2027.</li>
            <li>UKT untuk {formatInt(uktUnis)} PTN dan syarat khusus yang diumumkan kampus.</li>
          </ul>
        </Block>
        <Block title="Menyusul">
          <dl className="space-y-3 text-[15px] leading-relaxed">
            {upcoming.map(([k, v]) => (
              <div key={k}>
                <dt className="font-medium">{k}</dt>
                <dd className="text-ink-2">{v}</dd>
              </div>
            ))}
          </dl>
        </Block>
        <Block title="Perlu diingat">
          <ul className="space-y-3 text-[15px] leading-relaxed text-ink-2">
            <li>Angka tahun lalu tidak menjamin hasil tahun ini.</li>
            <li>
              Tiap PTN punya cara menilai sendiri (nilai rapor, mapel pendukung, prestasi, rekam jejak sekolah) dan tidak
              membukanya.
            </li>
            <li>Belum ada data keikutsertaan sebagian PTKIN di SNBP 2027. Masa berlaku SK akreditasi 3 kampus sudah lewat dan 1 kampus belum ada data nomor SK-nya.</li>
            <li>Semua berjalan di browsermu. Tidak perlu akun dan tidak ada data yang dikirim.</li>
          </ul>
        </Block>
      </div>

      <p className="mt-12 border-t border-line pt-6 text-[15px] leading-relaxed text-ink-2">
        <span className="font-semibold text-ink">Tidak ada di sini:</span> persentase peluang lolos, passing grade, label aman
        atau ambisius, dan ranking prodi. Cara PTN menilai tidak dibuka, jadi angka seperti itu hanya tebakan.
      </p>
    </div>
  );
}
