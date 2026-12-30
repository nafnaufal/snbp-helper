// Worker Banding Prodi SNBP.
// /api/* dijawab dari D1; semua path lain diteruskan ke static assets (hasil `next build` di ./out).

interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  /** "off" mematikan cache edge. Diisi dari .dev.vars saat wrangler dev. */
  API_CACHE?: string;
}

const CACHE_SECONDS = 600;
const MAX_IDS = 3;

class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

// ------------------------------------------------------------------ util

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': status === 200 ? `public, max-age=${CACHE_SECONDS}` : 'no-store',
    },
  });
}

function withCors(res: Response, origin: string | null) {
  // Hanya untuk pengembangan lokal (next dev di port lain).
  if (!origin || !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return res;
  const r = new Response(res.body, res);
  r.headers.set('access-control-allow-origin', origin);
  r.headers.set('vary', 'origin');
  return r;
}

function intParam(url: URL, name: string, def: number, min: number, max: number) {
  const v = Number(url.searchParams.get(name));
  if (!Number.isFinite(v) || url.searchParams.get(name) === null) return def;
  return Math.min(max, Math.max(min, Math.trunc(v)));
}

function tokenize(raw: string) {
  return raw
    .toLowerCase()
    .replace(/&/g, ' dan ')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .slice(0, 8);
}

/** Ubah ketikan bebas jadi query FTS5 aman: tiap kata jadi prefix, semua kata wajib ada. */
function ftsQuery(raw: string) {
  const tokens = tokenize(raw);
  return tokens.length ? tokens.map((t) => `"${t}"*`).join(' ') : null;
}

const placeholders = (n: number) => Array.from({ length: n }, () => '?').join(', ');

// ------------------------------------------------------------------ handlers

async function getMeta(env: Env) {
  const [meta, schedule, documents, stats] = await env.DB.batch([
    env.DB.prepare(`SELECT value FROM site_meta WHERE key = 'meta'`),
    env.DB.prepare(
      `SELECT stage, pathway, starts_on, ends_on, note, source_url FROM schedule_events ORDER BY starts_on, id`,
    ),
    env.DB.prepare(`SELECT title, kind, year, url FROM documents ORDER BY id`),
    env.DB.prepare(
      `SELECT year, pathway, dimension, dimension_key, applicants, accepted, eligible, source_url
         FROM aggregate_stats WHERE dimension IN ('total', 'pilihan') ORDER BY year, dimension, id`,
    ),
  ]);
  const base = JSON.parse((meta.results[0] as { value: string }).value);
  return { ...base, schedule: schedule.results, documents: documents.results, nationalStats: stats.results };
}

const CARD_COLUMNS = `c.id, c.name, c.degree, c.uni_name AS uni, c.uni_short AS uniShort, c.city, c.province,
  c.uni_status AS uniStatus, c.cap_2026 AS cap2026, c.ratio_latest AS ratio, c.ratio_year AS ratioYear`;

async function searchPrograms(env: Env, url: URL) {
  const q = (url.searchParams.get('q') ?? '').trim();
  const degree = url.searchParams.get('degree') ?? '';
  const province = url.searchParams.get('province') ?? '';
  const limit = intParam(url, 'limit', 8, 1, 50);
  const offset = intParam(url, 'offset', 0, 0, 10_000);

  const where: string[] = [];
  const params: unknown[] = [];
  const match = ftsQuery(q);
  if (degree) {
    where.push('c.degree = ?');
    params.push(degree);
  }
  if (province) {
    where.push('c.province = ?');
    params.push(province);
  }

  let from = 'program_card c';
  let order = 'c.name, c.uni_name';
  const orderParams: unknown[] = [];
  if (match) {
    from = 'program_fts f JOIN program_card c ON c.id = f.rowid';
    where.unshift('program_fts MATCH ?');
    params.unshift(match);
    // Urutan: singkatan PTN persis sama dengan salah satu kata ("ui" -> UI, bukan UIN),
    // lalu nama yang diawali kata kunci, lalu relevansi.
    const tokens = tokenize(q);
    order = `(LOWER(c.uni_short) IN (${placeholders(tokens.length)})) DESC, (LOWER(c.name) LIKE ?) DESC,
             bm25(program_fts, 10.0, 4.0, 1.0), c.name`;
    orderParams.push(...tokens, q.toLowerCase() + '%');
  }
  const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

  // Tanpa kata kunci, total diambil dari tabel jumlah (1 baris) alih-alih COUNT(*) seluruh tabel.
  const countStmt = match
    ? env.DB.prepare(`SELECT COUNT(*) AS n FROM ${from} ${whereSql}`).bind(...params)
    : env.DB.prepare(`SELECT COALESCE(MAX(n), 0) AS n FROM program_facets WHERE degree = ? AND province = ?`).bind(
        degree,
        province,
      );
  const [rows, total] = await env.DB.batch([
    env.DB.prepare(`SELECT ${CARD_COLUMNS} FROM ${from} ${whereSql} ORDER BY ${order} LIMIT ? OFFSET ?`).bind(
      ...params,
      ...orderParams,
      limit,
      offset,
    ),
    countStmt,
  ]);
  return { total: (total.results[0] as { n: number }).n, items: rows.results };
}

interface CardRow {
  id: number;
  name: string;
  degree: string;
  code: string | null;
  university_id: number;
  uni: string;
  uniShort: string | null;
  kind: string;
  uniStatus: string;
  city: string | null;
  province: string | null;
  group: string | null;
  portfolio: number;
}

async function programDetails(env: Env, url: URL) {
  const ids = [
    ...new Set(
      (url.searchParams.get('ids') ?? '')
        .split(',')
        .map((s) => Number(s))
        .filter((n) => Number.isInteger(n) && n > 0),
    ),
  ].slice(0, MAX_IDS);
  if (!ids.length) return { items: [] };
  const ph = placeholders(ids.length);

  const [cards, hist, subjects, accred, ukt, reqs] = await env.DB.batch([
    env.DB.prepare(
      `SELECT id, name, degree, code, university_id, uni_name AS uni, uni_short AS uniShort, uni_kind AS kind,
              uni_status AS uniStatus, city, province, group_name AS "group", is_portfolio AS portfolio
         FROM program_card WHERE id IN (${ph})`,
    ).bind(...ids),
    env.DB.prepare(
      `SELECT study_program_id AS pid, year, pathway, capacity, applicants, accepted, caveat_flags AS caveat
         FROM program_offerings WHERE study_program_id IN (${ph}) ORDER BY year`,
    ).bind(...ids),
    env.DB.prepare(
      `SELECT p.id AS pid, ss.curriculum, s.name
         FROM study_programs p
         JOIN supporting_subjects ss ON ss.program_group_id = p.program_group_id
         JOIN subjects s ON s.id = ss.subject_id
        WHERE p.id IN (${ph}) ORDER BY ss.rowid`,
    ).bind(...ids),
    env.DB.prepare(
      `SELECT entity_kind AS kind, entity_id AS eid, grade, decree_no AS decree, valid_until AS validUntil,
              verification_status AS status
         FROM accreditations
        WHERE (entity_kind = 'study_program' AND entity_id IN (${ph}))
           OR (entity_kind = 'university' AND entity_id IN (SELECT university_id FROM study_programs WHERE id IN (${ph})))
        ORDER BY year DESC, id DESC`,
    ).bind(...ids, ...ids),
    env.DB.prepare(
      `SELECT study_program_id AS pid, academic_year AS year, pathway, group_no AS groupNo, group_kind AS groupKind,
              amount_idr AS amount, ipi_min_idr AS ipiMin, ipi_max_idr AS ipiMax, source_url AS sourceUrl
         FROM tuition_fees WHERE study_program_id IN (${ph}) ORDER BY pathway, academic_year DESC, group_no`,
    ).bind(...ids),
    env.DB.prepare(
      `SELECT study_program_id AS pid, kind, description, pathway, source_url AS sourceUrl
         FROM special_requirements WHERE study_program_id IN (${ph}) ORDER BY id`,
    ).bind(...ids),
  ]);

  const byPid = <T extends { pid: number }>(rows: T[]) => {
    const m = new Map<number, Omit<T, 'pid'>[]>();
    for (const { pid, ...rest } of rows) {
      if (!m.has(pid)) m.set(pid, []);
      m.get(pid)!.push(rest);
    }
    return m;
  };
  const histBy = byPid(hist.results as { pid: number; year: number; pathway: string; capacity: number | null; applicants: number | null; accepted: number | null; caveat: string | null }[]);
  const subjBy = byPid(subjects.results as { pid: number; curriculum: string; name: string }[]);
  const uktBy = byPid(ukt.results as { pid: number }[]);
  const reqBy = byPid(reqs.results as { pid: number }[]);
  type Accred = { kind: string; eid: number; grade: string | null; decree: string | null; validUntil: string | null; status: string | null };
  const accredRows = accred.results as Accred[];
  const pickAccred = (kind: string, id: number) => {
    const a = accredRows.find((r) => r.kind === kind && r.eid === id);
    return a ? { grade: a.grade, decree: a.decree, validUntil: a.validUntil, status: a.status } : null;
  };

  const cardBy = new Map((cards.results as unknown as CardRow[]).map((c) => [c.id, c]));
  const items = ids
    .map((id) => cardBy.get(id))
    .filter((c): c is CardRow => Boolean(c))
    .map(({ university_id, ...c }) => {
      const subjectsByCurriculum: Record<string, string[]> = {};
      for (const s of subjBy.get(c.id) ?? []) (subjectsByCurriculum[s.curriculum] ??= []).push(s.name);
      return {
        ...c,
        accred: pickAccred('university', university_id),
        progAccred: pickAccred('study_program', c.id),
        subjects: subjectsByCurriculum,
        ukt: uktBy.get(c.id) ?? [],
        reqs: reqBy.get(c.id) ?? [],
        hist: (histBy.get(c.id) ?? []).map((h) => [h.year, h.pathway, h.capacity, h.applicants, h.accepted, h.caveat ?? '']),
      };
    });
  return { items };
}

async function searchSchools(env: Env, url: URL) {
  const match = ftsQuery(url.searchParams.get('q') ?? '');
  const province = url.searchParams.get('province') ?? '';
  const limit = intParam(url, 'limit', 8, 1, 30);
  if (!match) return { total: 0, items: [] };

  const where = ['school_fts MATCH ?'];
  const params: unknown[] = [match];
  if (province) {
    where.push('pr.name = ?');
    params.push(province);
  }
  const from = `school_fts f
    JOIN schools s ON s.id = f.rowid
    LEFT JOIN regencies r ON r.id = s.regency_id
    LEFT JOIN provinces pr ON pr.id = s.province_id`;
  const [rows, total] = await env.DB.batch([
    env.DB.prepare(
      `SELECT s.id, s.npsn, COALESCE(NULLIF(TRIM(s.display_name), ''), s.name) AS name, s.form, r.name AS regency, pr.name AS province
         FROM ${from} WHERE ${where.join(' AND ')}
        ORDER BY (s.npsn = ?) DESC, bm25(school_fts, 10.0, 10.0, 2.0), s.name LIMIT ?`,
    ).bind(...params, (url.searchParams.get('q') ?? '').trim(), limit),
    env.DB.prepare(`SELECT COUNT(*) AS n FROM ${from} WHERE ${where.join(' AND ')}`).bind(...params),
  ]);
  return { total: (total.results[0] as { n: number }).n, items: rows.results };
}

async function schoolDetail(env: Env, id: number) {
  const [school, quotas, pdss, reports] = await env.DB.batch([
    env.DB.prepare(
      `SELECT s.id, s.npsn, COALESCE(NULLIF(TRIM(s.display_name), ''), s.name) AS name, s.form, s.status,
              r.name AS regency, pr.name AS province
         FROM schools s
         LEFT JOIN regencies r ON r.id = s.regency_id
         LEFT JOIN provinces pr ON pr.id = s.province_id
        WHERE s.id = ?`,
    ).bind(id),
    env.DB.prepare(
      `SELECT year, major, accreditation, grade12_students AS students, quota_pct AS pct,
              erapor_bonus_pct AS bonusPct, quota_students AS quota, snapshot, SUBSTR(fetched_at, 1, 10) AS fetchedAt
         FROM school_quotas WHERE school_id = ? ORDER BY year DESC, major`,
    ).bind(id),
    env.DB.prepare(
      `SELECT year, finalized, fill_method AS fillMethod, SUBSTR(checked_at, 1, 10) AS checkedAt
         FROM school_pdss_status WHERE school_id = ? ORDER BY year DESC, checked_at DESC LIMIT 1`,
    ).bind(id),
    env.DB.prepare(
      `SELECT a.year, a.pathway, a.accepted_count AS accepted, a.coverage, a.confidence, a.row_kind AS rowKind,
              a.note, a.source_url AS sourceUrl, u.short_name AS uniShort, u.name AS uni
         FROM school_acceptance_reports a
         LEFT JOIN universities u ON u.id = a.university_id
        WHERE a.school_id = ? ORDER BY a.year DESC, a.row_kind DESC, a.accepted_count DESC`,
    ).bind(id),
  ]);
  if (!school.results.length) throw new HttpError(404, 'Sekolah tidak ditemukan');
  return { ...(school.results[0] as Record<string, unknown>), quotas: quotas.results, pdss: pdss.results[0] ?? null, reports: reports.results };
}

async function route(env: Env, url: URL): Promise<unknown> {
  const path = url.pathname.replace(/\/+$/, '');
  if (path === '/api/meta') return getMeta(env);
  if (path === '/api/programs') return searchPrograms(env, url);
  if (path === '/api/programs/detail') return programDetails(env, url);
  if (path === '/api/schools') return searchSchools(env, url);
  const school = path.match(/^\/api\/schools\/(\d+)$/);
  if (school) return schoolDetail(env, Number(school[1]));
  throw new HttpError(404, 'Endpoint tidak ada');
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);

    const origin = request.headers.get('origin');
    if (request.method === 'OPTIONS') return withCors(new Response(null, { status: 204 }), origin);
    if (request.method !== 'GET') return withCors(json({ error: 'Metode tidak didukung' }, 405), origin);

    // Jawaban API sama untuk semua pengunjung, jadi disimpan di cache edge supaya D1 tidak dibaca berulang.
    // Di lokal (wrangler dev, lihat .dev.vars) cache dimatikan supaya perubahan kode dan data langsung terlihat.
    const useCache = env.API_CACHE !== 'off';
    const cache = caches.default;
    const cacheKey = new Request(url.toString(), { method: 'GET' });
    const hit = useCache ? await cache.match(cacheKey) : undefined;
    if (hit) return withCors(hit, origin);

    let res: Response;
    try {
      res = json(await route(env, url));
      if (useCache) ctx.waitUntil(cache.put(cacheKey, res.clone()));
    } catch (e) {
      const status = e instanceof HttpError ? e.status : 500;
      if (status === 500) console.error(e);
      res = json({ error: status === 500 ? 'Terjadi kesalahan di server' : (e as Error).message }, status);
    }
    return withCors(res, origin);
  },
} satisfies ExportedHandler<Env>;
