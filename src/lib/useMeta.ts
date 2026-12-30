'use client';

import { useEffect, useState } from 'react';
import { fetchMeta } from './api';
import type { Meta } from './types';

/** Ringkasan situs dari /api/meta. Semua komponen berbagi satu request. */
export function useMeta() {
  const [meta, setMeta] = useState<Meta | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    fetchMeta().then(
      (m) => alive && setMeta(m),
      (e: Error) => alive && setError(e.message),
    );
    return () => {
      alive = false;
    };
  }, []);
  return { meta, error };
}

/** Debounce nilai yang sering berubah (ketikan di kotak cari). */
export function useDebounced<T>(value: T, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}
