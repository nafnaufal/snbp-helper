#!/usr/bin/env python3
"""Rakit primary data SNBP dari raw/*.csv ke snbp.db sesuai skema, ekspor CSV per tabel."""
import csv, os, re, sqlite3, unicodedata
from datetime import datetime, timezone

BASE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(BASE, "raw")
DB = os.path.join(BASE, "snbp.db")
NOW = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

def rows(name):
    with open(os.path.join(RAW, name), newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))

def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")

if os.path.exists(DB):
    os.remove(DB)
con = sqlite3.connect(DB)
con.execute("PRAGMA foreign_keys=ON")
with open(os.path.join(BASE, "..", "skema-database-snbp.sql"), encoding="utf-8") as f:
    con.executescript(f.read())

# --- provenance ---
sources = [
    ("Daftar PTN SNPMB 2026 via cekdayatampung + inferensi PTKIN 2027", "https://cekdayatampung.my.id/ptn", "media",
     "Rekonstruksi 159 PTN 2027 (76/44/39); 13 PTKIN tambahan berstatus inferensi, belum terverifikasi per nama. Lihat raw/ptn-wilayah-notes.md"),
    ("Dataset wilayah Indonesia (rujukan Kepmendagri 2025)", "https://github.com/prodhokter/dataset-wilayah-indonesia", "manual",
     "38 provinsi, 514 kab/kota, kode Kemendagri. Lihat raw/ptn-wilayah-notes.md"),
    ("Kepmendikdasmen 102/M/2025 (salinan publik, server resmi menolak koneksi)", "https://drive.google.com/file/d/1GT8xdULhZ6yf-sF9nX5vIfoLE2D0oQea", "official",
     "Salinan berstempel Biro Hukum, ukuran cocok dengan resmi di Pusmendik; belum dibandingkan byte-per-byte. Lihat raw/mapel-pendukung-notes.md"),
    ("SNPMB jadwal penting", "https://snpmb.id/jadwal-penting", "official", "Jadwal SNBP/SNBT 2027, diverifikasi 2026-12-20T17:18Z"),
    ("SNPMB unduhan", "https://www.snpmb.id/unduhan", "official", "Dokumen resmi 2027"),
    ("SNPMB Monitoring PDSS (pantau-snbp)", "https://www.snpmb.id/snbp/viewer-data-sekolah", "official",
     "Daftar sekolah siklus 2026 via endpoint publik /api/public/v1/pdss/school/finalization/search. Lihat raw/jadwal-pdss-notes.md"),
    ("BAN-PT direktori akreditasi institusi (sampel 5 PTN, verifikasi silang)", "https://www.banpt.or.id/direktori/institusi/pencarian_institusi.php", "official",
     "Sampel saja; pola form pencarian belum terverifikasi. Lihat raw/prodi-akreditasi-notes.md"),
]
src_id = {}
for name, url, kind, notes in sources:
    cur = con.execute("INSERT INTO sources(name,base_url,kind,notes) VALUES(?,?,?,?)", (name, url, kind, notes))
    src_id[name] = cur.lastrowid

def run(source_name, rows_seen, status="ok", error=None):
    con.execute("INSERT INTO scrape_runs(source_id,started_at,finished_at,status,rows_seen,rows_changed,error) VALUES(?,?,?,?,?,?,?)",
                (src_id[source_name], NOW, NOW, status, rows_seen, rows_seen, error))

# --- wilayah ---
prov = rows("provinces.csv"); reg = rows("regencies.csv")
con.executemany("INSERT INTO provinces(id,name) VALUES(?,?)", [(int(r["id"]), r["name"]) for r in prov])
con.executemany("INSERT INTO regencies(id,province_id,name,kind) VALUES(?,?,?,?)",
                [(int(r["id"]), int(r["province_id"]), r["name"], r["kind"]) for r in reg])
run(sources[1][0], len(prov) + len(reg))
prov_by_name = {r["name"]: int(r["id"]) for r in prov}

# --- PTN ---
ptn = rows("ptn159.csv")
uni_id = {}
for r in ptn:
    cur = con.execute(
        "INSERT INTO universities(name,short_name,kind,legal_status,province_id,city,website,slug) VALUES(?,?,?,?,?,?,?,?)",
        (r["name"], r["short_name"] or None, r["kind"], r["legal_status"] or None,
         prov_by_name.get(r["province_name"]), r["city"] or None, r["website"] or None, slug(r["name"])))
    uni_id[r["name"]] = cur.lastrowid
run(sources[0][0], len(ptn), status="partial", error="13 PTKIN 2027 inferensi, belum terverifikasi per nama")

# --- mapel pendukung ---
groups = rows("program_groups.csv"); supp = rows("supporting_subjects.csv")
group_id = {}
for r in groups:
    cur = con.execute("INSERT INTO program_groups(kepmen_no,cluster,name) VALUES(?,?,?)",
                      (int(r["kepmen_no"]), r["cluster"], r["name"]))
    group_id[int(r["kepmen_no"])] = cur.lastrowid
subj_id = {}
for name in sorted({r["subject_name"] for r in supp}):
    cur = con.execute("INSERT INTO subjects(name) VALUES(?)", (name,))
    subj_id[name] = cur.lastrowid
con.executemany("INSERT INTO supporting_subjects(program_group_id,subject_id,curriculum,note) VALUES(?,?,?,?)",
                [(group_id[int(r["kepmen_no"])], subj_id[r["subject_name"]], r["curriculum"], r["note"] or None) for r in supp])
run(sources[2][0], len(groups) + len(supp))

# --- jadwal + dokumen ---
sched = rows("schedule_events.csv")
con.executemany("INSERT INTO schedule_events(year,pathway,stage,starts_on,ends_on,note,source_url) VALUES(?,?,?,?,?,?,?)",
                [(int(r["year"]), r["pathway"], r["stage"], r["starts_on"], r["ends_on"] or None, r["note"] or None, r["source_url"]) for r in sched])
run(sources[3][0], len(sched))
docs = rows("documents.csv")
con.executemany("INSERT INTO documents(title,kind,year,url,fetched_at) VALUES(?,?,?,?,?)",
                [(r["title"], r["kind"], int(r["year"]), r["url"], NOW) for r in docs])
run(sources[4][0], len(docs))

# --- sekolah PDSS ---
PROV_ALIAS = {"Prov. D.K.I. Jakarta": "Daerah Khusus Ibukota Jakarta", "Prov. D.I. Yogyakarta": "Daerah Istimewa Yogyakarta"}
def norm_regency(s):
    s = s.lower()
    s = re.sub(r"^(kabupaten|kab\.|kota adm\.|kota administrasi|kota)\s+", "", s)
    s = s.replace("adm. kep. seribu", "kepulauan seribu").replace("administrasi ", "")
    s = s.replace("padang sidempuan", "padangsidimpuan")
    return re.sub(r"[^a-z0-9]+", "", s)  # tanpa spasi: Tanjungbalai=Tanjung Balai, Palangkaraya=Palangka Raya
reg_lookup = {}
for r in reg:
    reg_lookup[(int(r["province_id"]), norm_regency(r["name"]))] = int(r["id"])

schools = rows("schools_pdss.csv")
FORM_MAP = {"SMA": "SMA", "SMK": "SMK", "MA": "MA", "MAK": "MAK"}  # SMTK/SMAK/SMAg.K/SPK SMA -> lainnya
matched_reg = 0; unmatched_examples = []
school_rows, status_rows = [], []
for r in schools:
    pname = PROV_ALIAS.get(r["province_name"], r["province_name"].replace("Prov. ", ""))
    pid = prov_by_name.get(pname)  # Luar Negeri -> None
    rid = reg_lookup.get((pid, norm_regency(r["regency_name"]))) if pid else None
    if rid: matched_reg += 1
    elif pid and len(unmatched_examples) < 10: unmatched_examples.append((r["province_name"], r["regency_name"]))
    school_rows.append((r["npsn"], r["name"], FORM_MAP.get(r["form"], "lainnya"), pid, rid, slug(r["name"])))
    status_rows.append((r["npsn"], r["status"], r["erapor"]))
con.executemany("INSERT INTO schools(npsn,name,form,province_id,regency_id,slug) VALUES(?,?,?,?,?,?)", school_rows)
id_by_npsn = {npsn: i for i, npsn in con.execute("SELECT id,npsn FROM schools")}
con.executemany(
    "INSERT INTO school_pdss_status(school_id,year,finalized,fill_method,checked_at,source_id) VALUES(?,2026,?,?,?,?)",
    [(id_by_npsn[npsn], 1 if st == "Pengisian Selesai" else 0, "erapor" if er == "Ya" else None, NOW, src_id[sources[5][0]])
     for npsn, st, er in status_rows])
run(sources[5][0], len(schools))
print(f"regency matched {matched_reg}/{len(schools)}; unmatched examples: {unmatched_examples}")

# --- akreditasi sampel ---
akred = rows("akreditasi-institusi-sampel.csv")
for r in akred:
    con.execute("INSERT INTO accreditations(entity_kind,entity_id,grade,decree_no,year,valid_until,source_id,fetched_at) VALUES('university',?,?,?,?,?,?,?)",
                (uni_id[r["university_name"]], r["grade"], r["decree_no"], int(r["year"]),
                 int(r["valid_until"][:4]), src_id[sources[6][0]], NOW))
run(sources[6][0], len(akred), status="partial", error="Sampel 5 PTN; valid_until disimpan sebagai tahun (skema INTEGER), tanggal penuh di raw CSV")

# --- search index ---
con.executemany("INSERT INTO search_index(entity_kind,entity_id,title,subtitle) VALUES('university',?,?,?)",
                [(uni_id[r["name"]], r["name"], f"{r['short_name']} {r['province_name']}") for r in ptn])
con.executemany("INSERT INTO search_index(entity_kind,entity_id,title,subtitle) VALUES('school',?,?,?)",
                [(id_by_npsn[r["npsn"]], r["name"], r["npsn"]) for r in schools])
con.executemany("INSERT INTO search_index(entity_kind,entity_id,title,subtitle) VALUES('program_group',?,?,?)",
                [(group_id[int(r["kepmen_no"])], r["name"], r["cluster"]) for r in groups])

con.commit()

# --- verifikasi + ekspor CSV per tabel utama ---
tables = ["sources", "scrape_runs", "provinces", "regencies", "universities", "program_groups",
          "subjects", "supporting_subjects", "schools", "school_pdss_status", "schedule_events",
          "documents", "accreditations"]
print("FK check:", con.execute("PRAGMA foreign_key_check").fetchall() or "ok")
for t in tables:
    cur = con.execute(f"SELECT * FROM {t}")
    cols = [d[0] for d in cur.description]
    data = cur.fetchall()
    with open(os.path.join(BASE, f"{t}.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(cols); w.writerows(data)
    print(t, len(data))
print("PTN per kind:", con.execute("SELECT kind,count(*) FROM universities GROUP BY kind").fetchall())
print("dup NPSN:", con.execute("SELECT count(*) FROM (SELECT npsn FROM schools GROUP BY npsn HAVING count(*)>1)").fetchone()[0])
print("dup slug PTN:", con.execute("SELECT count(*) FROM (SELECT slug FROM universities GROUP BY slug HAVING count(*)>1)").fetchone()[0])
print("schools tanpa provinsi:", con.execute("SELECT count(*) FROM schools WHERE province_id IS NULL").fetchone()[0])
print("schools tanpa regency:", con.execute("SELECT count(*) FROM schools WHERE regency_id IS NULL").fetchone()[0])
con.close()
print("db:", DB, os.path.getsize(DB), "bytes; assembled", NOW)
