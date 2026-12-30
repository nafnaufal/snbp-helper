'use client';

import { useEffect, useState } from 'react';
import type { Program } from '@/lib/types';
import { SERIES, uniShortOf } from '@/lib/program';
import { SeriesMark, cx } from './ui';

const STORAGE_KEY = 'banding_snbp_school_province_v1';

type Verdict = { tone: 'neutral' | 'ok' | 'danger'; title: string; body: React.ReactNode };

export function RuleChecker({ selected, provinces }: { selected: Program[]; provinces: string[] }) {
  const [school, setSchool] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- membaca pilihan tersimpan sekali saat mount
      if (saved && provinces.includes(saved)) setSchool(saved);
    } catch {}
  }, [provinces]);

  const update = (v: string) => {
    setSchool(v);
    try {
      localStorage.setItem(STORAGE_KEY, v);
    } catch {}
  };

  const [p1, p2] = [selected[0] ?? null, selected[1] ?? null];
  const verdict = judge(school, p1, p2);

  return (
    <div className="max-w-3xl">
      <label htmlFor="school-province" className="label block">
        Provinsi sekolahmu
      </label>
      <select
        id="school-province"
        className="select mt-1.5 sm:max-w-sm"
        value={school}
        onChange={(e) => update(e.target.value)}
      >
        <option value="">Pilih provinsi</option>
        {provinces.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>

      <div
        aria-live="polite"
        className={cx(
          'mt-6 rounded-lg p-5',
          verdict.tone === 'ok' && 'bg-ok-soft',
          verdict.tone === 'danger' && 'bg-danger-soft',
          verdict.tone === 'neutral' && 'bg-sunken',
        )}
      >
        <p
          className={cx(
            'text-lg font-semibold',
            verdict.tone === 'ok' && 'text-ok',
            verdict.tone === 'danger' && 'text-danger',
          )}
        >
          {verdict.title}
        </p>
        <p className="mt-1 text-[15px] text-ink-2">{verdict.body}</p>
      </div>

      <ul className="mt-6 divide-y divide-line border-y border-line">
        <ChoiceRow idx={0} p={p1} school={school} />
        <ChoiceRow idx={1} p={p2} school={school} />
      </ul>

      {selected.length > 2 && (
        <p className="mt-4 text-[13px] text-muted">
          SNBP hanya membolehkan dua pilihan, jadi {selected[2].name} tidak ikut dihitung. Geser ke kiri di bagian atas kalau mau
          menjadikannya pilihan 1 atau 2.
        </p>
      )}
    </div>
  );
}

function judge(school: string, p1: Program | null, p2: Program | null): Verdict {
  if (!school)
    return { tone: 'neutral', title: 'Pilih provinsi sekolahmu dulu', body: 'Hasilnya langsung muncul di sini.' };
  if (!p1) return { tone: 'neutral', title: 'Belum ada prodi', body: 'Tambahkan satu atau dua prodi dari pencarian.' };
  if (!p2)
    return {
      tone: 'ok',
      title: 'Memenuhi aturan',
      body: 'Kalau cuma daftar satu prodi, kampusnya boleh di provinsi mana saja.',
    };
  const m1 = p1.province === school;
  const m2 = p2.province === school;
  if (m1 && m2) return { tone: 'ok', title: 'Memenuhi aturan', body: `Kedua kampus ada di ${school}.` };
  if (m1 || m2) {
    const inside = m1 ? p1 : p2;
    return {
      tone: 'ok',
      title: 'Memenuhi aturan',
      body: `${uniShortOf(inside)} ada di ${school}, jadi pilihan satunya boleh di provinsi lain.`,
    };
  }
  return {
    tone: 'danger',
    title: 'Tidak memenuhi aturan',
    body: `Dua-duanya di luar ${school}. Ganti salah satu dengan kampus di ${school}, atau daftar satu prodi saja.`,
  };
}

function ChoiceRow({ idx, p, school }: { idx: number; p: Program | null; school: string }) {
  const s = SERIES[idx];
  const same = p && school ? p.province === school : null;
  return (
    <li className="flex items-center gap-4 py-3.5">
      <span className="w-20 shrink-0 text-[13px] text-muted">Pilihan {idx + 1}</span>
      {p ? (
        <>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 font-medium">
              <SeriesMark s={s} size={8} />
              <span className="truncate">
                {p.name}, {uniShortOf(p)}
              </span>
            </p>
            <p className="text-[13px] text-muted">{p.province}</p>
          </div>
          {same !== null && (
            <span className={cx('shrink-0 text-[13px] font-medium', same ? 'text-ok' : 'text-muted')}>
              {same ? 'Satu provinsi' : 'Provinsi lain'}
            </span>
          )}
        </>
      ) : (
        <span className="text-faint">Belum diisi</span>
      )}
    </li>
  );
}
