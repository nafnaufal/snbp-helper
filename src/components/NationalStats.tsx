'use client';

import type { NationalStat } from '@/lib/types';
import { useMeta } from '@/lib/useMeta';
import { formatInt } from '@/lib/format';
import { LoadingBlock, SourceLink } from './ui';

const nfPct = new Intl.NumberFormat('id-ID', { style: 'percent', maximumFractionDigits: 1 });

function choiceSplit(stats: NationalStat[], year: number) {
  const rows = stats.filter((s) => s.year === year && s.dimension === 'pilihan');
  const sum = (suffix: string) =>
    rows.filter((r) => r.dimension_key.endsWith(suffix)).reduce((n, r) => n + (r.accepted ?? 0), 0);
  const first = sum('_pilihan_1');
  const second = sum('_pilihan_2');
  if (!first || !second) return null;
  return { year, first, second, source: rows[0]?.source_url ?? null };
}

export function NationalStats() {
  const { meta } = useMeta();
  if (!meta) return <LoadingBlock rows={4} />;

  const totals = meta.nationalStats.filter((s) => s.dimension === 'total');
  const years = [...new Set(meta.nationalStats.map((s) => s.year))].sort((a, b) => b - a);
  const split = years.map((y) => choiceSplit(meta.nationalStats, y)).find(Boolean) ?? null;
  const share = split ? split.first / (split.first + split.second) : 0;

  return (
    <div>
      <div className="scroll-x" tabIndex={0} aria-label="Statistik nasional SNBP">
        <table className="w-full border-collapse text-sm sm:text-[15px]">
          <thead>
            <tr className="border-b border-ink text-left text-[13px] text-muted">
              <th scope="col" className="pb-3 font-normal">
                Tahun
              </th>
              <th scope="col" className="pb-3 text-right font-normal">
                <span className="sm:hidden">Eligible</span>
                <span className="hidden sm:inline">Siswa eligible</span>
              </th>
              <th scope="col" className="pb-3 text-right font-normal">
                <span className="sm:hidden">Daftar</span>
                <span className="hidden sm:inline">Pendaftar</span>
              </th>
              <th scope="col" className="pb-3 text-right font-normal">
                Diterima
              </th>
              <th scope="col" className="pb-3 text-right font-normal">
                <span className="sm:hidden">Lolos</span>
                <span className="hidden sm:inline">Diterima dari pendaftar</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {totals.map((t) => (
              <tr key={t.year} className="border-b border-line">
                <th scope="row" className="py-3.5 text-left font-medium">
                  {t.year}
                </th>
                <td className="py-3.5 pl-2 text-right tabular-nums">{formatInt(t.eligible)}</td>
                <td className="py-3.5 pl-2 text-right tabular-nums">{formatInt(t.applicants)}</td>
                <td className="py-3.5 pl-2 text-right tabular-nums">{formatInt(t.accepted)}</td>
                <td className="py-3.5 pl-2 text-right font-semibold tabular-nums">
                  {t.accepted && t.applicants ? nfPct.format(t.accepted / t.applicants) : '–'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[13px] text-muted">
        Siswa eligible adalah siswa yang masuk kuota sekolah. Tidak semua mendaftar.
        <span className="sm:hidden"> Lolos = diterima dibagi pendaftar.</span>{' '}
        <SourceLink href={totals[totals.length - 1]?.source_url}>Paparan hasil SNBP</SourceLink>
      </p>

      {split && (
        <div className="mt-12">
          <h3 className="font-semibold">Pilihan 1 atau pilihan 2</h3>
          <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-ink-2">
            Dari semua yang diterima SNBP {split.year}, {nfPct.format(share)} lolos di pilihan pertama. Pilihan kedua
            tetap dihitung, tapi porsinya kecil.
          </p>
          <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-sunken" aria-hidden="true">
            <div className="bg-ink" style={{ width: `${share * 100}%` }} />
            <div className="bg-accent" style={{ width: `${(1 - share) * 100}%` }} />
          </div>
          <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-1 text-sm">
            <div className="flex items-center gap-2">
              <span className="size-2.5 rounded-[2px] bg-ink" aria-hidden="true" />
              <dt className="text-muted">Pilihan 1</dt>
              <dd className="font-medium tabular-nums">{formatInt(split.first)} siswa</dd>
            </div>
            <div className="flex items-center gap-2">
              <span className="size-2.5 rounded-[2px] bg-accent" aria-hidden="true" />
              <dt className="text-muted">Pilihan 2</dt>
              <dd className="font-medium tabular-nums">{formatInt(split.second)} siswa</dd>
            </div>
            <SourceLink href={split.source} />
          </dl>
        </div>
      )}
    </div>
  );
}
