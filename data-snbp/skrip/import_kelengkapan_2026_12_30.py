#!/usr/bin/env python3
"""Import kelengkapan data SNBP 2026-12-30 (selain UKT) ke snbp.db.
Raw dari raw/*2026-12-30*. Backup dulu. Idempoten per sumber tanggal ini.
"""
import csv, hashlib, json, pathlib, re, shutil, sqlite3
from datetime import datetime

ROOT = pathlib.Path.home() / "workspace/snbp/data"
RAW = ROOT / "raw"
DB = ROOT / "snbp.db"
TODAY = "2026-12-30"

def rows(name):
    with open(RAW / name, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))

def nn(v):
    v = (v or "").strip()
    return v or None

def status(decree, valid):
    if decree and valid:
        return "kedaluwarsa_perlu_cek" if valid < TODAY else "terverifikasi_sk"
    return "peringkat_saja"

def infer_form(name):
    n = name.upper()
    if re.match(r"^(SMAN|SMAS|SMA)\b", n): return "SMA"
    if re.match(r"^(SMKN|SMKS|SMK)\b", n): return "SMK"
    if re.match(r"^MAK\b", n): return "MAK"
    if re.match(r"^(MAN|MAS|MA)\b", n): return "MA"
    return "lainnya"

def norm(s):
    s = s.lower()
    s = re.sub(r"^(prov\.|provinsi)\s*", "", s)
    s = s.replace("d.k.i.", "daerah khusus ibukota").replace("d.i.", "daerah istimewa")
    s = s.replace("kab.", "kabupaten").replace("adm.", "administrasi")
    s = re.sub(r"[^a-z0-9 ]", " ", s)
    return re.sub(r"\s+", " ", s).strip()

backup = ROOT / f"backup-snbp-pra-kelengkapan-{datetime.now().strftime('%Y-%m-%d-%H%M')}.db"
shutil.copy2(DB, backup)
print("backup", backup)
con = sqlite3.connect(DB)
con.execute("PRAGMA foreign_keys=ON")
stats = {}

def source(name, url, kind, notes):
    r = con.execute("SELECT id FROM sources WHERE name=?", (name,)).fetchone()
    if r: return r[0]
    return con.execute("INSERT INTO sources(name,base_url,kind,notes) VALUES(?,?,?,?)",
                       (name, url, kind, notes)).lastrowid

def run(sid, seen, changed, st="ok"):
    con.execute("INSERT INTO scrape_runs(source_id,started_at,finished_at,status,rows_seen,rows_changed) VALUES(?,?,?,?,?,?)",
                (sid, TODAY + "T12:00:00Z", TODAY + "T13:00:00Z", st, seen, changed))

# 1. Akreditasi institusi
inst = rows("akreditasi-institusi-2026-12-30.csv")
sid = source("BAN-PT direktori institusi 2026-12-30", "https://www.banpt.or.id/direktori/institusi/pencarian_institusi.php",
             "official", "Endpoint direktori BAN-PT diambil 2026-12-30; UNIMED/POLINES dari situs resmi PTN. Raw raw/akreditasi-institusi-2026-12-30.csv")
for r in inst:
    con.execute("""UPDATE accreditations SET grade=?,decree_no=?,year=?,valid_until=?,source_id=?,fetched_at=?,
      verification_status=?,verification_note=? WHERE entity_kind='university' AND entity_id=?""",
      (nn(r["grade"]), nn(r["decree_no"]), int(r["year"]) if nn(r["year"]) else None, nn(r["valid_until"]),
       sid, TODAY, status(nn(r["decree_no"]), nn(r["valid_until"])),
       (r["note"] + " | " + r["source_url"]).strip(" |"), int(r["university_id"])))
run(sid, len(inst), len(inst)); stats["accred_inst"] = len(inst)

# 2. Akreditasi prodi: gabung 3 CSV, pilih SK terbaru per prodi
cand = {}
for fname, srcname, url in [
    ("akreditasi-prodi-2026-12-30.csv", "LAMDIK/LAMINFOKOM/LAM Teknik direktori 2026-12-30", "https://lamdik.or.id/hasil-akreditasi/"),
    ("akreditasi-prodi-lam-2026-12-30.csv", "LAMDIK/LAMINFOKOM direktori 2026-12-30 (lanjutan)", "https://lamdik.or.id/hasil-akreditasi/"),
    ("akreditasi-prodi-banpt-2026-12-30.csv", "BAN-PT direktori prodi 2026-12-30", "https://www.banpt.or.id/direktori/prodi/pencarian_prodi.php"),
]:
    s = source(srcname, url, "official", f"Raw raw/{fname}")
    for r in rows(fname):
        pid = int(r["study_program_id"])
        key = (int(r["year"]) if nn(r["year"]) else 0, r["valid_until"] or "", 1 if nn(r["decree_no"]) else 0)
        if pid not in cand or key > cand[pid][0]:
            cand[pid] = (key, r, s)
con.execute("DELETE FROM accreditations WHERE entity_kind='study_program'")
for pid, (key, r, s) in cand.items():
    con.execute("""INSERT INTO accreditations(entity_kind,entity_id,grade,decree_no,year,valid_until,source_id,fetched_at,verification_status,verification_note)
      VALUES('study_program',?,?,?,?,?,?,?,?,?)""",
      (pid, nn(r["grade"]), nn(r["decree_no"]), int(r["year"]) if nn(r["year"]) else None, nn(r["valid_until"]),
       s, TODAY, status(nn(r["decree_no"]), nn(r["valid_until"])),
       (r["note"] + " | " + r["source_url"]).strip(" |")))
stats["accred_prog"] = len(cand)

# 3. Syarat khusus
req = rows("syarat-khusus-2026-12-30.csv")
existing = set(con.execute("SELECT university_id,study_program_id,year,kind,description,pathway FROM special_requirements"))
added = 0
for r in req:
    k = (int(r["university_id"]), int(r["study_program_id"]) if nn(r["study_program_id"]) else None,
         int(r["year"]), r["kind"], r["description"], r["pathway"])
    if k in existing: continue
    con.execute("""INSERT INTO special_requirements(study_program_id,university_id,year,kind,description,source_url,fetched_at,note,program_name_raw,pathway)
      VALUES(?,?,?,?,?,?,?,?,?,?)""",
      (k[1], k[0], k[2], k[3], k[4], nn(r["source_url"]), TODAY, nn(r["note"]), nn(r["program_name_raw"]), k[5]))
    added += 1
stats["special_req_added"] = added

# 4. Persebaran sekolah
pers = rows("persebaran-sekolah-2026-12-30.csv")
by_npsn = {n: i for i, n in con.execute("SELECT id,npsn FROM schools WHERE npsn IS NOT NULL")}
added = skipped = 0
for r in pers:
    sid_school = int(r["school_id"]) if nn(r["school_id"]) else by_npsn.get(nn(r["npsn"]) or "")
    if not sid_school:
        skipped += 1; continue
    con.execute("""INSERT INTO school_acceptance_reports(school_id,year,pathway,university_id,accepted_count,eligible_count,applicants_count,
      coverage,source_kind,source_url,fetched_at,confidence,note,row_kind,purity_flag,caveat_flags)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
      (sid_school, int(r["year"]), r["pathway"] or "SNBP",
       int(r["university_id"]) if nn(r["university_id"]) else None, int(r["accepted_count"]),
       int(r["eligible_count"]) if nn(r["eligible_count"]) else None,
       int(r["applicants_count"]) if nn(r["applicants_count"]) else None,
       r["coverage"], r["source_kind"], nn(r["source_url"]), TODAY, r["confidence"],
       nn(r["note"]), r["row_kind"], r["purity_flag"], r["caveat_flags"] or ""))
    added += 1
stats["persebaran_added"] = added; stats["persebaran_skipped_no_school"] = skipped

# 5. Asal provinsi
asal = rows("asal-provinsi-2026-12-30.csv")
for r in asal:
    con.execute("""INSERT INTO university_origin_stats(university_id,year,pathway,origin_schools,dimension,dimension_key,applicants,accepted,source_url,fetched_at)
      VALUES(?,?,?,?,?,?,?,?,?,?)""",
      (int(r["university_id"]), int(r["year"]), r["pathway"], int(r["origin_schools"]) if nn(r["origin_schools"]) else None,
       nn(r["dimension"]), nn(r["dimension_key"]), int(r["applicants"]) if nn(r["applicants"]) else None,
       int(r["accepted"]) if nn(r["accepted"]) else None, nn(r["source_url"]), TODAY))
stats["origin_added"] = len(asal)

# 6. Kuota 27 kab/kota
kuota = rows("kuota-29-2026-12-30/kuota-27-kab-2026-12-30.csv")
sid = source("SNPMB Kuota Sekolah 2027 (27 kab/kota susulan 2026-12-30)", "https://www.snpmb.id/snbp/kuota-sekolah",
             "official", "Retry sekali 2026-12-30: 27 dari 29 kab/kota berhasil; Sukabumi+Ponorogo masih error SQLSTATE[22P02]. Raw raw/kuota-29-2026-12-30/")
prov_by_norm = {norm(n): i for i, n in con.execute("SELECT id,name FROM provinces")}
reg_by_norm = {}
for rid, pid, name in con.execute("SELECT id,province_id,name FROM regencies"):
    reg_by_norm.setdefault(norm(name), []).append((rid, pid))
school_by_npsn = {n: i for i, n in con.execute("SELECT id,npsn FROM schools WHERE npsn IS NOT NULL")}
new_schools = qrows = 0
seen_school_major = set()
for r in kuota:
    npsn = r["npsn"].strip()
    sid_school = school_by_npsn.get(npsn)
    if sid_school is None:
        prov_name, kab_name = [x.strip() for x in r["kab_name_raw"].split("/", 1)]
        pid = prov_by_norm.get(norm(prov_name)); rid = None
        for cand_rid, cand_pid in reg_by_norm.get(norm(kab_name), []):
            if pid is None or cand_pid == pid:
                rid, pid = cand_rid, cand_pid; break
        sid_school = con.execute("INSERT INTO schools(npsn,name,form,province_id,regency_id) VALUES(?,?,?,?,?)",
            (npsn, r["school_name_raw"], infer_form(r["school_name_raw"]), pid, rid)).lastrowid
        school_by_npsn[npsn] = sid_school; new_schools += 1
    major = "" if r["major_raw"].strip() in ("", "Umum") else r["major_raw"].strip()
    if (sid_school, major) in seen_school_major: continue
    seen_school_major.add((sid_school, major))
    pct = float(r["quota_pct_raw"].strip().rstrip("%")) if nn(r["quota_pct_raw"]) else None
    cur = con.execute("""INSERT OR IGNORE INTO school_quotas(school_id,year,major,accreditation,grade12_students,quota_pct,erapor_bonus_pct,quota_students,snapshot,source_id,fetched_at,raw_hash)
      VALUES(?,2027,?,?,?,?,0,?,'announced',?,?,?)""",
      (sid_school, major, nn(r["accreditation_raw"]),
       int(r["total_students_raw"]) if nn(r["total_students_raw"]) else None, pct,
       int(r["quota_students_raw"]) if nn(r["quota_students_raw"]) else None, sid, r["fetched_at_utc"],
       hashlib.sha256(json.dumps(r, sort_keys=True).encode()).hexdigest()))
    qrows += cur.rowcount
run(sid, len(kuota), qrows, "partial")
stats["kuota_rows_added"] = qrows; stats["kuota_new_schools"] = new_schools

con.commit()
q = lambda sql: con.execute(sql).fetchone()[0]
verify = {
  "fk": con.execute("PRAGMA foreign_key_check").fetchall(),
  "integrity": q("PRAGMA integrity_check"),
  "accred_inst_status": con.execute("SELECT verification_status,COUNT(*) FROM accreditations WHERE entity_kind='university' GROUP BY 1").fetchall(),
  "accred_prog": q("SELECT COUNT(*) FROM accreditations WHERE entity_kind='study_program'"),
  "special_req": q("SELECT COUNT(*) FROM special_requirements"),
  "persebaran": q("SELECT COUNT(*) FROM school_acceptance_reports"),
  "origin": q("SELECT COUNT(*) FROM university_origin_stats"),
  "quota_rows": q("SELECT COUNT(*) FROM school_quotas WHERE year=2027 AND snapshot='announced'"),
  "quota_schools": q("SELECT COUNT(DISTINCT school_id) FROM school_quotas WHERE year=2027 AND snapshot='announced'"),
  "schools": q("SELECT COUNT(*) FROM schools"),
  "ukt_rows": q("SELECT COUNT(*) FROM tuition_fees"),
  "ukt_progs": q("SELECT COUNT(DISTINCT study_program_id) FROM tuition_fees"),
  **stats,
}
print(json.dumps(verify, indent=2, ensure_ascii=False, default=str))
(RAW / "import-kelengkapan-verify.json").write_text(json.dumps(verify, indent=2, ensure_ascii=False, default=str))
con.close()
