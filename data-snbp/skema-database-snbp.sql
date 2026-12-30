-- Skema database SNBP (SQLite / Cloudflare D1)
-- Prinsip:
-- 1. Setiap data hasil scraping menyimpan sumber + waktu ambil + hash mentah.
-- 2. Identitas stabil (PTN, prodi, sekolah) dipisah dari data per tahun/jalur.
-- 3. Data pengguna bersifat opt-in; nilai rapor mentah TIDAK disimpan di server
--    (dihitung lokal), yang disimpan hanya pita/band untuk laporan hasil anonim.
-- 4. Tidak ada tabel untuk data tertutup (PDSS, bobot PTN, hasil per peserta).

PRAGMA foreign_keys = ON;

-- ============================================================
-- Provenance scraping
-- ============================================================
CREATE TABLE sources (
  id            INTEGER PRIMARY KEY,
  name          TEXT NOT NULL,              -- 'SNPMB daya tampung', 'BAN-PDM', ...
  base_url      TEXT NOT NULL,
  kind          TEXT NOT NULL CHECK (kind IN ('official','ptn','school','media','user_report','manual')),
  notes         TEXT
);

CREATE TABLE scrape_runs (
  id            INTEGER PRIMARY KEY,
  source_id     INTEGER NOT NULL REFERENCES sources(id),
  started_at    TEXT NOT NULL,              -- ISO 8601 UTC
  finished_at   TEXT,
  status        TEXT NOT NULL CHECK (status IN ('running','ok','partial','failed')),
  rows_seen     INTEGER,
  rows_changed  INTEGER,
  error         TEXT
);

-- ============================================================
-- Wilayah
-- ============================================================
CREATE TABLE provinces (
  id    INTEGER PRIMARY KEY,                -- kode BPS bila ada
  name  TEXT NOT NULL UNIQUE
);

CREATE TABLE regencies (
  id           INTEGER PRIMARY KEY,
  province_id  INTEGER NOT NULL REFERENCES provinces(id),
  name         TEXT NOT NULL,
  kind         TEXT CHECK (kind IN ('kabupaten','kota')),
  UNIQUE (province_id, name)
);

-- ============================================================
-- PTN dan program studi
-- ============================================================
CREATE TABLE universities (
  id            INTEGER PRIMARY KEY,
  code          TEXT UNIQUE,                -- kode PTN di SNPMB/PDDikti bila ada
  name          TEXT NOT NULL,
  short_name    TEXT,
  kind          TEXT CHECK (kind IN ('akademik','vokasi','ptkin')),
  legal_status  TEXT CHECK (legal_status IN ('ptnbh','blu','satker')),
  province_id   INTEGER REFERENCES provinces(id),
  city          TEXT,
  website       TEXT,
  slug          TEXT UNIQUE
);

CREATE TABLE program_groups (               -- 59 kelompok prodi Kepmendikdasmen 102/M/2025
  id            INTEGER PRIMARY KEY,
  kepmen_no     INTEGER UNIQUE,
  cluster       TEXT,                       -- rumpun ilmu
  name          TEXT NOT NULL
);

CREATE TABLE study_programs (
  id                INTEGER PRIMARY KEY,
  university_id     INTEGER NOT NULL REFERENCES universities(id),
  code              TEXT,                   -- kode prodi SNPMB, bisa berubah antar tahun
  name              TEXT NOT NULL,
  degree            TEXT CHECK (degree IN ('S1','D4','D3','profesi')),
  program_group_id  INTEGER REFERENCES program_groups(id),
  is_portfolio      INTEGER NOT NULL DEFAULT 0,  -- seni/olahraga
  slug              TEXT,
  UNIQUE (university_id, name, degree)
);
CREATE INDEX idx_programs_university ON study_programs(university_id);
CREATE INDEX idx_programs_group ON study_programs(program_group_id);

-- Penawaran per tahun per jalur: inti data keketatan
CREATE TABLE program_offerings (
  id                INTEGER PRIMARY KEY,
  study_program_id  INTEGER NOT NULL REFERENCES study_programs(id),
  year              INTEGER NOT NULL,
  pathway           TEXT NOT NULL CHECK (pathway IN ('SNBP','SNBT','MANDIRI')),
  code_in_year      TEXT,
  capacity          INTEGER,                -- daya tampung
  applicants        INTEGER,                -- peminat total (pilihan, bukan siswa unik)
  applicants_1      INTEGER,
  applicants_2      INTEGER,
  accepted          INTEGER,
  accepted_1        INTEGER,
  accepted_2        INTEGER,
  source_id         INTEGER REFERENCES sources(id),
  scrape_run_id     INTEGER REFERENCES scrape_runs(id),
  fetched_at        TEXT,
  raw_hash          TEXT,
  UNIQUE (study_program_id, year, pathway)
);
CREATE INDEX idx_offerings_year_pathway ON program_offerings(year, pathway);

CREATE VIEW v_competition AS
SELECT o.year, o.pathway, u.name AS university, p.name AS program, p.degree,
       o.capacity, o.applicants, o.accepted,
       CASE WHEN o.applicants > 0
            THEN ROUND(100.0 * o.accepted / o.applicants, 2) END AS pct_accepted,
       CASE WHEN o.capacity > 0
            THEN ROUND(1.0 * o.applicants / o.capacity, 2) END AS applicants_per_seat
FROM program_offerings o
JOIN study_programs p ON p.id = o.study_program_id
JOIN universities u ON u.id = p.university_id;

-- Akreditasi PTN/prodi (BAN-PT/LAM/PDDikti), riwayat
CREATE TABLE accreditations (
  id            INTEGER PRIMARY KEY,
  entity_kind   TEXT NOT NULL CHECK (entity_kind IN ('university','study_program','school')),
  entity_id     INTEGER NOT NULL,
  grade         TEXT,                       -- Unggul/A/B/C/dll
  decree_no     TEXT,
  year          INTEGER,
  valid_until   INTEGER,
  source_id     INTEGER REFERENCES sources(id),
  fetched_at    TEXT
);
CREATE INDEX idx_accred_entity ON accreditations(entity_kind, entity_id);

-- UKT per golongan; format tiap PTN beda, simpan apa adanya + tahun ajaran
CREATE TABLE tuition_fees (
  id                INTEGER PRIMARY KEY,
  study_program_id  INTEGER NOT NULL REFERENCES study_programs(id),
  academic_year     TEXT NOT NULL,          -- '2026/2027'
  pathway           TEXT,                   -- NULL = berlaku umum
  group_no          INTEGER NOT NULL,
  amount_idr        INTEGER NOT NULL,       -- per semester
  ipi_min_idr       INTEGER,                -- uang pangkal, umumnya jalur mandiri
  ipi_max_idr       INTEGER,
  source_id         INTEGER REFERENCES sources(id),
  source_url        TEXT,
  fetched_at        TEXT,
  UNIQUE (study_program_id, academic_year, pathway, group_no)
);

CREATE TABLE special_requirements (
  id                INTEGER PRIMARY KEY,
  study_program_id  INTEGER REFERENCES study_programs(id),
  university_id     INTEGER REFERENCES universities(id),
  year              INTEGER NOT NULL,
  kind              TEXT NOT NULL,          -- buta_warna/kesehatan/tinggi/portofolio/prestasi/lainnya
  description       TEXT NOT NULL,
  source_url        TEXT,
  fetched_at        TEXT
);

-- ============================================================
-- Mata pelajaran pendukung
-- ============================================================
CREATE TABLE subjects (
  id    INTEGER PRIMARY KEY,
  name  TEXT NOT NULL UNIQUE
);

CREATE TABLE supporting_subjects (
  program_group_id  INTEGER NOT NULL REFERENCES program_groups(id),
  subject_id        INTEGER NOT NULL REFERENCES subjects(id),
  curriculum        TEXT NOT NULL CHECK (curriculum IN ('merdeka','k13_ipa','k13_ips','k13_bahasa','smk')),
  note              TEXT,
  PRIMARY KEY (program_group_id, subject_id, curriculum)
);

-- ============================================================
-- Sekolah, kuota, PDSS
-- ============================================================
CREATE TABLE schools (
  id            INTEGER PRIMARY KEY,
  npsn          TEXT UNIQUE,
  name          TEXT NOT NULL,
  form          TEXT CHECK (form IN ('SMA','SMK','MA','MAK','lainnya')),
  status        TEXT CHECK (status IN ('negeri','swasta')),
  province_id   INTEGER REFERENCES provinces(id),
  regency_id    INTEGER REFERENCES regencies(id),
  address       TEXT,
  curriculum    TEXT,
  slug          TEXT
);
CREATE INDEX idx_schools_province ON schools(province_id);

-- Kuota eligible per sekolah per tahun (per jurusan bila ada)
CREATE TABLE school_quotas (
  id                INTEGER PRIMARY KEY,
  school_id         INTEGER NOT NULL REFERENCES schools(id),
  year              INTEGER NOT NULL,
  major             TEXT NOT NULL DEFAULT '',  -- '' = tanpa jurusan
  accreditation     TEXT,                      -- yang dipakai SNPMB tahun itu
  grade12_students  INTEGER,
  quota_pct         REAL,                      -- persen dasar
  erapor_bonus_pct  REAL NOT NULL DEFAULT 0,
  quota_students    INTEGER,                   -- hasil akhir eligible
  snapshot          TEXT NOT NULL CHECK (snapshot IN ('announced','post_sanggah','final')),
  source_id         INTEGER REFERENCES sources(id),
  scrape_run_id     INTEGER REFERENCES scrape_runs(id),
  fetched_at        TEXT,
  raw_hash          TEXT,
  UNIQUE (school_id, year, major, snapshot)
);
CREATE INDEX idx_quotas_year ON school_quotas(year);

CREATE TABLE school_pdss_status (
  id              INTEGER PRIMARY KEY,
  school_id       INTEGER NOT NULL REFERENCES schools(id),
  year            INTEGER NOT NULL,
  eligible_count  INTEGER,
  finalized       INTEGER,                  -- 0/1
  fill_method     TEXT CHECK (fill_method IN ('erapor','hybrid','manual')),
  checked_at      TEXT NOT NULL,
  source_id       INTEGER REFERENCES sources(id)
);
CREATE INDEX idx_pdss_school_year ON school_pdss_status(school_id, year);

-- ============================================================
-- Persebaran penerimaan (agregat resmi + laporan parsial)
-- Tidak ada daftar nasional per sekolah; simpan cakupan & kelengkapannya
-- supaya angka parsial tidak dibaca sebagai angka total.
-- ============================================================
CREATE TABLE aggregate_stats (
  id            INTEGER PRIMARY KEY,
  year          INTEGER NOT NULL,
  pathway       TEXT NOT NULL CHECK (pathway IN ('SNBP','SNBT')),
  dimension     TEXT NOT NULL,              -- provinsi_asal/jenis_sekolah/kip/jenjang/...
  dimension_key TEXT NOT NULL,              -- 'Jawa Timur', 'SMA', ...
  applicants    INTEGER,
  accepted      INTEGER,
  eligible      INTEGER,
  source_id     INTEGER REFERENCES sources(id),
  source_url    TEXT,
  fetched_at    TEXT,
  UNIQUE (year, pathway, dimension, dimension_key)
);

-- Penerimaan per sekolah dari rilis PTN / pengumuman sekolah / laporan pengguna
CREATE TABLE school_acceptance_reports (
  id                INTEGER PRIMARY KEY,
  school_id         INTEGER NOT NULL REFERENCES schools(id),
  year              INTEGER NOT NULL,
  pathway           TEXT NOT NULL DEFAULT 'SNBP',
  university_id     INTEGER REFERENCES universities(id),  -- NULL = semua PTN
  study_program_id  INTEGER REFERENCES study_programs(id),
  accepted_count    INTEGER NOT NULL,
  eligible_count    INTEGER,                -- penyebut bila diketahui
  applicants_count  INTEGER,
  coverage          TEXT NOT NULL CHECK (coverage IN ('complete','partial','top_list_only')),
  source_kind       TEXT NOT NULL CHECK (source_kind IN ('ptn_release','school_announcement','media','user_report')),
  source_url        TEXT,
  fetched_at        TEXT,
  confidence        TEXT NOT NULL DEFAULT 'reported' CHECK (confidence IN ('official','reported','unverified'))
);
CREATE INDEX idx_school_acc_year ON school_acceptance_reports(year, school_id);

-- Sebaran asal penerimaan per PTN (jumlah sekolah asal, per wilayah, dll)
CREATE TABLE university_origin_stats (
  id              INTEGER PRIMARY KEY,
  university_id   INTEGER NOT NULL REFERENCES universities(id),
  year            INTEGER NOT NULL,
  pathway         TEXT NOT NULL DEFAULT 'SNBP',
  origin_schools  INTEGER,                  -- berapa sekolah asal yang siswanya diterima
  dimension       TEXT,                     -- provinsi/kabupaten/jenis_sekolah
  dimension_key   TEXT,
  applicants      INTEGER,
  accepted        INTEGER,
  source_url      TEXT,
  fetched_at      TEXT
);

-- ============================================================
-- Jadwal, dokumen, aturan
-- ============================================================
CREATE TABLE schedule_events (
  id          INTEGER PRIMARY KEY,
  year        INTEGER NOT NULL,
  pathway     TEXT NOT NULL,
  stage       TEXT NOT NULL,
  starts_on   TEXT NOT NULL,                -- tanggal
  ends_on     TEXT,
  note        TEXT,
  source_url  TEXT
);

CREATE TABLE documents (
  id          INTEGER PRIMARY KEY,
  title       TEXT NOT NULL,
  kind        TEXT,                         -- paparan/panduan_portofolio/peraturan/siaran_pers
  year        INTEGER,
  url         TEXT NOT NULL,
  fetched_at  TEXT,
  raw_hash    TEXT
);

-- ============================================================
-- Pengguna, simulasi, funnel (opt-in, minim data)
-- ============================================================
CREATE TABLE users (
  id            INTEGER PRIMARY KEY,
  email         TEXT UNIQUE,
  created_at    TEXT NOT NULL,
  consent_at    TEXT                        -- persetujuan dihubungi soal SNBT/TKA
);

CREATE TABLE simulations (
  id                INTEGER PRIMARY KEY,
  user_id           INTEGER REFERENCES users(id),   -- NULL = anonim
  year              INTEGER NOT NULL,
  school_id         INTEGER REFERENCES schools(id),
  accreditation     TEXT,
  rank_position     INTEGER,
  grade12_students  INTEGER,
  rapor_avg_band    TEXT,                   -- pita, mis. '88-90'; bukan nilai mentah
  supporting_band   TEXT,
  tka_complete      INTEGER,                -- 0/1, bukan nilai TKA
  created_at        TEXT NOT NULL
);

CREATE TABLE simulation_choices (
  simulation_id     INTEGER NOT NULL REFERENCES simulations(id),
  choice_no         INTEGER NOT NULL CHECK (choice_no IN (1,2)),
  study_program_id  INTEGER NOT NULL REFERENCES study_programs(id),
  risk_category     TEXT,                   -- hasil kategori, bukan persen peluang
  PRIMARY KEY (simulation_id, choice_no)
);

-- Laporan hasil akhir dari pengguna: bahan data alumni masa depan.
-- Anonim dan berpita; jangan simpan nama/NISN/nomor pendaftaran.
CREATE TABLE outcome_reports (
  id                INTEGER PRIMARY KEY,
  year              INTEGER NOT NULL,
  school_id         INTEGER REFERENCES schools(id),
  rapor_avg_band    TEXT,
  rank_percentile_band TEXT,
  choice1_program_id INTEGER REFERENCES study_programs(id),
  choice2_program_id INTEGER REFERENCES study_programs(id),
  result            TEXT NOT NULL CHECK (result IN ('accepted_1','accepted_2','rejected','not_applied')),
  reported_at       TEXT NOT NULL,
  verified          INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE leads (
  id          INTEGER PRIMARY KEY,
  email       TEXT,
  phone       TEXT,
  interest    TEXT,                         -- snbt/tka/konsultasi
  consent_at  TEXT NOT NULL,
  created_at  TEXT NOT NULL
);

-- Pencarian teks (nama PTN/prodi/sekolah) untuk SEO & autocomplete
CREATE VIRTUAL TABLE search_index USING fts5(
  entity_kind, entity_id UNINDEXED, title, subtitle
);
