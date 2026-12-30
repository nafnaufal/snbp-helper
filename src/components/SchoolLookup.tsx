'use client';

import { useEffect, useState } from 'react';
import type { SchoolCard, SchoolDetail, SchoolReport } from '@/lib/types';
import { fetchSchool, searchSchools } from '@/lib/api';
import { useDebounced } from '@/lib/useMeta';
import { formatInt, formatIsoDate } from '@/lib/format';
import { EmptyState, NA, Skeleton, SourceLink, cx } from './ui';

const SCHOOL_KEY = 'banding_snbp_school_v1';

const place = (s: { regency: string | null; province: string | null }) =>
  [s.regency, s.province].filter(Boolean).join(', ');

export function SchoolLookup({ onProvince }: { onProvince: (province: string) => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ q: string; total: number; items: SchoolCard[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [schoolId, setSchoolId] = useState<number | null>(null);
  const [school, setSchool] = useState<SchoolDetail | null>(null);
  const q = useDebounced(query.trim(), 200);

  // Sekolah terakhir yang dipilih di browser ini.
  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(SCHOOL_KEY));
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage hanya ada di peramban
      if (Number.isInteger(saved) && saved > 0) setSchoolId(saved);
    } catch {}
  }, []);

  useEffect(() => {
    if (q.length < 3) return;
    const ctrl = new AbortController();
    searchSchools({ q }, ctrl.signal)
      .then((r) => {
        setResults({ q, ...r });
        setError(null);
      })
      .catch((e: Error) => e.name !== 'AbortError' && setError(e.message));
    return () => ctrl.abort();
  }, [q]);

  useEffect(() => {
    if (schoolId === null) return;
    let alive = true;
    fetchSchool(schoolId).then(
      (s) => alive && setSchool(s),
      () => {
        if (!alive) return;
        setSchoolId(null);
        try {
          localStorage.removeItem(SCHOOL_KEY);
        } catch {}
      },
    );
    return () => {
      alive = false;
    };
  }, [schoolId]);

  const pick = (s: SchoolCard) => {
    setSchoolId(s.id);
    setQuery('');
    setResults(null);
    if (s.province) onProvince(s.province);
    try {
      localStorage.setItem(SCHOOL_KEY, String(s.id));
    } catch {}
  };

  const clear = () => {
    setSchoolId(null);
    setSchool(null);
    try {
      localStorage.removeItem(SCHOOL_KEY);
    } catch {}
  };

  const showResults = query.trim().length >= 3;
  const stale = results?.q !== q;

  return (
    <div className="max-w-3xl">
      <form role="search" onSubmit={(e) => e.preventDefault()} autoComplete="off">
        <label htmlFor="school-search" className="label block">
          Nama sekolah atau NPSN
        </label>
        <input
          id="school-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Contoh: sman 8 jakarta"
          className="field mt-1.5 h-12"
        />
      </form>

      {showResults && (
        <div className="mt-3">
          {error ? (
            <EmptyState>Pencarian gagal. Coba lagi sebentar lagi.</EmptyState>
          ) : !results ? (
            <Skeleton className="h-24 w-full" />
          ) : results.items.length === 0 ? (
            <EmptyState>Sekolah tidak ketemu. Coba tulis nama lengkap atau NPSN.</EmptyState>
          ) : (
            <>
              <ul className={cx('divide-y divide-line border-y border-line transition-opacity', stale && 'opacity-50')}>
                {results.items.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => pick(s)}
                      className="flex w-full items-baseline justify-between gap-4 py-3 text-left hover:bg-sunken/60"
                    >
                      <span className="min-w-0">
                        <span className="block font-medium">{s.name}</span>
                        <span className="block text-[13px] text-muted">{place(s)}</span>
                      </span>
                      <span className="shrink-0 text-[13px] text-muted tabular-nums">NPSN {s.npsn}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {results.total > results.items.length && (
                <p className="mt-2 text-[13px] text-muted">
                  {formatInt(results.total)} sekolah cocok. Tambahkan nama kota supaya lebih sempit.
                </p>
              )}
            </>
          )}
        </div>
      )}

      {schoolId !== null && !showResults && (
        <div className="mt-8">
          {school && school.id === schoolId ? (
            <SchoolCardView school={school} onClear={clear} />
          ) : (
            <Skeleton className="h-56 w-full" />
          )}
        </div>
      )}
    </div>
  );
}

function SchoolCardView({ school, onClear }: { school: SchoolDetail; onClear: () => void }) {
  const year = school.quotas[0]?.year;
  const quotas = school.quotas.filter((q) => q.year === year);
  const totalQuota = quotas.reduce((n, q) => n + (q.quota ?? 0), 0);
  const totalStudents = quotas.reduce((n, q) => n + (q.students ?? 0), 0);
  const byMajor = quotas.length > 1 || (quotas[0]?.major ?? '') !== '';

  return (
    <article className="border-t-2 border-ink">
      <header className="flex items-start justify-between gap-4 border-b border-line py-5">
        <div className="min-w-0">
          <h3 className="text-base font-semibold tracking-[-0.015em] sm:text-lg">{school.name}</h3>
          <p className="text-[13px] text-muted">
            NPSN {school.npsn} · {place(school)}
          </p>
        </div>
        <button type="button" onClick={onClear} className="btn btn-ghost btn-sm shrink-0">
          Ganti
        </button>
      </header>

      <div className="py-5">
        <p className="label">Kuota siswa eligible SNBP {year ?? 2027}</p>
        {quotas.length ? (
          <>
            <p className="mt-2 flex items-baseline gap-2">
              <span className="text-[40px] leading-none font-semibold tracking-[-0.04em] sm:text-[56px]">{formatInt(totalQuota)}</span>
              <span className="text-sm sm:text-[15px] text-ink-2">siswa</span>
            </p>
            {!byMajor && (
              <p className="mt-2 text-sm sm:text-[15px] text-ink-2">
                {quotas[0].pct}% dari {formatInt(quotas[0].students)} siswa kelas 12
                {quotas[0].accreditation ? `, akreditasi sekolah ${quotas[0].accreditation}` : ''}.
              </p>
            )}
            {byMajor && (
              <table className="mt-4 w-full text-sm">
                <thead>
                  <tr className="text-left text-[13px] text-muted">
                    <th className="pb-2 font-normal">Jurusan</th>
                    <th className="pb-2 text-right font-normal">Akreditasi</th>
                    <th className="pb-2 text-right font-normal">Kelas 12</th>
                    <th className="pb-2 text-right font-normal">Kuota</th>
                  </tr>
                </thead>
                <tbody>
                  {quotas.map((q) => (
                    <tr key={q.major} className="border-t border-line">
                      <td className="py-2 pr-3">{q.major || 'Semua jurusan'}</td>
                      <td className="py-2 text-right text-ink-2">{q.accreditation || '–'}</td>
                      <td className="py-2 text-right tabular-nums">{formatInt(q.students)}</td>
                      <td className="py-2 text-right font-medium tabular-nums">
                        {formatInt(q.quota)} <span className="font-normal text-muted">({q.pct}%)</span>
                      </td>
                    </tr>
                  ))}
                  <tr className="border-t border-ink">
                    <td className="py-2 font-medium">Total</td>
                    <td />
                    <td className="py-2 text-right tabular-nums">{formatInt(totalStudents)}</td>
                    <td className="py-2 text-right font-semibold tabular-nums">{formatInt(totalQuota)}</td>
                  </tr>
                </tbody>
              </table>
            )}
            <p className="mt-4 text-[13px] leading-relaxed text-muted">
              Kuota dihitung dari akreditasi sekolah: A 40%, B 30%, selain itu 20% dari siswa kelas 12. Angka dari
              pengumuman SNPMB, diambil {formatIsoDate(quotas[0].fetchedAt)}. Sekolah yang memeringkat siswa untuk mengisi
              kuota ini.
            </p>
          </>
        ) : (
          <p className="mt-2">
            <NA>Belum ada data kuota sekolah ini.</NA>
          </p>
        )}
      </div>

      <div className="grid gap-6 border-t border-line py-5 sm:grid-cols-2">
        <div>
          <p className="label">PDSS 2026</p>
          {school.pdss ? (
            <p className="mt-1.5 text-sm sm:text-[15px]">
              {school.pdss.finalized === 1 ? 'Pengisian nilai selesai' : 'Pengisian nilai tidak tercatat selesai'}
              <span className="block text-[13px] text-muted">Status per {formatIsoDate(school.pdss.checkedAt)}</span>
            </p>
          ) : (
            <p className="mt-1.5">
              <NA />
            </p>
          )}
        </div>
        <div>
          <p className="label">Siswa diterima SNBP</p>
          <Reports reports={school.reports} />
        </div>
      </div>
    </article>
  );
}

const COVERAGE: Record<SchoolReport['coverage'], string | null> = {
  complete: null,
  partial: 'sebagian, tidak semua PTN',
  top_list_only: 'dari daftar sekolah teratas',
};
const CONFIDENCE: Record<SchoolReport['confidence'], string> = {
  official: 'data resmi',
  reported: 'dilaporkan sekolah atau media',
  unverified: 'belum ada sumber resmi',
};

function Reports({ reports }: { reports: SchoolReport[] }) {
  const totals = reports.filter((r) => r.rowKind === 'total');
  if (!totals.length)
    return (
      <p className="mt-1.5">
        <NA />
      </p>
    );
  return (
    <ul className="mt-1.5 space-y-2">
      {totals.slice(0, 3).map((r, i) => (
        <li key={i} className="text-sm sm:text-[15px]">
          <span className="font-medium">{formatInt(r.accepted)} siswa</span> <span className="text-ink-2">tahun {r.year}</span>
          <span className="block text-[13px] text-muted">
            {[CONFIDENCE[r.confidence], COVERAGE[r.coverage]].filter(Boolean).join(', ')}
            {r.sourceUrl && (
              <>
                {' · '}
                <SourceLink href={r.sourceUrl} />
              </>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}
