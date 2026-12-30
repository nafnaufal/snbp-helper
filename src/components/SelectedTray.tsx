'use client';

import type { Program } from '@/lib/types';
import { MAX_SELECTED, SERIES, orderLabel, uniShortOf } from '@/lib/program';
import { SeriesMark, cx } from './ui';

export function SelectedTray({
  selected,
  loading,
  onRemove,
  onMove,
}: {
  selected: Program[];
  loading: boolean;
  onRemove: (id: number) => void;
  onMove: (id: number, delta: number) => void;
}) {
  const slots = Array.from({ length: MAX_SELECTED }, (_, i) => selected[i] ?? null);

  return (
    <div className="sticky top-14 z-30 border-b border-line bg-paper/95 backdrop-blur-md" aria-live="polite">
      <div className="container-x flex items-center gap-4 py-2.5">
        <p className="hidden shrink-0 text-[13px] text-muted lg:block">
          Dipilih <span className="font-semibold text-ink">{selected.length}</span> dari {MAX_SELECTED}
        </p>

        <ol className="scroll-x -mx-1 flex min-w-0 flex-1 gap-2 px-1 py-0.5 sm:grid sm:grid-cols-3">
          {slots.map((p, idx) => {
            const s = SERIES[idx];
            if (!p) {
              return (
                <li
                  key={'empty-' + idx}
                  className="flex h-12 min-w-[10rem] items-center sm:min-w-0 rounded-md border border-dashed border-line-strong px-3 text-[13px] text-faint"
                >
                  {loading ? 'Memuat…' : `${orderLabel(idx)}: kosong`}
                </li>
              );
            }
            return (
              <li
                key={p.id}
                className="flex h-12 min-w-[13rem] items-center sm:min-w-0 gap-2.5 rounded-md border border-line bg-surface pr-1 pl-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
              >
                <SeriesMark s={s} size={9} />
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate text-[13px] font-semibold" title={`${p.name}, ${p.uni}`}>
                    {p.name}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {orderLabel(idx)} · {uniShortOf(p)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center">
                  {idx > 0 && (
                    <IconButton label={`Pindahkan ${p.name} ke kiri`} onClick={() => onMove(p.id, -1)}>
                      <path d="M8.5 3L4.5 7l4 4" />
                    </IconButton>
                  )}
                  <IconButton label={`Hapus ${p.name}`} onClick={() => onRemove(p.id)}>
                    <path d="M4 4l6 6M10 4l-6 6" />
                  </IconButton>
                </div>
              </li>
            );
          })}
        </ol>

        <a
          href="#bandingkan"
          aria-disabled={selected.length === 0}
          className={cx('btn btn-primary hidden shrink-0 md:inline-flex', selected.length === 0 && 'pointer-events-none opacity-40')}
        >
          Bandingkan
        </a>
      </div>
    </div>
  );
}

function IconButton({ children, label, onClick }: { children: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid size-8 place-items-center rounded text-muted transition-colors hover:bg-sunken hover:text-ink"
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        {children}
      </svg>
    </button>
  );
}
