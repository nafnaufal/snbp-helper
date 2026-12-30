'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Program } from '@/lib/types';
import { fetchPrograms } from '@/lib/api';
import { useMeta } from '@/lib/useMeta';
import { DEFAULT_IDS, MAX_SELECTED } from '@/lib/program';
import { SelectedTray } from './SelectedTray';
import { SearchPanel } from './SearchPanel';
import { CompareTable } from './CompareTable';
import { TrendSection } from './TrendSection';
import { RuleChecker } from './RuleChecker';
import { SchoolLookup } from './SchoolLookup';
import { ErrorBox, LoadingBlock, Section } from './ui';

const PROVINCE_KEY = 'banding_snbp_school_province_v1';

function readIdsFromUrl(): number[] | null {
  const raw = new URLSearchParams(window.location.search).get('p');
  if (raw === null) return null;
  return raw
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);
}

export function Workbench() {
  const { meta, error: metaError } = useMeta();
  const [selectedIds, setSelectedIds] = useState<number[] | null>(null);
  const [selected, setSelected] = useState<Program[]>([]);
  const [loadingPrograms, setLoadingPrograms] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [schoolProvince, setSchoolProvinceState] = useState('');

  // Pilihan awal: dari URL kalau ada, kalau tidak pakai contoh.
  useEffect(() => {
    const fromUrl = readIdsFromUrl();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- URL dan localStorage hanya ada di peramban
    setSelectedIds([...new Set(fromUrl ?? DEFAULT_IDS)].slice(0, MAX_SELECTED));
    try {
      setSchoolProvinceState(localStorage.getItem(PROVINCE_KEY) ?? '');
    } catch {}
  }, []);

  // Ambil detail prodi yang dipilih dari API.
  useEffect(() => {
    if (selectedIds === null) return;
    let alive = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- status muat untuk request di bawah
    setLoadingPrograms(true);
    fetchPrograms(selectedIds)
      .then((items) => {
        if (!alive) return;
        setSelected(items);
        setError(null);
        // Buang id yang tidak ada di database (misalnya dari tautan lama).
        if (items.length !== selectedIds.length) setSelectedIds(items.map((p) => p.id));
      })
      .catch((e: Error) => alive && setError(e.message))
      .finally(() => alive && setLoadingPrograms(false));
    return () => {
      alive = false;
    };
  }, [selectedIds]);

  // Simpan pilihan di URL supaya perbandingan bisa dibagikan.
  useEffect(() => {
    if (selectedIds === null) return;
    const params = new URLSearchParams(window.location.search);
    params.delete('p');
    const rest = params.toString();
    const search = `?p=${selectedIds.join(',')}${rest ? '&' + rest : ''}`;
    window.history.replaceState(null, '', window.location.pathname + search + window.location.hash);
  }, [selectedIds]);

  const setSchoolProvince = useCallback((v: string) => {
    setSchoolProvinceState(v);
    try {
      localStorage.setItem(PROVINCE_KEY, v);
    } catch {}
  }, []);

  const toggle = useCallback((id: number) => {
    setSelectedIds((ids) => {
      const cur = ids ?? [];
      if (cur.includes(id)) return cur.filter((x) => x !== id);
      if (cur.length >= MAX_SELECTED) return cur;
      return [...cur, id];
    });
  }, []);

  const move = useCallback((id: number, delta: number) => {
    setSelectedIds((ids) => {
      const cur = ids ?? [];
      const i = cur.indexOf(id);
      const j = i + delta;
      if (i === -1 || j < 0 || j >= cur.length) return cur;
      const next = [...cur];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }, []);

  const failed = metaError || error;
  const firstLoad = selectedIds === null || (loadingPrograms && selected.length === 0 && selectedIds.length > 0);
  // Saat pilihan berubah, tampilkan urutan terbaru dari prodi yang sudah termuat.
  const ordered = (selectedIds ?? [])
    .map((id) => selected.find((p) => p.id === id))
    .filter((p): p is Program => Boolean(p));

  return (
    <>
      <SelectedTray selected={ordered} loading={firstLoad} onRemove={toggle} onMove={move} />
      <div className="container-x">
        {failed && (
          <div className="pt-10">
            <ErrorBox title="Data gagal dimuat." detail={failed} />
          </div>
        )}

        <Section first id="cari" index={1} title="Cari prodi" desc="Ketik nama prodi, kampus, atau kota. Singkatan seperti UI atau ITS juga bisa.">
          {meta ? (
            <SearchPanel
              provinces={meta.provinces}
              degrees={meta.degrees}
              selectedIds={selectedIds ?? []}
              onToggle={toggle}
            />
          ) : (
            <LoadingBlock rows={5} label="Memuat pencarian…" />
          )}
        </Section>

        <Section
          id="bandingkan"
          index={2}
          title="Bandingkan"
          desc="Kolom pertama dan kedua dihitung sebagai pilihan 1 dan 2 di SNBP. Kolom ketiga hanya pembanding."
        >
          {firstLoad ? <LoadingBlock rows={6} /> : <CompareTable selected={ordered} />}
        </Section>

        <Section id="tren" index={3} title="Tren 2021–2026" desc="Pergerakan angka tiap prodi dari tahun ke tahun.">
          {firstLoad || !meta ? (
            <LoadingBlock rows={6} />
          ) : (
            <TrendSection selected={ordered} coverage2026={meta.counts.coverage2026} />
          )}
        </Section>

        <Section
          id="sekolah"
          index={4}
          title="Kuota sekolah"
          desc="Berapa siswa dari sekolahmu yang bisa jadi siswa eligible SNBP 2027. Cari dengan nama sekolah atau NPSN."
        >
          <SchoolLookup onProvince={setSchoolProvince} />
        </Section>

        <Section
          id="aturan-provinsi"
          index={5}
          title="Aturan provinsi"
          desc="Kalau daftar dua prodi, minimal satu kampus harus di provinsi yang sama dengan sekolahmu. Kalau satu prodi, bebas."
        >
          {firstLoad || !meta ? (
            <LoadingBlock rows={3} />
          ) : (
            <RuleChecker
              selected={ordered}
              provinces={meta.schoolProvinces}
              school={schoolProvince}
              onSchool={setSchoolProvince}
            />
          )}
        </Section>
      </div>
    </>
  );
}
