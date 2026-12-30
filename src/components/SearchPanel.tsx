'use client';

import { useDeferredValue, useMemo, useState } from 'react';
import type { Program } from '@/lib/types';
import { MAX_SELECTED, SERIES, capacity2026, isPtkinInference, latestRatio, uniDisplay } from '@/lib/program';
import { formatDegree, formatInt, formatRatio } from '@/lib/format';
import { Badge, EmptyState, SeriesMark, cx } from './ui';

const PAGE = 8;

export function SearchPanel({
  programs,
  keys,
  provinces,
  degrees,
  selectedIds,
  onToggle,
}: {
  programs: Program[];
  keys: string[];
  provinces: string[];
  degrees: string[];
  selectedIds: number[];
  onToggle: (id: number) => void;
}) {
  const [query, setQuery] = useState('');
  const [degree, setDegree] = useState('');
  const [province, setProvince] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const deferredQuery = useDeferredValue(query);

  const matches = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/) : [];
    const out: Program[] = [];
    for (let i = 0; i < programs.length; i++) {
      const p = programs[i];
      if (degree && p.degree !== degree) continue;
      if (province && p.province !== province) continue;
      if (tokens.length && !tokens.every((t) => keys[i].includes(t))) continue;
      out.push(p);
    }
    if (q) {
      // Utamakan nama yang diawali kata kunci, lalu singkatan PTN yang persis sama.
      out.sort((a, b) => {
        const an = a.name.toLowerCase().startsWith(q) ? 0 : 1;
        const bn = b.name.toLowerCase().startsWith(q) ? 0 : 1;
        if (an !== bn) return an - bn;
        const as = (a.uniShort || '').toLowerCase() === q ? 0 : 1;
        const bs = (b.uniShort || '').toLowerCase() === q ? 0 : 1;
        if (as !== bs) return as - bs;
        return a.name.localeCompare(b.name, 'id');
      });
    }
    return out;
  }, [programs, keys, deferredQuery, degree, province]);

  const shown = matches.slice(0, limit);
  const atLimit = selectedIds.length >= MAX_SELECTED;
  const hasFilters = query || degree || province;

  const reset = () => {
    setQuery('');
    setDegree('');
    setProvince('');
    setLimit(PAGE);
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
              setLimit(PAGE);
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
                setLimit(PAGE);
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
                setLimit(PAGE);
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
          {formatInt(matches.length)} prodi
        </p>
        <div className="hidden gap-0 text-[13px] text-muted sm:flex">
          <span className="w-32 text-right">Kursi 2026</span>
          <span className="w-32 text-right">Peminat per kursi</span>
          <span className="w-32" />
        </div>
      </div>

      {matches.length === 0 ? (
        <div className="mt-4">
          <EmptyState>Tidak ketemu. Coba kata lain atau hapus filter.</EmptyState>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {shown.map((p) => {
            const selIdx = selectedIds.indexOf(p.id);
            const isSelected = selIdx !== -1;
            const cap = capacity2026(p);
            const ratio = latestRatio(p);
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

      {matches.length > shown.length && (
        <div className="mt-6 flex justify-center">
          <button type="button" className="btn btn-secondary" onClick={() => setLimit((l) => l + PAGE)}>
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
