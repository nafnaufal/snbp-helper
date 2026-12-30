const nfInt = new Intl.NumberFormat('id-ID');
const nfDec = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const nfDate = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
const nfDateShort = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' });

export const isMissing = (v: number | null | undefined): v is null | undefined =>
  v === null || v === undefined || Number.isNaN(v);

export function formatInt(v: number | null | undefined) {
  return isMissing(v) ? '–' : nfInt.format(v);
}

export function formatRatio(v: number | null | undefined) {
  return isMissing(v) ? '–' : nfDec.format(v);
}

export function formatRupiah(v: number | null | undefined) {
  return isMissing(v) ? '–' : 'Rp' + nfInt.format(v);
}

/** Rupiah ringkas: 6.500.000 -> "6,5 jt" */
export function formatRupiahShort(v: number) {
  if (v >= 1_000_000) return nfDec.format(v / 1_000_000).replace(/,0$/, '') + ' jt';
  if (v >= 1_000) return nfInt.format(Math.round(v / 1_000)) + ' rb';
  return nfInt.format(v);
}

export function formatDegree(d: string | null | undefined) {
  if (!d) return '–';
  return d === 'profesi' ? 'Profesi' : d;
}

export function parseIsoDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatIsoDate(iso: string | null | undefined) {
  if (!iso) return '–';
  return nfDate.format(parseIsoDate(iso));
}

export function formatDateRange(start: string, end: string | null) {
  if (!end || start === end) return formatIsoDate(start);
  const s = parseIsoDate(start);
  const e = parseIsoDate(end);
  if (s.getFullYear() === e.getFullYear()) return nfDateShort.format(s) + ' – ' + nfDate.format(e);
  return nfDate.format(s) + ' – ' + nfDate.format(e);
}
