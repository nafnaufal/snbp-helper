'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Program } from '@/lib/types';
import { DEFAULT_IDS, MAX_SELECTED, searchKey, sortDegrees } from '@/lib/program';
import { SelectedTray } from './SelectedTray';
import { SearchPanel } from './SearchPanel';
import { CompareTable } from './CompareTable';
import { TrendSection } from './TrendSection';
import { RuleChecker } from './RuleChecker';
import { Section, Skeleton } from './ui';

function readIdsFromUrl(): number[] | null {
  const raw = new URLSearchParams(window.location.search).get('p');
  if (raw === null) return null;
  return raw
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);
}

export function Workbench({ coverage2026 }: { coverage2026: number }) {
  const [programs, setPrograms] = useState<Program[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch('/data.json')
      .then((r) => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json() as Promise<{ programs: Program[] }>;
      })
      .then((json) => {
        if (cancelled) return;
        const list = json.programs ?? [];
        const ids = new Set(list.map((p) => p.id));
        const fromUrl = readIdsFromUrl();
        const initial = (fromUrl ?? DEFAULT_IDS).filter((id) => ids.has(id));
        setPrograms(list);
        setSelectedIds([...new Set(initial)].slice(0, MAX_SELECTED));
      })
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, []);

  // Simpan pilihan di URL supaya perbandingan bisa dibagikan.
  useEffect(() => {
    if (!programs) return;
    const params = new URLSearchParams(window.location.search);
    params.delete('p');
    const rest = params.toString();
    const search = `?p=${selectedIds.join(',')}${rest ? '&' + rest : ''}`;
    window.history.replaceState(null, '', window.location.pathname + search + window.location.hash);
  }, [programs, selectedIds]);

  const byId = useMemo(() => new Map((programs ?? []).map((p) => [p.id, p])), [programs]);
  const keys = useMemo(() => (programs ?? []).map(searchKey), [programs]);
  const provinces = useMemo(
    () => [...new Set((programs ?? []).map((p) => p.province).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'id')),
    [programs],
  );
  const degrees = useMemo(() => sortDegrees([...new Set((programs ?? []).map((p) => p.degree).filter(Boolean))]), [programs]);
  const selected = useMemo(
    () => selectedIds.map((id) => byId.get(id)).filter((p): p is Program => Boolean(p)),
    [selectedIds, byId],
  );

  const toggle = useCallback((id: number) => {
    setSelectedIds((ids) => {
      if (ids.includes(id)) return ids.filter((x) => x !== id);
      if (ids.length >= MAX_SELECTED) return ids;
      return [...ids, id];
    });
  }, []);

  const move = useCallback((id: number, delta: number) => {
    setSelectedIds((ids) => {
      const i = ids.indexOf(id);
      const j = i + delta;
      if (i === -1 || j < 0 || j >= ids.length) return ids;
      const next = [...ids];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }, []);

  if (error) {
    return (
      <div className="container-x py-16">
        <div className="rounded-lg bg-danger-soft p-5 text-danger">
          <p className="font-semibold">Data prodi gagal dimuat.</p>
          <p className="mt-1 text-sm">Coba muat ulang halaman. ({error})</p>
        </div>
      </div>
    );
  }

  const loading = programs === null;

  return (
    <>
      <SelectedTray selected={selected} loading={loading} onRemove={toggle} onMove={move} />
      <div className="container-x">
        <Section first id="cari" title="Cari prodi" desc="Ketik nama prodi, kampus, atau kota. Singkatan seperti UI atau ITS juga bisa.">
          {loading ? (
            <LoadingBlock rows={5} />
          ) : (
            <SearchPanel
              programs={programs}
              keys={keys}
              provinces={provinces}
              degrees={degrees}
              selectedIds={selectedIds}
              onToggle={toggle}
            />
          )}
        </Section>

        <Section
          id="bandingkan"
          title="Bandingkan"
          desc="Kolom pertama dan kedua dihitung sebagai pilihan 1 dan 2 di SNBP. Kolom ketiga hanya pembanding."
        >
          {loading ? <LoadingBlock rows={6} /> : <CompareTable selected={selected} />}
        </Section>

        <Section id="tren" title="Tren 2021–2026" desc="Pergerakan angka tiap prodi dari tahun ke tahun.">
          {loading ? <LoadingBlock rows={6} /> : <TrendSection selected={selected} coverage2026={coverage2026} />}
        </Section>

        <Section
          id="aturan-provinsi"
          title="Aturan provinsi"
          desc="Kalau daftar dua prodi, minimal satu kampus harus di provinsi yang sama dengan sekolahmu. Kalau satu prodi, bebas."
        >
          {loading ? <LoadingBlock rows={3} /> : <RuleChecker selected={selected} provinces={provinces} />}
        </Section>
      </div>
    </>
  );
}

function LoadingBlock({ rows }: { rows: number }) {
  return (
    <div role="status" aria-label="Memuat data prodi" className="space-y-3">
      <p className="label">Memuat data prodi…</p>
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-14 w-full" />
      ))}
    </div>
  );
}
