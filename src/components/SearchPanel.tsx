'use client';

import { useEffect, useState } from 'react';
import type { ProgramCard } from '@/lib/types';
import { searchPrograms } from '@/lib/api';
import { useDebounced } from '@/lib/useMeta';
import { MAX_SELECTED, SERIES, isPtkinInference, uniDisplay, uniShortOf } from '@/lib/program';
import { formatDegree, formatInt, formatRatio } from '@/lib/format';
import { Badge, EmptyState, SeriesMark, Skeleton, cx } from './ui';

const PAGE = 8;
// Kolom tabel hasil: prodi | kursi 2026 | peminat per kursi | tombol. Header dan baris memakai grid yang sama.
const ROW = 'grid grid-cols-[1fr_3.25rem_4rem_2.25rem] gap-x-3 sm:grid-cols-[1fr_8rem_8rem_8rem] sm:gap-x-0';

interface Results {
  key: string;
  total: number;
  items: ProgramCard[];
}

export function SearchPanel({
  provinces,
  degrees,
  selectedIds,
  onToggle,
}: {
  provinces: string[];
  degrees: string[];
  selectedIds: number[];
  onToggle: (id: number) => void;
}) {
  const [query, setQuery] = useState('');
  const [degree, setDegree] = useState('');
  const [province, setProvince] = useState('');
  const [results, setResults] = useState<Results | null>(null);
  const [error, setError] = useState<string | null>(null);
  const q = useDebounced(query.trim(), 200);
  const key = `${q}|${degree}|${province}`;

  // Halaman pertama setiap kali kata kunci atau filter berubah.
  useEffect(() => {
    const ctrl = new AbortController();
    searchPrograms({ q, degree, province, limit: PAGE }, ctrl.signal)
      .then((r) => {
        setResults({ key, ...r });
        setError(null);
      })
      .catch((e: Error) => e.name !== 'AbortError' && setError(e.message));
    return () => ctrl.abort();
  }, [key, q, degree, province]);

  const loadMore = () => {
    if (!results) return;
    searchPrograms({ q, degree, province, limit: PAGE, offset: results.items.length }).then(
      (r) => {
        setResults((cur) => (cur && cur.key === key ? { ...cur, items: [...cur.items, ...r.items] } : cur));
      },
      (e: Error) => setError(e.message),
    );
  };

  const stale = !results || results.key !== key;
  const matches = results?.items ?? [];
  const total = results?.total ?? 0;
  const shown = matches;
  const atLimit = selectedIds.length >= MAX_SELECTED;
  const hasFilters = query || degree || province;

  const reset = () => {
    setQuery('');
    setDegree('');
    setProvince('');
  };

  return (
    <div>
      <form role="search" onSubmit={(e) => e.preventDefault()} autoComplete="off">
        <label htmlFor="search-input" className="sr-only">
          Cari prodi atau kampus
        </label>
        <div className="relative">
          <svg
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="2" />
            <path d="M15.5 15.5L21 21" stroke="currentColor" strokeWidth="2" />
          </svg>
          <input
            id="search-input"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
                      }}
            placeholder="Contoh: kedokteran ui"
            className="field h-12 pl-11 sm:h-14 sm:text-lg"
          />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-[11rem_1fr_auto]">
          <div>
            <label htmlFor="filter-degree" className="label">
              Jenjang
            </label>
            <select
              id="filter-degree"
              className="select mt-1.5"
              value={degree}
              onChange={(e) => {
                setDegree(e.target.value);
                          }}
            >
              <option value="">Semua</option>
              {degrees.map((d) => (
                <option key={d} value={d}>
                  {formatDegree(d)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="filter-province" className="label">
              Provinsi kampus
            </label>
            <select
              id="filter-province"
              className="select mt-1.5"
              value={province}
              onChange={(e) => {
                setProvince(e.target.value);
                          }}
            >
              <option value="">Semua provinsi</option>
              {provinces.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          {hasFilters && (
            <div className="col-span-2 flex items-end sm:col-span-1">
              <button type="button" onClick={reset} className="btn btn-ghost h-11 w-full sm:w-auto">
                Hapus filter
              </button>
            </div>
          )}
        </div>
      </form>

      <div className={cx(ROW, 'mt-10 items-end border-b border-ink pb-2 text-xs leading-tight text-muted sm:text-[13px]')}>
        <p aria-live="polite">{results ? `${formatInt(total)} prodi` : 'Mencari…'}</p>
        <p className="text-right">
          Kursi<span className="sm:hidden">
            <br />
          </span>{' '}
          2026
        </p>
        <p className="text-right">
          Peminat<span className="sm:hidden">
            <br />
          </span>{' '}
          per kursi
        </p>
        <span />
      </div>

      {error ? (
        <div className="mt-4">
          <EmptyState>Pencarian gagal. Coba lagi sebentar lagi.</EmptyState>
        </div>
      ) : !results ? (
        <div className="mt-4 space-y-3" role="status" aria-label="Mencari">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : matches.length === 0 ? (
        <div className="mt-4">
          <EmptyState>Tidak ketemu. Coba kata lain atau hapus filter.</EmptyState>
        </div>
      ) : (
        <ul className={cx('divide-y divide-line transition-opacity', stale && 'opacity-50')}>
          {shown.map((p) => {
            const selIdx = selectedIds.indexOf(p.id);
            const isSelected = selIdx !== -1;
            const cap = p.cap2026;
            const ratio = p.ratio != null && p.ratioYear != null ? { value: p.ratio, year: p.ratioYear } : null;
            return (
              <li key={p.id} className={cx(ROW, 'items-start py-4 sm:items-center')}>
                <div className="min-w-0 sm:pr-6">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 leading-snug">
                    {isSelected && <SeriesMark s={SERIES[selIdx]} size={9} />}
                    <span className="font-semibold">{p.name}</span>
                    <span className="text-[13px] text-muted">{formatDegree(p.degree)}</span>
                    {isPtkinInference(p) && <Badge tone="warn">Belum ada data keikutsertaan 2027</Badge>}
                  </p>
                  <p className="mt-0.5 text-sm text-ink-2 sm:truncate">{uniDisplay(p)}</p>
                  <p className="text-[13px] text-muted">{[p.city, p.province].filter(Boolean).join(', ')}</p>
                </div>

                <Stat value={cap != null ? formatInt(cap) : null} />
                <Stat value={ratio ? formatRatio(ratio.value) : null} sub={ratio && ratio.year !== 2026 ? String(ratio.year) : undefined} />

                <div className="justify-self-end">
                  <button
                    type="button"
                    onClick={() => onToggle(p.id)}
                    disabled={!isSelected && atLimit}
                    title={!isSelected && atLimit ? 'Maksimal tiga prodi' : undefined}
                    aria-pressed={isSelected}
                    aria-label={`${isSelected ? 'Hapus' : 'Tambah'} ${p.name}, ${uniShortOf(p)}`}
                    className={cx(
                      'btn btn-sm size-9 px-0 sm:size-auto sm:h-8 sm:w-24 sm:px-3',
                      isSelected ? 'btn-primary' : 'btn-secondary',
                    )}
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className="sm:hidden">
                      {isSelected ? <path d="M2.5 7.5l3 3 6-7" /> : <path d="M7 2v10M2 7h10" />}
                    </svg>
                    <span className="hidden sm:inline">{isSelected ? 'Dipilih' : 'Tambah'}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {!error && !stale && total > shown.length && (
        <div className="mt-6 flex justify-center">
          <button type="button" className="btn btn-secondary" onClick={loadMore}>
            Tampilkan lebih banyak
          </button>
        </div>
      )}
      {atLimit && (
        <p className="mt-4 text-[13px] text-muted">Sudah tiga prodi. Hapus satu di bagian atas kalau mau ganti.</p>
      )}
    </div>
  );
}

function Stat({ value, sub }: { value: string | null; sub?: string }) {
  return (
    <div className="text-right">
      {value ? (
        <p className="text-sm sm:text-[15px] leading-snug font-medium">
          {value}
          {sub && <span className="block text-[11px] font-normal text-muted sm:ml-1 sm:inline sm:text-xs">({sub})</span>}
        </p>
      ) : (
        <p className="na">
          <span className="sm:hidden" aria-hidden="true">
            –
          </span>
          <span className="sr-only sm:not-sr-only">Belum ada data</span>
        </p>
      )}
    </div>
  );
}
