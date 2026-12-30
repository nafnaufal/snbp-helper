import type { Metric, Program, YearRow } from './types';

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

export const ACCRED_STATUS: Record<string, { label: string; tone: Tone }> = {
  terverifikasi_sk: { label: 'SK terverifikasi', tone: 'ok' },
  peringkat_saja: { label: 'Nomor SK belum dicek', tone: 'warn' },
  kosong: { label: 'Belum ada data', tone: 'neutral' },
  kedaluwarsa_perlu_cek: { label: 'Mungkin sudah kedaluwarsa', tone: 'warn' },
};

export type Tone = 'ok' | 'warn' | 'danger' | 'neutral';

export const CAVEAT_LABELS: Record<string, string> = {
  diterima_melebihi_daya_tampung: 'Yang diterima lebih banyak dari kursi',
  diterima_jauh_di_atas_daya_tampung: 'Yang diterima jauh lebih banyak dari kursi',
  lubang_tahun_riwayat: 'Ada tahun yang kosong',
  diterima_nol: 'Tercatat 0 diterima',
  peminat_nol: 'Tercatat 0 peminat',
  peminat_diterima_2026_paparan_resmi: 'Angka 2026 dari paparan resmi SNPMB',
  kapasitas_kosong_tidak_membuka_snbp: 'Kursi kosong, kemungkinan tidak buka SNBP',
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

export const isPtkinInference = (p: Program) => p.uniStatus === 'inferensi_ptkin_belum_terverifikasi';

export function uniDisplay(p: Program) {
  return p.uniShort && p.uniShort.toLowerCase() !== p.uni.toLowerCase() ? `${p.uni} (${p.uniShort})` : p.uni;
}

export const uniShortOf = (p: Program) => p.uniShort || p.uni;

export const orderLabel = (idx: number) => (idx < 2 ? `Pilihan ${idx + 1}` : 'Pembanding');

export function searchKey(p: Program) {
  return [p.name, p.uni, p.uniShort, p.city, p.province, p.group, p.degree, p.code]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

const DEGREE_ORDER = ['S1', 'D4', 'D3', 'profesi'];
export function sortDegrees(list: string[]) {
  return [...list].sort((a, b) => {
    const ia = DEGREE_ORDER.indexOf(a);
    const ib = DEGREE_ORDER.indexOf(b);
    if (ia === -1 && ib === -1) return a.localeCompare(b, 'id');
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
}
