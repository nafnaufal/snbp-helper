#!/usr/bin/env python3
"""Perbaiki 4 temuan kritis audit triple-check 2026-12-27 dari berkas mentah.

1. A-01 pemetaan kab/kota sekolah (kunci memuat kind kabupaten/kota)
2. A-02 search_index dibangun ulang termasuk 6.608 prodi
3. A-03 penanda row_kind total/rincian_ptn persebaran + university_id 6 rincian
4. A-04 program_name_raw + pathway syarat khusus dari mentah
Tanpa scraping ulang. Backup dibuat pemanggil sebelum skrip ini jalan.
"""
import csv, os, re, sqlite3, collections

BASE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(BASE, "raw")
DB = os.path.join(BASE, "snbp.db")

def rows(name):
    with open(os.path.join(RAW, name), newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))

con = sqlite3.connect(DB)
con.execute("PRAGMA foreign_keys=ON")
cur = con.cursor()

# ---------- 1. Pemetaan kab/kota sekolah ----------
PROV_ALIAS = {"Prov. D.K.I. Jakarta": "Daerah Khusus Ibukota Jakarta",
              "Prov. D.I. Yogyakarta": "Daerah Istimewa Yogyakarta"}
def norm_name(s):
    s = s.lower()
    s = re.sub(r"^(kabupaten|kab\.\s*adm\.|kab\.|kota\s+administrasi|kota\s+adm\.|kota)\s+", "", s)
    s = s.replace("kep. seribu", "kepulauan seribu").replace("administrasi ", "")
    s = s.replace("padang sidempuan", "padangsidimpuan")
    return re.sub(r"[^a-z0-9]+", "", s)
def kind_of(s):
    return "kabupaten" if s.lower().startswith("kab") else "kota"

prov_by_name = {n: i for i, n in cur.execute("SELECT id,name FROM provinces")}
reg_lookup = {}
for rid, pid, name, kind in cur.execute("SELECT id,province_id,name,kind FROM regencies"):
    key = (pid, kind, norm_name(name))
    assert key not in reg_lookup, f"kunci regency dobel: {key}"
    reg_lookup[key] = rid

schools_raw = rows("schools_pdss.csv")
before_reg = dict(cur.execute("SELECT npsn,regency_id FROM schools"))
changed = matched = unmatched = 0
unmatched_ex = []
for r in schools_raw:
    pname = PROV_ALIAS.get(r["province_name"], r["province_name"].replace("Prov. ", ""))
    pid = prov_by_name.get(pname)
    rid = reg_lookup.get((pid, kind_of(r["regency_name"]), norm_name(r["regency_name"]))) if pid else None
    if rid:
        matched += 1
    else:
        unmatched += 1
        if pid and len(unmatched_ex) < 10:
            unmatched_ex.append((r["province_name"], r["regency_name"]))
    if before_reg.get(r["npsn"]) != rid:
        changed += 1
    cur.execute("UPDATE schools SET province_id=?, regency_id=? WHERE npsn=?", (pid, rid, r["npsn"]))
print(f"[1] sekolah: matched={matched} unmatched={unmatched} berubah={changed} contoh_unmatched={unmatched_ex}")

# ---------- 3. Persebaran: row_kind + university_id rincian ----------
cols = {r[1] for r in cur.execute("PRAGMA table_info(school_acceptance_reports)")}
if "row_kind" not in cols:
    cur.execute("ALTER TABLE school_acceptance_reports ADD COLUMN row_kind TEXT NOT NULL DEFAULT 'total' "
                "CHECK (row_kind IN ('total','rincian_ptn'))")
UNI_ALIAS = {  # nama apa adanya di mentah -> nama panjang di universities
    "UIN Syarif Hidayatullah Jakarta": "Universitas Islam Negeri Syarif Hidayatullah Jakarta",
    "UIN Sunan Kalijaga": "Universitas Islam Negeri Sunan Kalijaga Yogyakarta",
    "UIN Ar-Raniry": "Universitas Islam Negeri Ar-Raniry Banda Aceh",
    "UPN Veteran Yogyakarta": "Universitas Pembangunan Nasional Veteran Yogyakarta",
}
uni_by_name = {n: i for i, n in cur.execute("SELECT id,name FROM universities")}
acc_raw = [r for r in rows("school_acceptance_reports.csv") if r["school_id"].strip()]
db_acc = cur.execute("SELECT id,school_id,year,accepted_count,source_url,university_id "
                     "FROM school_acceptance_reports ORDER BY id").fetchall()
assert len(db_acc) == len(acc_raw) == 432, (len(db_acc), len(acc_raw))
rincian = filled_uni = 0
for (db_id, school_id, year, accepted, url, uid), r in zip(db_acc, acc_raw):
    assert (school_id, year, accepted, url) == (int(r["school_id"]), int(r["year"]),
           int(r["accepted_count"]), r["source_url"]), (db_id, r)
    if r["university_name"].strip():
        rincian += 1
        cur.execute("UPDATE school_acceptance_reports SET row_kind='rincian_ptn' WHERE id=?", (db_id,))
        if uid is None:
            target = uni_by_name.get(UNI_ALIAS.get(r["university_name"], r["university_name"]))
            assert target, r["university_name"]
            cur.execute("UPDATE school_acceptance_reports SET university_id=? WHERE id=?", (target, db_id))
            filled_uni += 1
print(f"[3] persebaran: rincian_ptn={rincian} university_id_terisi={filled_uni}")

# ---------- 4. Syarat khusus: program_name_raw + pathway ----------
cols = {r[1] for r in cur.execute("PRAGMA table_info(special_requirements)")}
if "program_name_raw" not in cols:
    cur.execute("ALTER TABLE special_requirements ADD COLUMN program_name_raw TEXT")
if "pathway" not in cols:
    cur.execute("ALTER TABLE special_requirements ADD COLUMN pathway TEXT "
                "CHECK (pathway IN ('SNBP','SNBT','MANDIRI','UMUM'))")
def pathway_of(desc):
    if "Seleksi Mandiri" in desc: return "MANDIRI"
    if "SNBT" in desc: return "SNBT"
    if "SNBP" in desc: return "SNBP"
    return "UMUM"  # jalur tidak disebut eksplisit di sumber
sr_raw = rows("special_requirements.csv")
db_sr = cur.execute("SELECT id,description,source_url FROM special_requirements ORDER BY id").fetchall()
assert len(db_sr) == len(sr_raw) == 105
pw_counter = collections.Counter()
for (db_id, desc, url), r in zip(db_sr, sr_raw):
    assert desc == r["description"] and url == r["source_url"], db_id
    pw = pathway_of(r["description"])
    pw_counter[pw] += 1
    cur.execute("UPDATE special_requirements SET program_name_raw=?, pathway=? WHERE id=?",
                (r["program_name"], pw, db_id))
print(f"[4] syarat khusus: program_name_raw terisi 105, pathway={dict(pw_counter)}")

# ---------- 2. search_index dibangun ulang ----------
cur.execute("DELETE FROM search_index")
cur.executemany("INSERT INTO search_index(entity_kind,entity_id,title,subtitle) VALUES('university',?,?,?)",
    [(i, n, f"{s or ''} {p or ''}".strip()) for i, n, s, p in cur.execute(
        "SELECT u.id,u.name,u.short_name,p.name FROM universities u "
        "LEFT JOIN provinces p ON p.id=u.province_id")])
cur.executemany("INSERT INTO search_index(entity_kind,entity_id,title,subtitle) VALUES('school',?,?,?)",
    [(i, n, npsn) for i, n, npsn in cur.execute("SELECT id,name,npsn FROM schools")])
cur.executemany("INSERT INTO search_index(entity_kind,entity_id,title,subtitle) VALUES('program_group',?,?,?)",
    [(i, n, c) for i, n, c in cur.execute("SELECT id,name,cluster FROM program_groups")])
cur.executemany("INSERT INTO search_index(entity_kind,entity_id,title,subtitle) VALUES('study_program',?,?,?)",
    [(i, n, f"{u} {d} {g or ''}".strip()) for i, n, d, u, g in cur.execute(
        "SELECT sp.id,sp.name,sp.degree,u.name,pg.name FROM study_programs sp "
        "JOIN universities u ON u.id=sp.university_id "
        "LEFT JOIN program_groups pg ON pg.id=sp.program_group_id")])
print("[2] search_index:", cur.execute(
    "SELECT entity_kind,count(*) FROM search_index GROUP BY 1 ORDER BY 1").fetchall())

con.commit()

# ---------- verifikasi ----------
fk = cur.execute("PRAGMA foreign_key_check").fetchall()
print("FK:", fk or "ok")
assert not fk
# kab/kota: hitungan per regency DB vs mentah
raw_counts = collections.Counter()
for r in schools_raw:
    pname = PROV_ALIAS.get(r["province_name"], r["province_name"].replace("Prov. ", ""))
    pid = prov_by_name.get(pname)
    rid = reg_lookup.get((pid, kind_of(r["regency_name"]), norm_name(r["regency_name"]))) if pid else None
    if rid: raw_counts[rid] += 1
db_counts = dict(cur.execute("SELECT regency_id,count(*) FROM schools WHERE regency_id IS NOT NULL GROUP BY 1"))
assert raw_counts == db_counts, "hitungan regency DB != mentah"
bogor = cur.execute("SELECT r.name,(SELECT count(*) FROM schools s WHERE s.regency_id=r.id) "
                    "FROM regencies r WHERE r.name IN ('Kota Bogor','Kabupaten Bogor') ORDER BY r.name").fetchall()
print("Bogor:", bogor)
zero_kab = cur.execute("SELECT count(*) FROM regencies r WHERE r.kind='kabupaten' AND NOT EXISTS "
                       "(SELECT 1 FROM schools s WHERE s.regency_id=r.id)").fetchone()[0]
print("kabupaten 0 sekolah:", zero_kab)
print("persebaran total/rincian:", cur.execute(
    "SELECT row_kind,count(*),sum(accepted_count) FROM school_acceptance_reports GROUP BY 1").fetchall())
print("syarat pathway:", cur.execute(
    "SELECT pathway,count(*) FROM special_requirements GROUP BY 1").fetchall(),
    "nama kosong:", cur.execute(
    "SELECT count(*) FROM special_requirements WHERE program_name_raw IS NULL OR program_name_raw=''").fetchone()[0])

# ---------- ekspor CSV tabel berubah ----------
for t in ["schools", "school_acceptance_reports", "special_requirements"]:
    c = cur.execute(f"SELECT * FROM {t}")
    cols = [d[0] for d in c.description]
    data = c.fetchall()
    with open(os.path.join(BASE, f"{t}.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(cols); w.writerows(data)
    print("csv", t, len(data))
con.close()
print("selesai")
