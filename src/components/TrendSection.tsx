'use client';

import { useState } from 'react';
import type { Metric, Program } from '@/lib/types';
import { METRICS, SERIES, YEARS, decodeCaveats, histMap, ratioOf, uniShortOf } from '@/lib/program';
import { formatInt, formatRatio, isMissing } from '@/lib/format';
import { TrendChart } from './TrendChart';
import { Disclosure, EmptyState, NA, SeriesMark } from './ui';

const METRIC_ORDER: Metric[] = ['ratio', 'capacity', 'applicants', 'accepted'];

export function TrendSection({ selected, coverage2026 }: { selected: Program[]; coverage2026: number }) {
  const [metric, setMetric] = useState<Metric>('ratio');

  if (selected.length === 0) {
    return <EmptyState>Tambahkan minimal satu prodi untuk melihat grafiknya.</EmptyState>;
  }

  return (
    <div>
      <div className="scroll-x -mx-1 px-1">
        <div className="segmented" role="tablist" aria-label="Pilih data grafik">
          {METRIC_ORDER.map((m) => (
            <button key={m} type="button" role="tab" aria-selected={metric === m} onClick={() => setMetric(m)}>
              {METRICS[m].label}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-4 max-w-[60ch] text-[15px] text-ink-2">{METRICS[metric].detail}</p>

      <div className="mt-6 rounded-xl border border-line bg-surface p-4 sm:p-6">
        <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
          {selected.map((p, idx) => (
            <li key={p.id} className="flex items-center gap-2">
              <SeriesMark s={SERIES[idx]} />
              {p.name} <span className="text-muted">{uniShortOf(p)}</span>
            </li>
          ))}
        </ul>
        <TrendChart selected={selected} metric={metric} />
      </div>

      <p className="mt-3 max-w-[70ch] text-[13px] leading-relaxed text-muted">
        Angka peminat 2026 baru dirilis untuk {formatInt(coverage2026)} prodi. Prodi lain hanya punya data kursi, jadi titik
        2026 dibiarkan kosong. Sampai 2022 seleksinya masih bernama SNMPTN (area abu-abu).
      </p>

      <div className="mt-8 border-t border-line">
        <Disclosure summary="Lihat tabel angkanya">
          <HistoryTable selected={selected} />
        </Disclosure>
      </div>
    </div>
  );
}

function HistoryTable({ selected }: { selected: Program[] }) {
  return (
    <div className="scroll-x" tabIndex={0} aria-label="Tabel angka 2021 sampai 2026">
      <table className="w-full min-w-[42rem] border-collapse text-sm">
        <thead>
          <tr className="border-b border-line-strong text-left text-[13px] text-muted">
            <th scope="col" className="py-2 pr-4 font-medium">Tahun</th>
            <th scope="col" className="px-4 py-2 text-right font-medium">Kursi</th>
            <th scope="col" className="px-4 py-2 text-right font-medium">Peminat</th>
            <th scope="col" className="px-4 py-2 text-right font-medium">Diterima</th>
            <th scope="col" className="px-4 py-2 text-right font-medium">Peminat per kursi</th>
            <th scope="col" className="py-2 pl-4 font-medium">Catatan</th>
          </tr>
        </thead>
        {selected.map((p, idx) => {
          const m = histMap(p);
          return (
            <tbody key={p.id}>
              <tr>
                <td colSpan={6} className="pt-6 pb-2">
                  <span className="flex items-center gap-2 font-semibold">
                    <SeriesMark s={SERIES[idx]} />
                    {p.name}
                    <span className="font-normal text-muted">{uniShortOf(p)}</span>
                  </span>
                </td>
              </tr>
              {YEARS.map((yr) => {
                const row = m.get(yr) ?? null;
                const notes = row ? decodeCaveats(row.caveat) : ['Tidak ada data'];
                return (
                  <tr key={yr} className="border-b border-line">
                    <td className="py-2 pr-4">
                      {yr}
                      <span className="ml-2 text-xs text-muted">{row?.pathway ?? (yr <= 2022 ? 'SNMPTN' : 'SNBP')}</span>
                    </td>
                    <NumCell v={row?.capacity} />
                    <NumCell v={row?.applicants} />
                    <NumCell v={row?.accepted} />
                    <NumCell v={ratioOf(row)} ratio />
                    <td className="py-2 pl-4 text-[13px] text-muted">{notes.join('; ')}</td>
                  </tr>
                );
              })}
            </tbody>
          );
        })}
      </table>
      <p className="mt-3 text-[13px] text-muted">Sel kosong berarti angkanya tidak ada di sumber. Angka 0 berarti memang tercatat nol.</p>
    </div>
  );
}

function NumCell({ v, ratio }: { v: number | null | undefined; ratio?: boolean }) {
  return <td className="px-4 py-2 text-right">{isMissing(v) ? <NA>–</NA> : ratio ? formatRatio(v) : formatInt(v)}</td>;
}
