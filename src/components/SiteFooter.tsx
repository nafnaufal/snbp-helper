'use client';

import { useMeta } from '@/lib/useMeta';
import { formatIsoDate } from '@/lib/format';

export function SiteFooter() {
  const { meta } = useMeta();
  return (
    <footer className="bg-tint">
      <div className="container-x flex flex-col gap-3 py-10 text-[13px] text-muted sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 font-semibold text-ink">
          <span className="size-2.5 rounded-[2px] bg-accent" aria-hidden="true" />
          Banding Prodi SNBP
        </p>
        <p>
          Bukan situs resmi SNPMB atau PTN. Cek{' '}
          <a href="https://snpmb.id" className="text-ink underline underline-offset-2 hover:text-accent">
            snpmb.id
          </a>{' '}
          sebelum mendaftar.{meta && ` Data per ${formatIsoDate(meta.dataDate)}.`}
        </p>
      </div>
    </footer>
  );
}
