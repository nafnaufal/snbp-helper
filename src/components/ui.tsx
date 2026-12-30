import type { ReactNode } from 'react';
import type { SeriesStyle, Tone } from '@/lib/program';

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(' ');
}

export function SeriesMark({ s, size = 10, className }: { s: SeriesStyle; size?: number; className?: string }) {
  const h = size / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className={cx('shrink-0', className)}>
      {s.shape === 'circle' && <circle cx={h} cy={h} r={h} fill={s.color} />}
      {s.shape === 'square' && <rect width={size} height={size} rx={1} fill={s.color} />}
      {s.shape === 'diamond' && <polygon points={`${h},0 ${size},${h} ${h},${size} 0,${h}`} fill={s.color} />}
    </svg>
  );
}

const TONES: Record<Tone, string> = {
  ok: 'bg-ok-soft text-ok',
  warn: 'bg-warn-soft text-warn',
  danger: 'bg-danger-soft text-danger',
  neutral: 'bg-sunken text-ink-2',
};

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={cx('inline-flex items-center px-1.5 py-0.5 text-xs font-medium', TONES[tone])}>{children}</span>
  );
}

export function NA({ children = 'Belum ada data' }: { children?: ReactNode }) {
  return <span className="na">{children}</span>;
}

export function Section({
  id,
  index,
  title,
  desc,
  children,
  first,
}: {
  id: string;
  index?: number;
  title: string;
  desc?: ReactNode;
  children: ReactNode;
  first?: boolean;
}) {
  const num = index != null ? String(index).padStart(2, '0') : null;
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={first ? 'pt-10 pb-14 sm:pt-14 sm:pb-20' : 'border-t-2 border-ink pt-6 pb-14 sm:pt-8 sm:pb-20'}
    >
      <div className="grid-12 gap-y-8">
        {/* Mobile: nomor di kolom 1, judul dan deskripsi di kolom 2-4. Desktop: kolom kiri 3 dari 12. */}
        <header className="col-span-4 grid grid-cols-4 gap-x-5 sm:col-span-8 sm:grid-cols-8 sm:gap-x-6 lg:col-span-3 lg:block">
          {num && (
            <p className="col-span-1 pt-1 text-xs font-semibold sm:text-[13px] tabular-nums sm:pt-2 lg:pt-0" aria-hidden="true">
              {num}
            </p>
          )}
          <div className={cx('lg:sticky lg:top-32', num ? 'col-span-3 sm:col-span-7 lg:mt-6' : 'col-span-4 sm:col-span-8')}>
            <h2 id={`${id}-title`} className="text-[22px] leading-[1.1] font-semibold tracking-[-0.025em] sm:text-[32px] sm:leading-[1.05] sm:tracking-[-0.03em]">
              {title}
            </h2>
            {desc && <p className="mt-3 max-w-[40ch] text-sm sm:text-[15px] leading-relaxed text-muted">{desc}</p>}
          </div>
        </header>
        <div className="col-span-4 min-w-0 sm:col-span-8 lg:col-span-9">{children}</div>
      </div>
    </section>
  );
}

export function Chevron() {
  return (
    <svg className="chev shrink-0" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function Disclosure({
  summary,
  children,
  defaultOpen,
  className,
}: {
  summary: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}) {
  return (
    <details className={cx('disclosure', className)} open={defaultOpen}>
      <summary className="flex items-center justify-between gap-4 py-4 text-sm sm:text-[15px] font-medium select-none">
        <span>{summary}</span>
        <Chevron />
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="border-y border-line py-8 text-sm sm:text-[15px] text-muted">{children}</div>;
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx('animate-pulse rounded-md bg-sunken', className)} />;
}

export function LoadingBlock({ rows, label = 'Memuat data…' }: { rows: number; label?: string }) {
  return (
    <div role="status" aria-label={label} className="space-y-3">
      <p className="label">{label}</p>
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-14 w-full" />
      ))}
    </div>
  );
}

export function ErrorBox({ title, detail }: { title: string; detail?: string }) {
  return (
    <div className="border-l-4 border-danger py-1 pl-5 text-danger" role="alert">
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-sm">Coba muat ulang halaman.{detail ? ` (${detail})` : ''}</p>
    </div>
  );
}

export function SourceLink({ href, children = 'Sumber' }: { href: string | null | undefined; children?: ReactNode }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-[13px] text-muted underline decoration-line-strong underline-offset-2 hover:text-ink"
    >
      {children}
    </a>
  );
}
