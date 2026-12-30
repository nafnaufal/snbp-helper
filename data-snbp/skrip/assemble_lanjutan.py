#!/usr/bin/env python3
"""Rakit dataset lanjutan 27 Des 2026 ke snbp.db (satu pintu)."""
import csv, re, sqlite3, unicodedata
from datetime import datetime, timezone
from pathlib import Path

BASE = Path(__file__).parent
RAW = BASE / "raw"
DB = BASE / "snbp.db"
NOW = datetime.now(timezone.utc).isoformat(timespec="seconds")

def rows(name):
    with open(RAW / name, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))

def norm(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower()
    s = re.sub(r"[^a-z0-9 ]", " ", s)
    s = re.sub(r"\b(s1|d4|d3|profesi|sarjana|terapan|program studi|prodi|jurusan)\b", " ", s)
    return re.sub(r"\s+", " ", s).strip()

def inti(v):
    v = (v or "").strip()
    return int(float(v)) if v else None

con = sqlite3.connect(DB)
con.execute("PRAGMA foreign_keys=ON")
cur = con.cursor()
stats = {}

def count(t):
    return cur.execute(f"SELECT count(*) FROM {t}").fetchone()[0]

before = {t: count(t) for t in ["study_programs","accreditations","aggregate_stats",
    "school_acceptance_reports","tuition_fees","special_requirements","sources","scrape_runs"]}

# --- Migrasi kecil terdokumentasi ---
# 1) accreditations.valid_until INTEGER(tahun) -> TEXT(tanggal ISO penuh)
cols = {r[1]: r[2] for r in cur.execute("PRAGMA table_info(accreditations)")}
if cols.get("valid_until", "").upper() != "TEXT":
    cur.executescript("""
    CREATE TABLE accreditations_new (
      id INTEGER PRIMARY KEY,
      entity_kind TEXT NOT NULL CHECK (entity_kind IN ('university','study_program','school')),
      entity_id INTEGER NOT NULL, grade TEXT, decree_no TEXT, year INTEGER,
      valid_until TEXT, source_id INTEGER REFERENCES sources(id), fetched_at TEXT);
    INSERT INTO accreditations_new SELECT id,entity_kind,entity_id,grade,decree_no,year,
      CASE WHEN valid_until IS NULL THEN NULL ELSE CAST(valid_until AS TEXT) END,
      source_id,fetched_at FROM accreditations;
    DROP TABLE accreditations;
    ALTER TABLE accreditations_new RENAME TO accreditations;
    CREATE INDEX idx_accred_entity ON accreditations(entity_kind, entity_id);
    """)
# 2) kolom note untuk konteks baris (campuran jalur, tarif per fakultas, dll)
for tbl in ["school_acceptance_reports", "tuition_fees", "special_requirements", "study_programs"]:
    have = {r[1] for r in cur.execute(f"PRAGMA table_info({tbl})")}
    if "note" not in have:
        cur.execute(f"ALTER TABLE {tbl} ADD COLUMN note TEXT")

# --- Provenance ---
def source(name, url, kind, notes):
    cur.execute("INSERT INTO sources(name,base_url,kind,notes) VALUES(?,?,?,?)",
                (name, url, kind, notes))
    sid = cur.lastrowid
    cur.execute("INSERT INTO scrape_runs(source_id,started_at,finished_at,status) VALUES(?,?,?,'ok')",
                (sid, NOW, NOW))
    return sid

src_prodi = source("Portal Data Kemdiktisaintek - Program Studi 2025",
    "https://data.kemdiktisaintek.go.id/dataset/data-program-studi-pendidikan-tinggi-tahun-2025",
    "official", "XLSX publik, prodi aktif TA 2024; diunduh 27 Des 2026 dari /download/datasets/5")
src_akred = source("Portal Data Kemdiktisaintek - akreditasi PT 2025 + sampel BAN-PT",
    "https://data.kemdiktisaintek.go.id/dataset/data-jumlah-perguruan-tinggi-dan-status-akreditasi-pada-tahun-2025",
    "official", "BAN-PT tidak terjangkau dari VM 27 Des 2026; peringkat fallback Portal Data TA 2024, SK hanya sampel 5")
src_agg = source("Paparan/siaran pers resmi SNPMB hasil SNBP",
    "https://files.snpmb.id/web2026/Paparan%20Hasil%20SNBP%202026.pdf",
    "official", "Hasil SNBP 2026/2025/2024; provinsi_asal tidak ada di paparan resmi yang terjangkau")
src_sekolah = source("Pengumuman sekolah/Kemenag/Dinas/media lokal",
    "raw/school_acceptance_reports.csv", "school",
    "Persebaran per sekolah 2024-2026, parsial dan bias; agregat tanpa nama siswa")
src_ukt = source("Situs PTN resmi - UKT dan syarat khusus",
    "raw/tuition_fees.csv", "ptn", "Kurasi UKT 11 PTN + syarat khusus; source_url per baris")

# --- 1. study_programs ---
prodi = rows("study_programs.csv")
for r in prodi:
    cur.execute("""INSERT OR IGNORE INTO study_programs
        (university_id,code,name,degree,program_group_id,is_portfolio,note)
        VALUES(?,?,?,?,?,0,?)""",
        (int(r["university_id"]), r["code"] or None, r["name"], r["degree"],
         inti(r["program_group_id"]), r["mapping_note"] or None))
stats["study_programs_inserted"] = count("study_programs") - before["study_programs"]

# indeks prodi untuk pencocokan UKT/syarat
prog_idx = {}
for pid, uid, name, deg in cur.execute("SELECT id,university_id,name,degree FROM study_programs"):
    prog_idx.setdefault((uid, norm(name)), []).append((pid, deg))
uni_by_name = {norm(n): i for i, n in cur.execute("SELECT id,name FROM universities")}

def find_program(uni_name, prog_name, degree=""):
    uid = uni_by_name.get(norm(uni_name))
    if not uid:
        return None, None
    cands = prog_idx.get((uid, norm(prog_name)), [])
    if degree:
        exact = [p for p, d in cands if d == degree]
        if len(exact) == 1:
            return uid, exact[0]
    if len(cands) == 1:
        return uid, cands[0][0]
    return uid, None

# --- 2. accreditations institusi (ganti sampel lama dengan set 145 berperingkat) ---
cur.execute("DELETE FROM accreditations WHERE entity_kind='university'")
akred = [r for r in rows("akreditasi-institusi.csv") if r["grade"].strip()]
for r in akred:
    cur.execute("""INSERT INTO accreditations
        (entity_kind,entity_id,grade,decree_no,year,valid_until,source_id,fetched_at)
        VALUES('university',?,?,?,?,?,?,?)""",
        (int(r["university_id"]), r["grade"], r["decree_no"] or None, inti(r["year"]),
         r["valid_until"] or None, src_akred, NOW))
stats["accreditations_institusi"] = len(akred)
stats["accreditations_kosong"] = 159 - len(akred)

# --- 3. aggregate_stats ---
for r in rows("aggregate_stats.csv"):
    cur.execute("""INSERT OR IGNORE INTO aggregate_stats
        (year,pathway,dimension,dimension_key,applicants,accepted,eligible,source_id,source_url,fetched_at)
        VALUES(?,?,?,?,?,?,?,?,?,?)""",
        (int(r["year"]), r["pathway"], r["dimension"], r["dimension_key"],
         inti(r["applicants"]), inti(r["accepted"]), inti(r["eligible"]),
         src_agg, r["source_url"], NOW))
stats["aggregate_stats_inserted"] = count("aggregate_stats") - before["aggregate_stats"]

# --- 4. school_acceptance_reports ---
skipped_school = unmatched_uni = 0
for r in rows("school_acceptance_reports.csv"):
    if not r["school_id"].strip():
        skipped_school += 1
        continue
    uid = uni_by_name.get(norm(r["university_name"])) if r["university_name"].strip() else None
    if r["university_name"].strip() and uid is None:
        unmatched_uni += 1
    cur.execute("""INSERT INTO school_acceptance_reports
        (school_id,year,pathway,university_id,study_program_id,accepted_count,eligible_count,
         applicants_count,coverage,source_kind,source_url,fetched_at,confidence,note)
        VALUES(?,?,?,?,NULL,?,?,?,?,?,?,?,?,?)""",
        (int(r["school_id"]), int(r["year"]), r["pathway"] or "SNBP", uid,
         inti(r["accepted_count"]), inti(r["eligible_count"]), inti(r["applicants_count"]),
         r["coverage"], r["source_kind"], r["source_url"], NOW, r["confidence"],
         (r["note"] or "") + (f" [PTN tujuan apa adanya: {r['university_name']}]" if r["university_name"].strip() and uid is None else "")))
stats["school_reports_inserted"] = count("school_acceptance_reports") - before["school_acceptance_reports"]
stats["school_reports_skip_no_school_id"] = skipped_school
stats["school_reports_unmatched_university"] = unmatched_uni

# --- 5a. tuition_fees (hanya yang cocok ke study_programs) ---
ukt_match = ukt_skip = 0
for r in rows("tuition_fees.csv"):
    uid, pid = find_program(r["university_name"], r["program_name"], r["degree"])
    if pid is None:
        ukt_skip += 1
        continue
    cur.execute("""INSERT OR IGNORE INTO tuition_fees
        (study_program_id,academic_year,pathway,group_no,amount_idr,ipi_min_idr,ipi_max_idr,
         source_id,source_url,fetched_at,note) VALUES(?,?,?,?,?,?,?,?,?,?,?)""",
        (pid, r["academic_year"], r["pathway"] or None, inti(r["group_no"]),
         inti(r["amount_idr"]), inti(r["ipi_min_idr"]), inti(r["ipi_max_idr"]),
         src_ukt, r["source_url"], NOW, r["note"] or None))
    ukt_match += cur.rowcount
stats["tuition_inserted"] = count("tuition_fees") - before["tuition_fees"]
stats["tuition_unmatched_program"] = ukt_skip

# --- 5b. special_requirements ---
sr = 0
for r in rows("special_requirements.csv"):
    uid, pid = find_program(r["university_name"], r["program_name"])
    cur.execute("""INSERT INTO special_requirements
        (study_program_id,university_id,year,kind,description,source_url,fetched_at,note)
        VALUES(?,?,?,?,?,?,?,?)""",
        (pid, uid, inti(r["year"]) or 2026, r["kind"], r["description"], r["source_url"], NOW,
         None if uid else f"PTN apa adanya: {r['university_name']}; prodi: {r['program_name']}"))
    sr += 1
stats["special_requirements_inserted"] = sr

con.commit()

# --- Verifikasi ---
fk = cur.execute("PRAGMA foreign_key_check").fetchall()
after = {t: count(t) for t in before}
print("before", before)
print("after", after)
print("stats", stats)
print("fk_violations", len(fk), fk[:5])
for q, label in [
    ("SELECT count(*) FROM (SELECT 1 FROM study_programs GROUP BY university_id,name,degree HAVING count(*)>1)", "dup_prodi"),
    ("SELECT count(*) FROM study_programs WHERE program_group_id IS NULL", "prodi_tak_terpetakan"),
    ("SELECT count(DISTINCT university_id) FROM study_programs", "ptn_dgn_prodi"),
    ("SELECT count(*) FROM accreditations WHERE decree_no IS NOT NULL", "akred_dgn_sk"),
    ("SELECT count(DISTINCT school_id) FROM school_acceptance_reports", "sekolah_unik_laporan"),
    ("SELECT count(DISTINCT sp.university_id) FROM tuition_fees t JOIN study_programs sp ON sp.id=t.study_program_id", "ptn_dgn_ukt"),
]:
    print(label, cur.execute(q).fetchone()[0])

# --- CSV ekspor tabel berubah ---
for tbl in ["study_programs","accreditations","aggregate_stats","school_acceptance_reports",
            "tuition_fees","special_requirements","sources","scrape_runs"]:
    cur2 = con.execute(f"SELECT * FROM {tbl}")
    with open(BASE / f"{tbl}.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow([d[0] for d in cur2.description])
        w.writerows(cur2.fetchall())
con.close()
print("done", NOW)
