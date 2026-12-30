'use client';

import { useEffect, useState } from 'react';
import type { ScheduleItem } from '@/lib/types';
import { useMeta } from '@/lib/useMeta';
import { formatDateRange, parseIsoDate } from '@/lib/format';
import { LoadingBlock, SourceLink, cx } from './ui';

const STORAGE_KEY = 'banding_snbp_schedule_v1';
type Track = 'snbp' | 'snbt' | 'umum';
type Filter = 'all' | 'snbp' | 'snbt';

function classify(item: ScheduleItem): Track {
  const t = `${item.stage ?? ''} ${item.note ?? ''}`.toLowerCase();
  const snbt = t.includes('utbk') || t.includes('snbt');
  const snbp =
    t.includes('snbp') ||
    t.includes('kuota') ||
    t.includes('pdss') ||
    (t.includes('sanggah') && !snbt) ||
    (t.includes('registrasi akun snpmb siswa') && !snbt);
  if (snbt && !snbp) return 'snbt';
  if (snbp && !snbt) return 'snbp';
  return 'umum';
}

const keyOf = (item: ScheduleItem, idx: number) => `${idx}|${item.stage ?? ''}|${item.starts_on ?? ''}`;
const TRACK_LABEL: Record<Track, string> = { snbp: 'SNBP', snbt: 'UTBK-SNBT', umum: '' };

export function ScheduleSection() {
  const { meta } = useMeta();
  if (!meta) return <LoadingBlock rows={6} label="Memuat jadwal…" />;
  const source = meta.schedule.find((s) => s.source_url)?.source_url;
  return (
    <>
      <ScheduleChecklist schedule={meta.schedule} />
      {source && (
        <p className="mt-4 text-[13px] text-muted">
          Jadwal dari <SourceLink href={source}>snpmb.id</SourceLink>. Bisa berubah, cek lagi menjelang tiap tahap.
        </p>
      )}
    </>
  );
}

function ScheduleChecklist({ schedule }: { schedule: ScheduleItem[] }) {
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<Filter>('all');
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    let saved: string[] = [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      if (Array.isArray(arr)) saved = arr.map(String);
    } catch {}
    const now = new Date();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state hanya ada di peramban (localStorage, tanggal hari ini)
    setChecked(new Set(saved));
    setToday(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
  }, []);

  const persist = (next: Set<string>) => {
    setChecked(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
    } catch {}
  };

  const toggle = (key: string) => {
    const next = new Set(checked);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    persist(next);
  };

  // Catatan yang sama di banyak tahap cukup ditampilkan sekali di atas daftar.
  const noteCounts = new Map<string, number>();
  for (const it of schedule) if (it.note) noteCounts.set(it.note, (noteCounts.get(it.note) ?? 0) + 1);
  const [commonNote, commonCount] = [...noteCounts].sort((a, b) => b[1] - a[1])[0] ?? [null, 0];
  const sharedNote = commonCount > 2 ? commonNote : null;

  const entries = schedule.map((item, idx) => ({ item, key: keyOf(item, idx), track: classify(item) }));
  const visible = entries.filter((e) => filter === 'all' || e.track === filter || e.track === 'umum');
  const done = entries.filter((e) => checked.has(e.key)).length;
  const pct = entries.length ? Math.round((done / entries.length) * 100) : 0;

  const statusOf = (item: ScheduleItem) => {
    if (!today) return null;
    const s = parseIsoDate(item.starts_on);
    const e = parseIsoDate(item.ends_on || item.starts_on);
    if (e < today) return 'past';
    if (s <= today) return 'now';
    return 'next';
  };
  const firstUpcoming = today ? visible.find((e) => statusOf(e.item) !== 'past')?.key : undefined;

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="segmented" role="group" aria-label="Saring jalur">
          {(
            [
              ['all', 'Semua'],
              ['snbp', 'SNBP'],
              ['snbt', 'UTBK-SNBT'],
            ] as [Filter, string][]
          ).map(([f, label]) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-[13px] text-muted">
          <span>
            <span className="font-semibold text-ink">{done}</span> dari {entries.length} selesai
          </span>
          <span className="h-1.5 w-24 overflow-hidden rounded-full bg-sunken" aria-hidden="true">
            <span className="block h-full rounded-full bg-ink transition-[width] duration-300" style={{ width: `${pct}%` }} />
          </span>
          {done > 0 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => persist(new Set())}>
              Reset
            </button>
          )}
        </div>
      </div>

      {sharedNote && <p className="mt-5 text-[13px] text-muted">{sharedNote}.</p>}

      <ol className="mt-4 divide-y divide-line border-y border-line">
        {visible.map(({ item, key, track }) => {
          const isDone = checked.has(key);
          const status = statusOf(item);
          const isNext = key === firstUpcoming;
          return (
            <li key={key}>
              <label
                className={cx(
                  'grid cursor-pointer grid-cols-[18px_1fr] gap-x-4 py-4 transition-colors sm:grid-cols-[18px_12rem_1fr] sm:gap-x-6',
                  status === 'past' && !isDone && 'text-muted',
                )}
              >
                <input type="checkbox" checked={isDone} onChange={() => toggle(key)} className="checkbox mt-0.5" />
                <span className="col-start-2 text-sm text-ink-2 sm:col-start-auto">
                  {formatDateRange(item.starts_on, item.ends_on)}
                </span>
                <span className="col-start-2 sm:col-start-auto">
                  <span className={cx('font-medium', isDone && 'text-muted line-through decoration-1')}>{item.stage}</span>
                  <span className="ml-2 text-[13px] text-muted">{TRACK_LABEL[track]}</span>
                  {isNext && (
                    <span
                      className={cx(
                        'ml-2 rounded px-1.5 py-0.5 text-xs font-medium',
                        status === 'now' ? 'bg-accent text-white' : 'bg-sunken text-ink',
                      )}
                    >
                      {status === 'now' ? 'Sedang berjalan' : 'Berikutnya'}
                    </span>
                  )}
                  {item.note && item.note !== sharedNote && (
                    <span className="mt-1 block text-[13px] leading-relaxed text-muted">{item.note}</span>
                  )}
                </span>
              </label>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
