// Mengubah data-snbp/snbp.db menjadi satu file SQL untuk Cloudflare D1.
//
//   node scripts/build-d1.mjs            -> .d1/snbp.sql
//
// Isi file:
// 1. Semua tabel asli snbp.db (skema + data), kecuali indeks FTS lama (search_index*).
// 2. Lapisan baca untuk web:
//    - program_card : satu baris per prodi, sudah digabung dengan PTN, provinsi, kursi 2026, peminat per kursi terakhir
//    - program_fts  : indeks pencarian prodi (FTS5)
//    - school_fts   : indeks pencarian sekolah (FTS5), termasuk alias "SMAN" <-> "SMA Negeri"
//    - site_meta    : ringkasan yang dihitung sekali di sini supaya request /api/meta tidak memindai tabel besar
//
// D1 menolak BEGIN/COMMIT di file dan membatasi panjang satu statement (100 KB),
// jadi INSERT dipecah per batch kecil.

import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, createWriteStream } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dbPath = join(root, 'data-snbp/snbp.db');
const outPath = join(root, '.d1/snbp.sql');
const MAX_STATEMENT = 90_000;

const db = new DatabaseSync(dbPath, { readOnly: true });
mkdirSync(dirname(outPath), { recursive: true });
const out = createWriteStream(outPath);
const write = (s) => out.write(s + '\n');

const sqlValue = (v) => {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number' || typeof v === 'bigint') return String(v);
  if (v instanceof Uint8Array) return "X'" + Buffer.from(v).toString('hex') + "'";
  return "'" + String(v).replace(/'/g, "''") + "'";
};

function insertRows(table, columns, rows) {
  const head = `INSERT INTO "${table}" (${columns.map((c) => `"${c}"`).join(', ')}) VALUES\n`;
  let batch = [];
  let size = head.length;
  const flush = () => {
    if (!batch.length) return;
    write(head + batch.join(',\n') + ';');
    batch = [];
    size = head.length;
  };
  for (const row of rows) {
    const tuple = '(' + columns.map((c) => sqlValue(row[c])).join(', ') + ')';
    if (size + tuple.length > MAX_STATEMENT) flush();
    batch.push(tuple);
    size += tuple.length + 2;
  }
  flush();
}

// ---------------------------------------------------------------- 1. tabel asli
const objects = db
  .prepare(
    `SELECT type, name, tbl_name, sql FROM sqlite_master
     WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%' AND tbl_name NOT LIKE 'search_index%'
     ORDER BY rowid`,
  )
  .all();
const tables = objects.filter((o) => o.type === 'table');
const SERVING = ['site_meta', 'school_fts', 'program_fts', 'program_facets', 'program_card'];

write('-- Dibuat oleh scripts/build-d1.mjs dari data-snbp/snbp.db. Jangan disunting manual.');
write('PRAGMA defer_foreign_keys = true;');
for (const name of SERVING) write(`DROP TABLE IF EXISTS "${name}";`);
write('DROP TABLE IF EXISTS "search_index";');
for (const o of objects.filter((o) => o.type === 'view')) write(`DROP VIEW IF EXISTS "${o.name}";`);
for (const t of [...tables].reverse()) write(`DROP TABLE IF EXISTS "${t.name}";`);

let totalRows = 0;
for (const t of tables) {
  write(t.sql + ';');
  const columns = db.prepare(`SELECT name FROM pragma_table_info('${t.name}')`).all().map((c) => c.name);
  const rows = db.prepare(`SELECT * FROM "${t.name}"`).all();
  insertRows(t.name, columns, rows);
  totalRows += rows.length;
}
for (const o of objects.filter((o) => o.type === 'index' || o.type === 'view')) write(o.sql + ';');

// ---------------------------------------------------------------- 2. lapisan baca
write(`
CREATE INDEX IF NOT EXISTS idx_offerings_program ON program_offerings(study_program_id, year);
CREATE INDEX IF NOT EXISTS idx_specreq_program ON special_requirements(study_program_id);
CREATE INDEX IF NOT EXISTS idx_tuition_program ON tuition_fees(study_program_id);
CREATE INDEX IF NOT EXISTS idx_quotas_school ON school_quotas(school_id);
CREATE INDEX IF NOT EXISTS idx_acceptance_school ON school_acceptance_reports(school_id);

CREATE TABLE program_card (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  degree TEXT,
  code TEXT,
  university_id INTEGER,
  uni_name TEXT,
  uni_short TEXT,
  uni_kind TEXT,
  uni_status TEXT,
  city TEXT,
  province TEXT,
  group_name TEXT,
  is_portfolio INTEGER,
  cap_2026 INTEGER,
  ratio_latest REAL,
  ratio_year INTEGER
);
-- Indeks mengikuti urutan daftar (nama, PTN) supaya LIMIT 8 hanya membaca 8 baris.
CREATE INDEX idx_card_name ON program_card(name, uni_name);
CREATE INDEX idx_card_degree ON program_card(degree, name, uni_name);
CREATE INDEX idx_card_province ON program_card(province, name, uni_name);
-- Jumlah prodi per kombinasi filter ('' = semua), supaya total tidak perlu COUNT(*) seluruh tabel.
CREATE TABLE program_facets (degree TEXT NOT NULL, province TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (degree, province));
CREATE VIRTUAL TABLE program_fts USING fts5(name, uni, extra, tokenize = 'unicode61 remove_diacritics 2');
CREATE VIRTUAL TABLE school_fts USING fts5(name, npsn, place, tokenize = 'unicode61 remove_diacritics 2');
CREATE TABLE site_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);`);

const cards = db
  .prepare(
    `SELECT p.id, COALESCE(NULLIF(TRIM(p.display_name), ''), p.name) AS name, p.degree, p.code,
            u.id AS university_id, u.name AS uni_name, u.short_name AS uni_short, u.kind AS uni_kind,
            u.snpmb_2027_status AS uni_status, u.city, pr.name AS province, g.name AS group_name,
            p.is_portfolio,
            (SELECT o.capacity FROM program_offerings o
              WHERE o.study_program_id = p.id AND o.year = 2026 AND o.pathway = 'SNBP') AS cap_2026,
            (SELECT 1.0 * o.applicants / o.capacity FROM program_offerings o
              WHERE o.study_program_id = p.id AND o.pathway IN ('SNBP', 'SNMPTN')
                AND o.applicants IS NOT NULL AND o.capacity > 0
              ORDER BY o.year DESC LIMIT 1) AS ratio_latest,
            (SELECT o.year FROM program_offerings o
              WHERE o.study_program_id = p.id AND o.pathway IN ('SNBP', 'SNMPTN')
                AND o.applicants IS NOT NULL AND o.capacity > 0
              ORDER BY o.year DESC LIMIT 1) AS ratio_year
       FROM study_programs p
       JOIN universities u ON u.id = p.university_id
       LEFT JOIN provinces pr ON pr.id = u.province_id
       LEFT JOIN program_groups g ON g.id = p.program_group_id`,
  )
  .all();
insertRows('program_card', Object.keys(cards[0]), cards);

const facets = new Map();
for (const c of cards)
  for (const d of ['', c.degree ?? ''])
    for (const p of ['', c.province ?? '']) {
      const k = `${d}\u0000${p}`;
      facets.set(k, (facets.get(k) ?? 0) + 1);
    }
insertRows(
  'program_facets',
  ['degree', 'province', 'n'],
  [...facets].map(([k, n]) => {
    const [degree, province] = k.split('\u0000');
    return { degree, province, n };
  }),
);

const normalize = (s) => (s ?? '').replace(/&/g, ' dan ').replace(/\s+/g, ' ').trim();
insertRows(
  'program_fts',
  ['rowid', 'name', 'uni', 'extra'],
  cards.map((c) => ({
    rowid: c.id,
    name: normalize(c.name),
    uni: normalize(`${c.uni_name} ${c.uni_short ?? ''}`),
    extra: normalize(`${c.city ?? ''} ${c.province ?? ''} ${c.group_name ?? ''} ${c.degree ?? ''} ${c.code ?? ''}`),
  })),
);

// Alias bentuk sekolah supaya "sma negeri 8 jakarta" menemukan "SMAN 8 JAKARTA" dan sebaliknya.
const ALIASES = [
  [/\bSMAN\b/i, 'SMA NEGERI'],
  [/\bSMAS\b/i, 'SMA SWASTA'],
  [/\bSMKN\b/i, 'SMK NEGERI'],
  [/\bSMKS\b/i, 'SMK SWASTA'],
  [/\bMAN\b/i, 'MA NEGERI MADRASAH ALIYAH'],
  [/\bMAS\b/i, 'MA SWASTA MADRASAH ALIYAH'],
  [/\bSMA NEGERI\b/i, 'SMAN'],
  [/\bSMA SWASTA\b/i, 'SMAS'],
  [/\bSMK NEGERI\b/i, 'SMKN'],
  [/\bSMK SWASTA\b/i, 'SMKS'],
  [/\bMADRASAH ALIYAH NEGERI\b/i, 'MAN'],
];
const schools = db
  .prepare(
    `SELECT s.id, s.npsn, COALESCE(NULLIF(TRIM(s.display_name), ''), s.name) AS name, r.name AS regency, pr.name AS province
       FROM schools s
       LEFT JOIN regencies r ON r.id = s.regency_id
       LEFT JOIN provinces pr ON pr.id = s.province_id`,
  )
  .all();
insertRows(
  'school_fts',
  ['rowid', 'name', 'npsn', 'place'],
  schools.map((s) => {
    const extra = ALIASES.filter(([re]) => re.test(s.name)).map(([, a]) => a);
    return {
      rowid: s.id,
      name: normalize([s.name, ...extra].join(' ')),
      npsn: s.npsn ?? '',
      place: normalize(`${s.regency ?? ''} ${s.province ?? ''}`),
    };
  }),
);

// ---------------------------------------------------------------- 3. site_meta
const one = (sql) => Object.values(db.prepare(sql).get())[0];
const dataDate = one(
  `SELECT MAX(d) FROM (
     SELECT MAX(SUBSTR(fetched_at, 1, 10)) AS d FROM accreditations UNION ALL
     SELECT MAX(SUBSTR(fetched_at, 1, 10)) FROM tuition_fees UNION ALL
     SELECT MAX(SUBSTR(fetched_at, 1, 10)) FROM school_quotas UNION ALL
     SELECT MAX(SUBSTR(fetched_at, 1, 10)) FROM program_offerings)`,
);
const DEGREE_ORDER = ['S1', 'D4', 'D3', 'profesi'];
const meta = {
  dataDate,
  counts: {
    programs: one('SELECT COUNT(*) FROM study_programs'),
    universities: one('SELECT COUNT(*) FROM universities'),
    schools: one('SELECT COUNT(*) FROM schools'),
    schoolsWithQuota: one(`SELECT COUNT(DISTINCT school_id) FROM school_quotas WHERE year = 2027`),
    coverage2026: one(
      `SELECT COUNT(*) FROM program_offerings WHERE year = 2026 AND pathway = 'SNBP' AND applicants IS NOT NULL`,
    ),
    uktPrograms: one('SELECT COUNT(DISTINCT study_program_id) FROM tuition_fees'),
    uktUnis: one(
      `SELECT COUNT(DISTINCT p.university_id) FROM tuition_fees t JOIN study_programs p ON p.id = t.study_program_id`,
    ),
    progAccredMissing: one(
      `SELECT COUNT(*) FROM study_programs p WHERE NOT EXISTS (
         SELECT 1 FROM accreditations a WHERE a.entity_kind = 'study_program' AND a.entity_id = p.id)`,
    ),
    uniAccredNoDecree: one(
      `SELECT COUNT(*) FROM accreditations WHERE entity_kind = 'university' AND (decree_no IS NULL OR decree_no = '')`,
    ),
    ptkinUnconfirmed: one(`SELECT COUNT(*) FROM universities WHERE snpmb_2027_status = 'inferensi_ptkin_belum_terverifikasi'`),
    uniAccredExpired: one(
      `SELECT COUNT(*) FROM accreditations WHERE entity_kind = 'university' AND verification_status = 'kedaluwarsa_perlu_cek'`,
    ),
  },
  yearTotals: db
    .prepare(
      `SELECT year, SUM(capacity) AS capacity FROM program_offerings
        WHERE pathway IN ('SNBP', 'SNMPTN') AND capacity IS NOT NULL GROUP BY year ORDER BY year`,
    )
    .all(),
  // Kursi SNBP per PTN di tahun terbaru, urut terbesar. Dipakai latar hero.
  uniSeats: db
    .prepare(
      `SELECT COALESCE(u.short_name, u.name) AS name, SUM(o.capacity) AS seats
         FROM program_offerings o JOIN universities u ON u.id = o.university_id
        WHERE o.pathway = 'SNBP' AND o.capacity IS NOT NULL
          AND o.year = (SELECT MAX(year) FROM program_offerings WHERE pathway = 'SNBP' AND capacity IS NOT NULL)
        GROUP BY o.university_id ORDER BY seats DESC`,
    )
    .all()
    .map((r) => [r.name, r.seats]),
  provinces: db
    .prepare(
      `SELECT DISTINCT pr.name FROM universities u JOIN provinces pr ON pr.id = u.province_id ORDER BY pr.name`,
    )
    .all()
    .map((r) => r.name),
  schoolProvinces: db
    .prepare('SELECT name FROM provinces ORDER BY name')
    .all()
    .map((r) => r.name),
  degrees: db
    .prepare('SELECT DISTINCT degree FROM study_programs WHERE degree IS NOT NULL')
    .all()
    .map((r) => r.degree)
    .sort((a, b) => DEGREE_ORDER.indexOf(a) - DEGREE_ORDER.indexOf(b)),
};
insertRows('site_meta', ['key', 'value'], [{ key: 'meta', value: JSON.stringify(meta) }]);

out.end(() => {
  console.log(
    `build-d1: ${tables.length} tabel, ${totalRows.toLocaleString('id-ID')} baris, ` +
      `${cards.length} prodi, ${schools.length} sekolah -> ${outPath.replace(root + '/', '')} (data per ${dataDate})`,
  );
});
