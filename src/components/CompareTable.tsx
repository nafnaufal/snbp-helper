'use client';

import type { ReactNode } from 'react';
import type { Accreditation, Program } from '@/lib/types';
import {
  SERIES,
  accredBadge,
  pathwayLabel,
  uktForSnbp,
  YEARS,
  capacity2026,
  histMap,
  isPtkinInference,
  latestRatio,
  orderLabel,
  uniDisplay,
  uniShortOf,
} from '@/lib/program';
import { formatDegree, formatInt, formatIsoDate, formatRatio, formatRupiah } from '@/lib/format';
import { Badge, Chevron, EmptyState, NA, SeriesMark, SourceLink } from './ui';

interface Row {
  group: string;
  label: string;
  render: (p: Program) => ReactNode;
}

const Note = ({ children }: { children: ReactNode }) => <span className="mt-1 block text-[13px] text-muted">{children}</span>;

const ROWS: Row[] = [
  {
    group: 'Angka',
    label: 'Kursi 2026',
    render: (p) => {
      const c = capacity2026(p);
      return c != null ? <span className="text-2xl font-semibold tracking-tight">{formatInt(c)}</span> : <NA />;
    },
  },
  {
    group: 'Angka',
    label: 'Peminat per kursi',
    render: (p) => {
      const r = latestRatio(p);
      return r ? (
        <>
          <span className="text-2xl font-semibold tracking-tight">{formatRatio(r.value)}</span>
          <Note>Data {r.year}</Note>
        </>
      ) : (
        <NA />
      );
    },
  },
  {
    group: 'Angka',
    label: 'Portofolio',
    render: (p) => (p.portfolio === 1 ? <Badge tone="warn">Wajib portofolio</Badge> : 'Tidak perlu'),
  },
  {
    group: 'Kampus',
    label: 'Kampus',
    render: (p) => (
      <>
        <span className="font-medium">{uniDisplay(p)}</span>
        {p.city && <Note>{p.city}</Note>}
        {isPtkinInference(p) && (
          <span className="mt-1.5 block">
            <Badge tone="warn">Belum ada data keikutsertaan SNBP 2027</Badge>
          </span>
        )}
      </>
    ),
  },
  { group: 'Kampus', label: 'Provinsi', render: (p) => p.province || <NA /> },
  { group: 'Kampus', label: 'Jenjang', render: (p) => formatDegree(p.degree) },
  { group: 'Kampus', label: 'Rumpun ilmu', render: (p) => p.group || <NA /> },
  { group: 'Kampus', label: 'Akreditasi kampus', render: (p) => <AccredCell a={p.accred} /> },
  { group: 'Kampus', label: 'Akreditasi prodi', render: (p) => <AccredCell a={p.progAccred} /> },
  { group: 'Biaya dan syarat', label: 'UKT per semester', render: (p) => <UktCell p={p} /> },
  {
    group: 'Biaya dan syarat',
    label: 'Mapel pendukung',
    render: (p) => <Subjects p={p} />,
  },
  {
    group: 'Biaya dan syarat',
    label: 'Syarat khusus',
    render: (p) =>
      p.reqs.length ? (
        <ul className="space-y-2.5">
          {p.reqs.map((r, i) => (
            <li key={i} className="text-sm leading-snug">
              {r.description || r.kind || 'Syarat khusus'}
              <span className="mt-0.5 flex flex-wrap gap-x-3 text-[13px] text-muted">
                {r.pathway && <span>{pathwayLabel(r.pathway)}</span>}
                <SourceLink href={r.sourceUrl} />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <NA />
      ),
  },
];

function AccredCell({ a }: { a: Accreditation | null }) {
  if (!a || !a.grade) return <NA />;
  const badge = accredBadge(a);
  return (
    <>
      <span className="font-medium">{a.grade}</span>
      {a.validUntil && <Note>Berlaku sampai {formatIsoDate(a.validUntil)}</Note>}
      {a.decree && <Note>SK {a.decree}</Note>}
      {badge && (
        <span className="mt-1.5 block">
          <Badge tone={badge.tone}>{badge.label}</Badge>
        </span>
      )}
    </>
  );
}

const groupName = (kind: string | null, no: number) =>
  kind === 'tarif_tunggal' ? 'Tarif tunggal' : kind === 'golongan' ? `Golongan ${no}` : `Kelompok ${no}`;

function UktCell({ p }: { p: Program }) {
  const { tables, forSnbp } = uktForSnbp(p);
  if (!tables.length) return <NA />;
  const [main] = tables;
  const amounts = main.rows.map((r) => r.amount);
  const [mn, mx] = [Math.min(...amounts), Math.max(...amounts)];
  const label = (t: (typeof tables)[number]) =>
    [pathwayLabel(t.pathway), t.year && `TA ${t.year}`].filter(Boolean).join(' · ');
  return (
    <>
      <span className="font-medium">
        {mn === mx ? formatRupiah(mn) : `${formatRupiah(mn)} sampai ${formatRupiah(mx)}`}
      </span>
      <Note>
        {label(main)}
        {main.rows.length > 1 && ` · ${main.rows.length} golongan`}
      </Note>
      {!forSnbp && <Note>Belum ada data UKT jalur SNBP.</Note>}
      <details className="disclosure mt-2">
        <summary className="inline-flex items-center gap-1 text-[13px] text-muted hover:text-ink">
          Rincian <Chevron />
        </summary>
        <div className="mt-2 space-y-4">
          {tables.map((t, i) => (
            <div key={`${t.pathway}|${t.year}`}>
              {i > 0 && <p className="text-[13px] font-medium">{label(t)}</p>}
              <table className="mt-1 w-full text-[13px]">
                <tbody>
                  {t.rows.map((r) => (
                    <tr key={`${r.groupKind}-${r.groupNo}`} className="border-t border-line first:border-t-0">
                      <td className="py-1 pr-3 text-muted">{groupName(r.groupKind, r.groupNo)}</td>
                      <td className="py-1 text-right tabular-nums">{formatRupiah(r.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <SourceLink href={t.sourceUrl} />
            </div>
          ))}
        </div>
      </details>
    </>
  );
}

const OTHER_CURRICULA: [keyof Program['subjects'], string][] = [
  ['k13_ipa', 'K13 IPA'],
  ['k13_ips', 'K13 IPS'],
  ['k13_bahasa', 'K13 Bahasa'],
  ['smk', 'SMK'],
];

function Subjects({ p }: { p: Program }) {
  const s = p.subjects ?? {};
  const merdeka = s.merdeka ?? [];
  const others = OTHER_CURRICULA.filter(([k]) => (s[k]?.length ?? 0) > 0);
  return (
    <div>
      {merdeka.length ? (
        <ul className="flex flex-wrap gap-1.5">
          {merdeka.map((m) => (
            <li key={m} className="rounded bg-sunken px-2 py-0.5 text-sm">
              {m}
            </li>
          ))}
        </ul>
      ) : (
        <NA />
      )}
      {others.length > 0 && (
        <details className="disclosure mt-2">
          <summary className="inline-flex items-center gap-1 text-[13px] text-muted hover:text-ink">
            Kurikulum lain <Chevron />
          </summary>
          <dl className="mt-2 space-y-2 text-[13px]">
            {others.map(([k, label]) => (
              <div key={k}>
                <dt className="font-medium">{label}</dt>
                <dd className="text-muted">{s[k]!.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </div>
  );
}

function groupRows() {
  const groups: { name: string; rows: Row[] }[] = [];
  for (const row of ROWS) {
    const g = groups.find((x) => x.name === row.group);
    if (g) g.rows.push(row);
    else groups.push({ name: row.group, rows: [row] });
  }
  return groups;
}

function ColumnHead({ p, idx }: { p: Program; idx: number }) {
  const s = SERIES[idx];
  return (
    <div className="border-t-2 pt-3" style={{ borderColor: s.color }}>
      <p className="flex items-center gap-1.5 text-[13px] text-muted">
        <SeriesMark s={s} size={8} />
        {orderLabel(idx)}
      </p>
      <p className="mt-1 text-lg leading-snug font-semibold tracking-[-0.015em]">{p.name}</p>
      <p className="text-sm text-muted">
        {uniShortOf(p)}, {formatDegree(p.degree)}
      </p>
    </div>
  );
}

function notesFor(p: Program): string[] {
  const m = histMap(p);
  const out: string[] = [];
  const h26 = m.get(2026);
  if (!h26 || h26.applicants == null) out.push('Belum ada data peminat 2026.');
  const missing = YEARS.filter((y) => !m.has(y));
  if (missing.length) out.push(`Belum ada data tahun ${missing.join(', ')}.`);
  if (!p.ukt.length) out.push('Belum ada data UKT.');
  if (!p.accred?.grade) out.push('Belum ada data akreditasi kampus.');
  else if (p.accred.status === 'kedaluwarsa_perlu_cek') out.push('Masa berlaku SK akreditasi kampus sudah lewat.');
  else if (!p.accred.decree) out.push('Belum ada data nomor SK akreditasi kampus.');
  if (isPtkinInference(p)) out.push('Belum ada data keikutsertaan kampus ini di SNBP 2027.');
  if (!p.progAccred?.grade) out.push('Belum ada data akreditasi prodi.');
  else if (p.progAccred.status === 'kedaluwarsa_perlu_cek') out.push('Masa berlaku SK akreditasi prodi sudah lewat.');
  if (!p.reqs.length) out.push('Belum ada data syarat khusus.');
  const over = (p.hist ?? []).filter((r) => r[5]?.includes('diterima_melebihi_daya_tampung')).map((r) => r[0]);
  if (over.length) out.push(`Tahun ${over.join(', ')}: yang diterima lebih banyak dari kursi.`);
  return out;
}

export function CompareTable({ selected }: { selected: Program[] }) {
  if (selected.length === 0) {
    return <EmptyState>Belum ada prodi yang dipilih. Tambahkan dari pencarian di atas.</EmptyState>;
  }
  const groups = groupRows();

  return (
    <>
      {/* Tablet dan desktop */}
      <div className="scroll-x hidden md:block" tabIndex={0} aria-label="Tabel perbandingan prodi">
        <table className="w-full min-w-[40rem] table-fixed border-collapse text-[15px]">
          <colgroup>
            <col className="w-[10.5rem]" />
            {selected.map((p) => (
              <col key={p.id} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className="sr-only">
                Data
              </th>
              {selected.map((p, idx) => (
                <th key={p.id} scope="col" className="px-3 pb-4 text-left align-top font-normal">
                  <ColumnHead p={p} idx={idx} />
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((g) => (
            <tbody key={g.name}>
              <tr>
                <th colSpan={selected.length + 1} scope="colgroup" className="pt-8 pb-2 text-left text-[13px] font-semibold">
                  {g.name}
                </th>
              </tr>
              {g.rows.map((row) => (
                <tr key={row.label} className="border-t border-line">
                  <th scope="row" className="py-4 pr-4 text-left align-top text-sm font-normal text-muted">
                    {row.label}
                  </th>
                  {selected.map((p) => (
                    <td key={p.id} className="px-3 py-4 align-top leading-relaxed">
                      {row.render(p)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>

      {/* HP */}
      <div className="md:hidden">
        <ol className="grid gap-4">
          {selected.map((p, idx) => (
            <li key={p.id}>
              <ColumnHead p={p} idx={idx} />
            </li>
          ))}
        </ol>
        {groups.map((g, gi) => (
          <details key={g.name} className="disclosure mt-6 border-t border-line" open={gi === 0}>
            <summary className="flex items-center justify-between py-4 font-semibold">
              {g.name}
              <Chevron />
            </summary>
            <div className="divide-y divide-line">
              {g.rows.map((row) => (
                <div key={row.label} className="py-3.5">
                  <p className="text-[13px] text-muted">{row.label}</p>
                  <div className="mt-2 grid gap-3">
                    {selected.map((p, idx) => (
                      <div key={p.id} className="grid grid-cols-[5rem_1fr] gap-3">
                        <span className="flex min-w-0 items-center gap-1.5 self-start pt-0.5 text-[13px] text-muted">
                          <SeriesMark s={SERIES[idx]} size={8} />
                          <span className="truncate">{uniShortOf(p)}</span>
                        </span>
                        <div className="min-w-0">{row.render(p)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </details>
        ))}
      </div>

      <div className="mt-12 rounded-lg bg-sunken p-5 sm:p-6">
        <h3 className="font-semibold">Catatan data</h3>
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {selected.map((p, idx) => (
            <div key={p.id}>
              <p className="flex items-center gap-2 text-sm font-medium">
                <SeriesMark s={SERIES[idx]} size={8} />
                {p.name}, {uniShortOf(p)}
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-ink-2 marker:text-faint">
                {notesFor(p).map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
