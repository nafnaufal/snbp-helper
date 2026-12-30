// Memecah data/data.json menjadi:
// - src/generated/meta.json : ringkasan kecil (tanggal, jumlah, jadwal) untuk dirender di server
// - public/data.json        : daftar prodi lengkap yang dimuat di peramban
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = JSON.parse(readFileSync(join(root, 'data/data.json'), 'utf8'));

const programs = src.programs ?? [];
const coverage2026 = programs.filter((p) =>
  (p.hist ?? []).some((r) => r[0] === 2026 && r[3] !== null && r[3] !== undefined),
).length;
const uktPrograms = programs.filter((p) => p.ukt).length;
const uktUnis = new Set(programs.filter((p) => p.ukt).map((p) => p.uni)).size;

// Total kursi per tahun (semua prodi di data ini), untuk grafik di halaman depan.
const capacityByYear = {};
for (const p of programs)
  for (const r of p.hist ?? []) if (typeof r[2] === 'number') capacityByYear[r[0]] = (capacityByYear[r[0]] ?? 0) + r[2];
const yearTotals = Object.entries(capacityByYear)
  .map(([year, capacity]) => ({ year: Number(year), capacity }))
  .sort((a, b) => a.year - b.year);

const meta = {
  generated: src.generated ?? null,
  counts: {
    programs: src.counts?.programs ?? programs.length,
    universities: src.counts?.universities ?? new Set(programs.map((p) => p.uni)).size,
    coverage2026,
    uktPrograms,
    uktUnis,
  },
  yearTotals,
  schedule: src.schedule ?? [],
};

mkdirSync(join(root, 'src/generated'), { recursive: true });
mkdirSync(join(root, 'public'), { recursive: true });
writeFileSync(join(root, 'src/generated/meta.json'), JSON.stringify(meta, null, 2) + '\n');
writeFileSync(join(root, 'public/data.json'), JSON.stringify({ generated: src.generated, programs }));
console.log(`prepare-data: ${programs.length} prodi, cakupan 2026 = ${coverage2026}, UKT = ${uktPrograms} prodi / ${uktUnis} PTN`);
