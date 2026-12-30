'use client';

import { useEffect, useState } from 'react';
import type { ScheduleItem } from '@/lib/types';
import { useMeta } from '@/lib/useMeta';
import { formatDateRange, parseIsoDate } from '@/lib/format';
import { LoadingBlock, SourceLink, cx } from './ui';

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
type Status = 'past' | 'now' | 'next';

export function ScheduleSection() {
  const { meta } = useMeta();
  if (!meta) return <LoadingBlock rows={6} label="Memuat jadwal…" />;
  const source = meta.schedule.find((s) => s.source_url)?.source_url;
  return (
    <>
      <ScheduleList schedule={meta.schedule} />
      {source && (
        <p className="mt-4 text-[13px] text-muted">
          Jadwal dari <SourceLink href={source}>snpmb.id</SourceLink>. Bisa berubah, cek lagi menjelang tiap tahap.
        </p>
      )}
    </>
  );
}

function StatusMark({ status }: { status: Status | null }) {
  if (status === 'past')
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="text-faint">
        <circle cx="8" cy="8" r="7" fill="currentColor" />
        <path d="M5 8.2l2 2 4-4.2" fill="none" stroke="white" strokeWidth="1.6" />
      </svg>
    );
  if (status === 'now')
    return (
      <span className="relative block size-4" aria-hidden="true">
        <span className="absolute inset-0 animate-ping rounded-full bg-accent/30" />
        <span className="absolute inset-[3px] rounded-full bg-accent" />
      </span>
    );
  return <span className="block size-4 rounded-full border-[1.5px] border-line-strong" aria-hidden="true" />;
}

function ScheduleList({ schedule }: { schedule: ScheduleItem[] }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    const now = new Date();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tanggal hari ini hanya diketahui di peramban
    setToday(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
  }, []);

  // Catatan yang sama di banyak tahap cukup ditampilkan sekali di atas daftar.
  const noteCounts = new Map<string, number>();
  for (const it of schedule) if (it.note) noteCounts.set(it.note, (noteCounts.get(it.note) ?? 0) + 1);
  const [commonNote, commonCount] = [...noteCounts].sort((a, b) => b[1] - a[1])[0] ?? [null, 0];
  const sharedNote = commonCount > 2 ? commonNote : null;

  const statusOf = (item: ScheduleItem): Status | null => {
    if (!today) return null;
    const s = parseIsoDate(item.starts_on);
    const e = parseIsoDate(item.ends_on || item.starts_on);
    if (e < today) return 'past';
    if (s <= today) return 'now';
    return 'next';
  };

  const entries = schedule.map((item, idx) => ({ item, key: keyOf(item, idx), track: classify(item), status: statusOf(item) }));
  const visible = entries.filter((e) => filter === 'all' || e.track === filter || e.track === 'umum');
  const firstUpcoming = visible.find((e) => e.status === 'next')?.key;
  const pastCount = visible.filter((e) => e.status === 'past').length;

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
        {today && (
          <p className="text-[13px] text-muted">
            <span className="font-semibold text-ink">{pastCount}</span> dari {visible.length} tahap sudah lewat
          </p>
        )}
      </div>

      {sharedNote && <p className="mt-5 text-[13px] text-muted">{sharedNote}.</p>}

      <ol className="mt-4 divide-y divide-line border-y border-line">
        {visible.map(({ item, key, track, status }) => (
          <li
            key={key}
            className={cx(
              'grid grid-cols-[16px_1fr] gap-x-4 py-4 sm:grid-cols-[16px_12rem_1fr] sm:gap-x-6',
              status === 'past' && 'text-muted',
            )}
          >
            <span className="mt-0.5">
              <StatusMark status={status} />
            </span>
            <span className={cx('col-start-2 text-sm sm:col-start-auto', status === 'past' ? 'text-muted' : 'text-ink-2')}>
              {formatDateRange(item.starts_on, item.ends_on)}
            </span>
            <span className="col-start-2 sm:col-start-auto">
              <span className={cx('font-medium', status === 'past' && 'line-through decoration-1')}>
                {item.stage}
                {status === 'past' && <span className="sr-only"> (sudah lewat)</span>}
              </span>
              <span className="ml-2 text-[13px] text-muted">{TRACK_LABEL[track]}</span>
              {(status === 'now' || key === firstUpcoming) && (
                <span
                  className={cx(
                    'ml-2 rounded px-1.5 py-0.5 text-xs font-medium whitespace-nowrap',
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
          </li>
        ))}
      </ol>
    </div>
  );
}
