import type { Meta, Program, ProgramCard, SchoolCard, SchoolDetail } from './types';

// Saat `next dev`, API dilayani `wrangler dev` di port 8787. Di produksi API ada di domain yang sama.
const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ?? (process.env.NODE_ENV === 'development' ? 'http://localhost:8787' : '');

export class ApiError extends Error {}

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(API_BASE + path, { signal });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(body?.error ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

const qs = (params: Record<string, string | number | undefined>) => {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') s.set(k, String(v));
  const str = s.toString();
  return str ? '?' + str : '';
};

let metaPromise: Promise<Meta> | null = null;
export function fetchMeta() {
  metaPromise ??= get<Meta>('/api/meta').catch((e) => {
    metaPromise = null;
    throw e;
  });
  return metaPromise;
}

export function searchPrograms(
  params: { q?: string; degree?: string; province?: string; offset?: number; limit?: number },
  signal?: AbortSignal,
) {
  return get<{ total: number; items: ProgramCard[] }>('/api/programs' + qs(params), signal);
}

const programCache = new Map<number, Program>();
export async function fetchPrograms(ids: number[]): Promise<Program[]> {
  const missing = ids.filter((id) => !programCache.has(id));
  if (missing.length) {
    const { items } = await get<{ items: Program[] }>('/api/programs/detail' + qs({ ids: missing.join(',') }));
    for (const p of items) programCache.set(p.id, p);
  }
  return ids.map((id) => programCache.get(id)).filter((p): p is Program => Boolean(p));
}

export function searchSchools(params: { q: string; province?: string }, signal?: AbortSignal) {
  return get<{ total: number; items: SchoolCard[] }>('/api/schools' + qs(params), signal);
}

export function fetchSchool(id: number) {
  return get<SchoolDetail>(`/api/schools/${id}`);
}
