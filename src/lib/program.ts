import type { Accreditation, Metric, Program, UktRow, YearRow } from './types';

export const YEARS = [2021, 2022, 2023, 2024, 2025, 2026] as const;
export const MAX_SELECTED = 3;
export const DEFAULT_IDS = [1316, 317]; // Pendidikan Dokter UI, Teknik Informatika ITS

export interface SeriesStyle {
  color: string;
  tint: string;
  shape: 'circle' | 'square' | 'diamond';
}

/** Hitam, merah, biru. Bentuk penanda ikut membedakan seri untuk yang sulit membedakan warna. */
export const SERIES: SeriesStyle[] = [
  { color: '#171717', tint: '#f3f2ee', shape: 'circle' },
  { color: '#d4352b', tint: '#fdefed', shape: 'square' },
  { color: '#2f5fd0', tint: '#eef2fc', shape: 'diamond' },
];

/** Badge akreditasi hanya untuk hal yang perlu diperhatikan. Status normal tidak diberi badge. */
export function accredBadge(a: Accreditation | null): { label: string; tone: Tone } | null {
  if (!a) return null;
  if (a.status === 'kedaluwarsa_perlu_cek') return { label: 'Masa berlaku sudah lewat', tone: 'warn' };
  if (!a.decree) return { label: 'Belum ada data nomor SK', tone: 'neutral' };
  return null;
}

export type Tone = 'ok' | 'warn' | 'danger' | 'neutral';

export const CAVEAT_LABELS: Record<string, string> = {
  diterima_melebihi_daya_tampung: 'Yang diterima lebih banyak dari kursi',
  diterima_jauh_di_atas_daya_tampung: 'Yang diterima jauh lebih banyak dari kursi',
  lubang_tahun_riwayat: 'Ada tahun yang kosong',
  diterima_nol: 'Tercatat 0 diterima',
  peminat_nol: 'Tercatat 0 peminat',
  peminat_diterima_2026_paparan_resmi: 'Angka 2026 dari paparan resmi SNPMB',
  kapasitas_kosong_tidak_membuka_snbp: 'Belum ada data kursi',
  prodi_belum_terpadankan: 'Nama prodi di sumber tahun ini berbeda',
};

export const METRICS: Record<Metric, { label: string; unit: string; detail: string }> = {
  ratio: {
    label: 'Peminat per kursi',
    unit: 'peminat per kursi',
    detail: 'Jumlah peminat dibagi jumlah kursi. Angka 30 artinya rata-rata ada 30 pendaftar untuk satu kursi.',
  },
  capacity: {
    label: 'Kursi',
    unit: 'kursi',
    detail: 'Jumlah kursi yang dibuka prodi lewat jalur SNMPTN atau SNBP tahun itu.',
  },
  applicants: {
    label: 'Peminat',
    unit: 'peminat',
    detail: 'Jumlah siswa yang memilih prodi ini.',
  },
  accepted: {
    label: 'Diterima',
    unit: 'siswa',
    detail: 'Jumlah siswa yang lolos. Kadang sedikit lebih banyak dari kursi yang dibuka.',
  },
};

export function histMap(p: Program): Map<number, YearRow> {
  const map = new Map<number, YearRow>();
  for (const r of p.hist ?? []) {
    map.set(r[0], { year: r[0], pathway: r[1], capacity: r[2], applicants: r[3], accepted: r[4], caveat: r[5] || '' });
  }
  return map;
}

export function ratioOf(row: YearRow | null | undefined): number | null {
  if (!row || row.applicants == null || row.capacity == null || row.capacity <= 0) return null;
  return row.applicants / row.capacity;
}

export function metricValue(row: YearRow | null | undefined, metric: Metric): number | null {
  if (!row) return null;
  if (metric === 'ratio') return ratioOf(row);
  return row[metric] ?? null;
}

export function capacity2026(p: Program): number | null {
  const r = (p.hist ?? []).find((h) => h[0] === 2026);
  return r ? r[2] : null;
}

/** Peminat per kursi terbaru yang tersedia, beserta tahunnya. */
export function latestRatio(p: Program): { year: number; value: number } | null {
  const m = histMap(p);
  for (let i = YEARS.length - 1; i >= 0; i--) {
    const v = ratioOf(m.get(YEARS[i]));
    if (v != null) return { year: YEARS[i], value: v };
  }
  return null;
}

export function decodeCaveats(s: string): string[] {
  if (!s) return [];
  return s
    .split(';')
    .map((k) => k.trim())
    .filter(Boolean)
    .map((k) => CAVEAT_LABELS[k] ?? k);
}

export const isPtkinInference = (p: { uniStatus: string }) => p.uniStatus === 'inferensi_ptkin_belum_terverifikasi';

export function uniDisplay(p: { uni: string; uniShort: string | null }) {
  return p.uniShort && p.uniShort.toLowerCase() !== p.uni.toLowerCase() ? `${p.uni} (${p.uniShort})` : p.uni;
}

export const uniShortOf = (p: { uni: string; uniShort: string | null }) => p.uniShort || p.uni;

export const orderLabel = (idx: number) => (idx < 2 ? `Pilihan ${idx + 1}` : 'Pembanding');

// ------------------------------------------------------------------ UKT

const PATHWAY_LABELS: Record<string, string> = {
  SNBP: 'SNBP',
  SNBT: 'SNBT',
  'SNBP/SNBT': 'SNBP dan SNBT',
  TIDAK_DIBEDAKAN_SUMBER: 'Semua jalur',
  TIDAK_DIBEDAKAN_SUMBER_FIKES: 'Semua jalur (FIKES)',
  TIDAK_DIBEDAKAN_SUMBER_NON_FIKES: 'Semua jalur (non-FIKES)',
  MANDIRI: 'Mandiri',
  MANDIRI_SMM_PTN_BARAT: 'Mandiri (SMM PTN Barat)',
  MANDIRI_KELAS_KERJASAMA: 'Mandiri kelas kerja sama',
  MANDIRI_RPL: 'Mandiri RPL',
  MANDIRI_RPL_SPESIALISASI: 'Mandiri RPL spesialisasi',
  MANDIRI_JOINT_DEGREE: 'Mandiri joint degree',
  KELAS_INTERNASIONAL: 'Kelas internasional',
  KELAS_INTERNASIONAL_WNI: 'Kelas internasional (WNI)',
  KELAS_INTERNASIONAL_WNA: 'Kelas internasional (WNA)',
  SPP_SIPAS: 'SPP SIPAS',
  SPP_SIPAS_PRE_SERVICE: 'SPP SIPAS pre-service',
  SPP_SIPAS_IN_SERVICE: 'SPP SIPAS in-service',
};

export const pathwayLabel = (p: string | null) =>
  p ? (PATHWAY_LABELS[p] ?? p.replace(/_/g, ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase())) : 'Semua jalur';

/** Jalur yang tarifnya berlaku untuk peserta SNBP. */
const SNBP_PATHWAYS = new Set(['SNBP', 'SNBP/SNBT', 'TIDAK_DIBEDAKAN_SUMBER', 'TIDAK_DIBEDAKAN_SUMBER_FIKES', 'TIDAK_DIBEDAKAN_SUMBER_NON_FIKES']);

export interface UktTable {
  pathway: string | null;
  year: string | null;
  rows: UktRow[];
  sourceUrl: string | null;
}

/** Kelompokkan baris UKT per jalur dan tahun ajaran. Tabel yang berlaku untuk SNBP ditaruh paling atas. */
export function uktTables(p: Program): UktTable[] {
  const map = new Map<string, UktTable>();
  for (const r of p.ukt) {
    const key = `${r.pathway ?? ''}|${r.year ?? ''}`;
    if (!map.has(key)) map.set(key, { pathway: r.pathway, year: r.year, rows: [], sourceUrl: r.sourceUrl });
    map.get(key)!.rows.push(r);
  }
  return [...map.values()].sort((a, b) => {
    const sa = SNBP_PATHWAYS.has(a.pathway ?? '') ? 0 : 1;
    const sb = SNBP_PATHWAYS.has(b.pathway ?? '') ? 0 : 1;
    if (sa !== sb) return sa - sb;
    return (b.year ?? '').localeCompare(a.year ?? '');
  });
}

/** Tabel UKT yang berlaku untuk SNBP. Kalau tidak ada, semua tabel lain (jalur lain) dengan forSnbp = false. */
export function uktForSnbp(p: Program): { tables: UktTable[]; forSnbp: boolean } {
  const all = uktTables(p);
  const snbp = all.filter((t) => SNBP_PATHWAYS.has(t.pathway ?? ''));
  return snbp.length ? { tables: snbp, forSnbp: true } : { tables: all, forSnbp: false };
}
