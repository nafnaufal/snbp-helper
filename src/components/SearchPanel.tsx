'use client';

import { useEffect, useState } from 'react';
import type { ProgramCard } from '@/lib/types';
import { searchPrograms } from '@/lib/api';
import { useDebounced } from '@/lib/useMeta';
import { MAX_SELECTED, SERIES, isPtkinInference, uniDisplay } from '@/lib/program';
import { formatDegree, formatInt, formatRatio } from '@/lib/format';
import { Badge, EmptyState, SeriesMark, Skeleton, cx } from './ui';

const PAGE = 8;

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
            className="field h-14 rounded-lg pl-11 text-lg"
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

      <div className="mt-10 flex items-baseline justify-between gap-4 border-b border-line pb-3">
        <p className="text-[13px] text-muted" aria-live="polite">
          {results ? `${formatInt(total)} prodi` : 'Mencari…'}
        </p>
        <div className="hidden gap-0 text-[13px] text-muted sm:flex">
          <span className="w-32 text-right">Kursi 2026</span>
          <span className="w-32 text-right">Peminat per kursi</span>
          <span className="w-32" />
        </div>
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
              <li
                key={p.id}
                className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-4 sm:grid-cols-[1fr_8rem_8rem_8rem] sm:gap-x-0"
              >
                <div className="min-w-0 sm:pr-6">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    {isSelected && <SeriesMark s={SERIES[selIdx]} size={9} />}
                    <span className="font-semibold">{p.name}</span>
                    <span className="text-[13px] text-muted">{formatDegree(p.degree)}</span>
                    {isPtkinInference(p) && <Badge tone="warn">Belum ada data keikutsertaan 2027</Badge>}
                  </p>
                  <p className="mt-0.5 truncate text-sm text-ink-2">{uniDisplay(p)}</p>
                  <p className="text-[13px] text-muted">{[p.city, p.province].filter(Boolean).join(', ')}</p>
                </div>

                <div className="col-span-2 row-start-2 flex gap-8 sm:contents">
                  <Stat label="Kursi 2026" value={cap != null ? formatInt(cap) : null} />
                  <Stat
                    label="Peminat per kursi"
                    value={ratio ? formatRatio(ratio.value) : null}
                    sub={ratio && ratio.year !== 2026 ? String(ratio.year) : undefined}
                  />
                </div>

                <div className="col-start-2 row-start-1 justify-self-end sm:col-start-auto sm:row-start-auto">
                  <button
                    type="button"
                    onClick={() => onToggle(p.id)}
                    disabled={!isSelected && atLimit}
                    title={!isSelected && atLimit ? 'Maksimal tiga prodi' : undefined}
                    aria-pressed={isSelected}
                    className={cx('btn btn-sm w-24', isSelected ? 'btn-primary' : 'btn-secondary')}
                  >
                    {isSelected ? 'Dipilih' : 'Tambah'}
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

function Stat({ label, value, sub }: { label: string; value: string | null; sub?: string }) {
  return (
    <div className="sm:text-right">
      <p className="text-xs text-muted sm:hidden">{label}</p>
      {value ? (
        <p className="text-[15px] font-medium">
          {value}
          {sub && <span className="ml-1 text-xs font-normal text-muted">({sub})</span>}
        </p>
      ) : (
        <p className="na">Belum ada data</p>
      )}
    </div>
  );
}
