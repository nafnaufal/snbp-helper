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

        <ol className="grid min-w-0 flex-1 grid-cols-3 gap-2">
          {slots.map((p, idx) => {
            const s = SERIES[idx];
            if (!p) {
              return (
                <li
                  key={'empty-' + idx}
                  className="flex h-12 min-w-0 items-center border border-dashed border-line-strong px-2.5 text-xs text-faint sm:px-3 sm:text-[13px]"
                >
                  <span className="truncate">
                    {loading ? 'Memuat…' : (
                      <>
                        <span className="sm:hidden">{idx < 2 ? `Pilihan ${idx + 1}` : 'Pembanding'}</span>
                        <span className="hidden sm:inline">{orderLabel(idx)}: kosong</span>
                      </>
                    )}
                  </span>
                </li>
              );
            }
            return (
              <li key={p.id} className="min-w-0 border border-line bg-surface">
                {/* HP: dua baris rapat (PTN + tombol, lalu nama prodi) */}
                <div className="grid h-12 grid-cols-[1fr_auto] grid-rows-2 items-center pl-2 sm:hidden">
                  <p className="flex min-w-0 items-center gap-1.5 text-xs font-semibold">
                    <SeriesMark s={s} size={7} />
                    <span className="truncate">{uniShortOf(p)}</span>
                  </p>
                  <IconButton small label={`Hapus ${p.name}`} onClick={() => onRemove(p.id)}>
                    <path d="M4 4l6 6M10 4l-6 6" />
                  </IconButton>
                  <p className="truncate text-[11px] text-muted" title={`${p.name}, ${p.uni}`}>
                    {p.name}
                  </p>
                  {idx > 0 ? (
                    <IconButton small label={`Pindahkan ${p.name} ke kiri`} onClick={() => onMove(p.id, -1)}>
                      <path d="M8.5 3L4.5 7l4 4" />
                    </IconButton>
                  ) : (
                    <span />
                  )}
                </div>

                {/* Tablet dan desktop */}
                <div className="hidden h-12 items-center gap-2.5 pr-1 pl-3 sm:flex">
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

function IconButton({
  children,
  label,
  onClick,
  small,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  small?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cx(
        'grid place-items-center text-muted transition-colors hover:bg-sunken hover:text-ink',
        small ? 'h-6 w-7' : 'size-8',
      )}
    >
      <svg
        width={small ? 12 : 14}
        height={small ? 12 : 14}
        viewBox="0 0 14 14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        {children}
      </svg>
    </button>
  );
}
