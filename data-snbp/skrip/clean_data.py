#!/usr/bin/env python3
"""Pembersihan sisa temuan audit SNBP dari berkas mentah existing. Idempoten sebisa mungkin."""
import csv, re, sqlite3, unicodedata
from pathlib import Path
BASE = Path(__file__).parent
DB = BASE / "snbp.db"
con = sqlite3.connect(DB); con.row_factory = sqlite3.Row
cur = con.cursor()
stats = {}
def add_col(table, col, decl):
    cols = [r[1] for r in cur.execute(f"PRAGMA table_info({table})")]
    if col not in cols:
        cur.execute(f"ALTER TABLE {table} ADD COLUMN {col} {decl}")
def slugify(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower()
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", s)).strip("-")

# ---------- 1. Persebaran ----------
add_col("school_acceptance_reports", "purity_flag", "TEXT NOT NULL DEFAULT 'pure' CHECK (purity_flag IN ('pure','pure_adjusted','mixed_unseparated','unknown'))")
add_col("school_acceptance_reports", "caveat_flags", "TEXT NOT NULL DEFAULT ''")
md = (BASE/"raw/clean-persebaran-agregat.md").read_text()
block = md.split("```csv\n",1)[1].split("\n```",1)[0]
rows = list(csv.DictReader(block.splitlines()))
assert len(rows) == 84, len(rows)
for r in rows:
    rid = int(r["id"])
    cur.execute("UPDATE school_acceptance_reports SET purity_flag=?, caveat_flags=? WHERE id=?",
                (r["purity_flag"], r["caveat_flags"], rid))
    if "→complete" in r["coverage_action"]:
        cur.execute("UPDATE school_acceptance_reports SET coverage='complete' WHERE id=?", (rid,))
# SMAN 101
old = cur.execute("SELECT accepted_count,note FROM school_acceptance_reports WHERE id=166").fetchone()
if old[0] == 10:
    cur.execute("""UPDATE school_acceptance_reports SET accepted_count=18,
      note='Dikoreksi 10->18 dari daftar penuh halaman sumber (audit lapis 3b): ITB 1, UB 1, UPI 1, UNTIRTA 1, UNJ 9, IPB 3, UNS 1, UNSIKA 1 = 18. Tetap partial: sumber tidak menyebut total sekolah, 18 adalah jumlah daftar terbit.'
      WHERE id=166""")
stats["persebaran_flag"] = len(rows)
stats["sman101"] = f"{old[0]}->18"

# ---------- 3. Agregat ----------
add_col("aggregate_stats", "note", "TEXT NOT NULL DEFAULT ''")
add_col("aggregate_stats", "value_kind", "TEXT NOT NULL DEFAULT 'printed' CHECK (value_kind IN ('printed','derived_sum'))")
cur.execute("UPDATE aggregate_stats SET accepted=60020 WHERE id=32 AND accepted IS NULL")
notes = {
 1:"accepted 178.981 turunan (155.543+23.438), tidak tercetak sebagai satu angka.",
 13:"accepted 64.471 turunan (53.897+10.574), dikonfirmasi paparan KIPK. Dimensi kip tidak aditif antar jenis PTN (peserta bisa memilih akademik+vokasi).",
 14:"Kanonis pendaftar KIP akademik 2026 = 273.980 (slide hasil; persen tercetak 19,67% memakai penyebut ini). Alternatif tren 285.504, selisih 11.524, definisi tren lebih luas. Persen KIP penyebutnya pendaftar KIP, bukan total lulus.",
 15:"Persen KIP penyebutnya pendaftar KIP. Dimensi kip per jenis PTN tidak aditif.",
 16:"eligible 33.045 = status bantuan DTSEN desil 1-4 di antara lulus KIP, BUKAN eligible SNBP. Jangan dicampur eligible total.",
 17:"accepted 173.028 turunan. Eligible SNBP 2025.",
 29:"applicants jenjang 2025 = pilihan pertama saja; pilihan kedua per jenjang tidak dimasukkan.",
 30:"applicants jenjang 2025 = pilihan pertama saja.",
 31:"applicants jenjang 2025 = pilihan pertama saja.",
 32:"accepted 60.020 turunan kanonis (50.553+9.467, versi siaran pers hasil 2025). Alternatif versi tren paparan 2026: 57.518.",
 33:"Kanonis KIP diterima akademik 2025 = 50.553 (siaran pers hasil 2025); alternatif tren 48.051, selisih 2.502. applicants sengaja NULL: alternatif tren 253.351 (definisi beda) dan kutipan media +-242.827 (non-resmi) tidak diimpor; isi hanya bila PDF paparan 2025 resmi ketemu. Persen KIP penyebutnya pendaftar KIP.",
 34:"Persen KIP penyebutnya pendaftar KIP. Dimensi kip per jenis PTN tidak aditif.",
 35:"Kanonis total diterima 2024 = 156.434 (tren paparan 2026, klasifikasi konsisten antar-tahun); alternatif kutipan siaran 2024 = 156.029, selisih 405. accepted turunan (136.464+19.970).",
 41:"Baris 2024 definisi tren paparan 2026. Alternatif kutipan siaran 2024: applicants 659.217, accepted 126.421. Dimensi jenis_ptn applicants tidak aditif (peserta bisa memilih akademik+vokasi).",
 42:"Baris 2024 definisi tren paparan 2026. Alternatif kutipan siaran 2024: applicants 112.599, accepted 29.608. Applicants jenis PTN tidak aditif.",
 43:"accepted 47.092 turunan tren (39.489+7.603); alternatif kutipan siaran 2024 = 49.371.",
 44:"Baris 2024 definisi tren. Alternatif siaran 2024 accepted 39.056. applicants 202.740 definisi tren yang lebih luas; jangan buat tren KIP akademik mencampur definisi tren dan hasil.",
 45:"Baris 2024 definisi tren. Alternatif siaran 2024 accepted 10.315. Dimensi kip per jenis PTN tidak aditif.",
}
for i, n in notes.items():
    cur.execute("UPDATE aggregate_stats SET note=? WHERE id=?", (n, i))
# note tidak aditif untuk dimensi jenis_ptn/pilihan/kip yang belum bernote
cur.execute("""UPDATE aggregate_stats SET note='Dimensi ini tumpang tindih dengan dimensi lain; applicants tidak aditif antar jenis PTN/pilihan (satu peserta bisa memilih akademik+vokasi). Accepted aditif.'
  WHERE note='' AND dimension IN ('jenis_ptn','pilihan','kip')""")
cur.execute("UPDATE aggregate_stats SET value_kind='derived_sum' WHERE id IN (1,13,17,32,35,43)")
stats["agregat_note"] = cur.execute("SELECT count(*) FROM aggregate_stats WHERE note<>''").fetchone()[0]

# ---------- 4. Prodi 108 ----------
md2 = (BASE/"raw/clean-prodi-akreditasi-ptn.md").read_text()
applied = []
for line in md2.splitlines():
    m = re.match(r"\| (\d+) \|.*TERAPKAN → (\d+)", line)
    if m: applied.append((int(m.group(1)), int(m.group(2))))
assert len(applied) == 14, applied
for pid, gid in applied:
    cur.execute("""UPDATE study_programs SET program_group_id=?,
      note=COALESCE(note,'') || ' [Pembersihan 2026-12-27: dipetakan ke kelompok ' || ? ||
      ' karena padanan pasti berbasis kode PDDikti/nama, lihat raw/clean-prodi-akreditasi-ptn.md]'
      WHERE id=? AND program_group_id IS NULL""", (gid, gid, pid))
stats["prodi_dipetakan"] = len(applied)
# alasan eksplisit 94 sisanya
def reason(name):
    n = name.lower()
    if any(k in n for k in ["kecantikan","kosmetik","tata rias"]): return "tidak ada kelompok kecantikan/kosmetik yang pasti di Kepmen 102/M/2025"
    if "fisikawan medik" in n: return "Fisikawan Medik tidak punya kelompok pasti di Kepmen (bukan Kedokteran/Fisika murni)"
    if any(k in n for k in ["quran","qur'an","tafsir","hadis","hadist","dirasat","tasawuf","studi islam","islam","syariah","mazhab","fiqh","ushuluddin","akidah","dakwah","filsafat islam"]):
        return "studi keagamaan Islam: tidak ada kelompok agama/teologi di Kepmen 102/M/2025, tidak dipaksakan ke Filsafat"
    return "nama ambigu, padanan kelompok Kepmen tidak pasti dari berkas mentah"
cnt = 0
for r in cur.execute("SELECT id,name,note FROM study_programs WHERE program_group_id IS NULL").fetchall():
    tag = f" [Pembersihan 2026-12-27: tetap tak terpetakan — {reason(r['name'])}]"
    if tag.strip() not in (r["note"] or ""):
        cur.execute("UPDATE study_programs SET note=COALESCE(note,'')||? WHERE id=?", (tag, r["id"])); cnt += 1
stats["prodi_tetap_null_beralasan"] = cnt

# ---------- 5. Akreditasi ----------
add_col("accreditations", "verification_status", "TEXT CHECK (verification_status IN ('terverifikasi_sk','peringkat_saja','kosong','kedaluwarsa_perlu_cek'))")
add_col("accreditations", "verification_note", "TEXT")
cur.execute("""UPDATE accreditations SET verification_status='peringkat_saja',
  verification_note='Peringkat fallback Portal Data Kemdiktisaintek 2025 (TA 2024), bukan baris direktori BAN-PT; tanpa nomor SK/kedaluwarsa terverifikasi.'
  WHERE entity_kind='university' AND grade IS NOT NULL""")
cur.execute("""UPDATE accreditations SET verification_status='terverifikasi_sk',
  verification_note='Nomor SK + kedaluwarsa dari sampel SK 21 Des 2026; belum dicek ulang ke direktori BAN-PT (tidak terjangkau dari VM).'
  WHERE entity_kind='university' AND decree_no IS NOT NULL AND decree_no<>''""")
cur.execute("""UPDATE accreditations SET verification_status='kedaluwarsa_perlu_cek',
  verification_note='Kedaluwarsa tercatat 2026-12-21 sudah lewat; terindikasi SK baru Unggul s.d. Des 2027 dari cuplikan direktori, belum terverifikasi langsung. Jangan tampilkan sebagai akreditasi berlaku.'
  WHERE entity_kind='university' AND entity_id=(SELECT id FROM universities WHERE name='Universitas Lampung')""")
# 14 baris kosong berpenanda
missing = cur.execute("""SELECT u.id,u.name FROM universities u
  LEFT JOIN accreditations a ON a.entity_kind='university' AND a.entity_id=u.id WHERE a.id IS NULL""").fetchall()
for u in missing:
    cur.execute("""INSERT INTO accreditations(entity_kind,entity_id,grade,decree_no,year,valid_until,source_id,fetched_at,verification_status,verification_note)
      VALUES('university',?,NULL,NULL,NULL,NULL,NULL,NULL,'kosong',
      'Tidak ketemu di Portal Data 2025; direktori BAN-PT tidak terjangkau dari VM 27 Des 2026. Kosong berarti belum terverifikasi, bukan tidak terakreditasi.')""", (u["id"],))
stats["akreditasi_baris_kosong_baru"] = len(missing)

# ---------- 6. PTKIN inferensi ----------
add_col("universities", "snpmb_2027_status", "TEXT CHECK (snpmb_2027_status IN ('peserta_2026_asumsi_lanjut','inferensi_ptkin_belum_terverifikasi','terverifikasi_peserta_2027'))")
cur.execute("UPDATE universities SET snpmb_2027_status='peserta_2026_asumsi_lanjut' WHERE id BETWEEN 1 AND 146")
cur.execute("UPDATE universities SET snpmb_2027_status='inferensi_ptkin_belum_terverifikasi' WHERE id BETWEEN 147 AND 159")
stats["ptkin_inferensi"] = cur.execute("SELECT count(*) FROM universities WHERE snpmb_2027_status='inferensi_ptkin_belum_terverifikasi'").fetchone()[0]

# ---------- 2. UKT: masuk 996 + normalisasi ----------
# rebuild tuition_fees: academic_year boleh NULL, kolom penanda baru
cols = [r[1] for r in cur.execute("PRAGMA table_info(tuition_fees)")]
if "year_basis" not in cols:
    cur.execute("""CREATE TABLE tuition_fees_new (
      id INTEGER PRIMARY KEY, study_program_id INTEGER NOT NULL REFERENCES study_programs(id),
      academic_year TEXT, year_label_raw TEXT, year_basis TEXT,
      pathway TEXT, pathway_detail TEXT, also_applies_to TEXT,
      group_no INTEGER NOT NULL, group_kind TEXT NOT NULL DEFAULT 'golongan',
      amount_idr INTEGER NOT NULL, ipi_min_idr INTEGER, ipi_max_idr INTEGER, ipi_status TEXT,
      source_id INTEGER REFERENCES sources(id), source_url TEXT, fetched_at TEXT, note TEXT,
      UNIQUE (study_program_id, academic_year, pathway, group_no))""")
    cur.execute("""INSERT INTO tuition_fees_new(id,study_program_id,academic_year,year_label_raw,pathway,group_no,amount_idr,ipi_min_idr,ipi_max_idr,source_id,source_url,fetched_at,note)
      SELECT id,study_program_id,academic_year,academic_year,pathway,group_no,amount_idr,ipi_min_idr,ipi_max_idr,source_id,source_url,fetched_at,note FROM tuition_fees""")
    cur.execute("DROP TABLE tuition_fees"); cur.execute("ALTER TABLE tuition_fees_new RENAME TO tuition_fees")
masuk = list(csv.DictReader(open(BASE/"raw/clean-ukt-masuk.csv"))) if cur.execute("SELECT count(*) FROM tuition_fees").fetchone()[0] < 7001 else []
ins = 0
for r in masuk:
    note = (r["note"] or "") + f" [Padanan tingkat {r['tingkat_padanan']}: {r['alasan_padanan']}]"
    cur.execute("""INSERT OR IGNORE INTO tuition_fees(study_program_id,academic_year,year_label_raw,pathway,group_no,amount_idr,ipi_min_idr,ipi_max_idr,source_url,note)
      VALUES(?,?,?,?,?,?,?,?,?,?)""",
      (int(r["study_program_id"]), r["academic_year"] or None, r["academic_year"] or None,
       r["pathway"] or None, int(r["group_no"]), int(r["amount_idr"]),
       int(r["ipi_min_idr"]) if r["ipi_min_idr"] else None,
       int(r["ipi_max_idr"]) if r["ipi_max_idr"] else None, r["source_url"], note))
    ins += cur.rowcount
stats["ukt_baris_masuk"] = ins
# normalisasi tahun/jalur semua baris berdasarkan PTN
uni = {r["id"]: r["name"] for r in cur.execute("SELECT sp.id, u.name FROM study_programs sp JOIN universities u ON u.id=sp.university_id")}
year_rule = {  # nama PTN -> (academic_year final atau 'KEEP', year_basis)
 "Universitas Sumatera Utara": ("KEEP","eksplisit_sumber"),
 "Universitas Hasanuddin": ("KEEP","dinyatakan_notes"), "Universitas Padjadjaran": ("KEEP","dinyatakan_notes"),
 "Universitas Indonesia": ("KEEP","dinyatakan_notes"), "Universitas Gadjah Mada": ("KEEP","dinyatakan_notes"),
 "Universitas Airlangga": ("KEEP","dinyatakan_notes"), "Universitas Diponegoro": ("KEEP","nama_berkas"),
 "Universitas Brawijaya": (None,"tahun_seleksi_tanpa_TA_eksplisit"),
 "Universitas Sebelas Maret": (None,"tahun_seleksi_tanpa_TA_eksplisit"),
 "Universitas Negeri Yogyakarta": (None,"tidak_terbukti"),
}
for r in cur.execute("SELECT id,study_program_id,academic_year,year_label_raw,pathway,group_no,ipi_min_idr,ipi_max_idr,note FROM tuition_fees").fetchall():
    name = uni[r["study_program_id"]]
    ay, basis = year_rule.get(name, ("KEEP","dinyatakan_notes"))
    label = r["year_label_raw"] or r["academic_year"]
    final_ay = r["academic_year"] if ay == "KEEP" else None
    pathway = r["pathway"] or "TIDAK_DIBEDAKAN_SUMBER"
    note = r["note"] or ""
    detail = also = None
    if "UM CBT" in note or "PBU" in note: detail = "UM_CBT_PBU"
    if "Jalur Ujian" in note: detail = "JALUR_UJIAN"
    if "non-subsidi" in note.lower() or "non subsidi" in note.lower(): detail = "MANDIRI_NON_SUBSIDI"
    if name == "Universitas Brawijaya" and pathway == "MANDIRI": detail = "LAMPIRAN_II_SELEKSI_MANDIRI"
    if name == "Universitas Diponegoro" and pathway == "SNBP/SNBT":
        also = "UM_SBUB;UM_JPSV" if "JPSV" in note else "UM_SBUB"
    if name == "Universitas Hasanuddin" and pathway == "SNBP/SNBT": also = "MANDIRI_PRESTASI"
    gkind = "tarif_tunggal" if (name == "Universitas Hasanuddin" and pathway in ("MANDIRI","KELAS_INTERNASIONAL") and r["group_no"] == 1) else "golongan"
    mn, mx = r["ipi_min_idr"], r["ipi_max_idr"]
    if name == "Universitas Gadjah Mada" and pathway == "MANDIRI": ipi = "rentang_bidang_belum_dipetakan"
    elif name == "Universitas Sebelas Maret": ipi = "rentang_kemampuan_1_3"
    elif mn is None and name == "Universitas Brawijaya" and pathway == "MANDIRI": ipi = "belum_diambil"
    elif mn is None and name == "Universitas Negeri Yogyakarta": ipi = "sesuai_kesanggupan_tanpa_nominal"
    elif mn is None: ipi = "tidak_ada_jalur_ini"
    elif mn == mx: ipi = "per_golongan" if gkind == "golongan" else "tunggal"
    else: ipi = "rentang"
    cur.execute("""UPDATE tuition_fees SET academic_year=?, year_label_raw=?, year_basis=?, pathway=?,
      pathway_detail=?, also_applies_to=?, group_kind=?, ipi_status=? WHERE id=?""",
      (final_ay, label, basis, pathway, detail, also, gkind, ipi, r["id"]))
stats["ukt_total"] = cur.execute("SELECT count(*) FROM tuition_fees").fetchone()[0]

# ---------- 7. Normalisasi umum ----------
add_col("schools", "form_raw", "TEXT")
add_col("schools", "display_name", "TEXT")
add_col("study_programs", "display_name", "TEXT")
raw_schools = {r["npsn"]: r for r in csv.DictReader(open(BASE/"raw/schools_pdss.csv"))}
form_changed = 0
for r in cur.execute("SELECT id,npsn,name,form FROM schools").fetchall():
    raw = raw_schools.get(r["npsn"])
    disp = re.sub(r"\s+", " ", r["name"]).strip()
    if raw and raw["form"] != r["form"]:
        cur.execute("UPDATE schools SET form_raw=?, display_name=? WHERE id=?", (raw["form"], disp, r["id"])); form_changed += 1
    else:
        cur.execute("UPDATE schools SET form_raw=?, display_name=? WHERE id=?", (r["form"], disp, r["id"]))
stats["sekolah_bentuk_asli_dipulihkan"] = form_changed
for r in cur.execute("SELECT id,name FROM study_programs").fetchall():
    cur.execute("UPDATE study_programs SET display_name=? WHERE id=?", (re.sub(r"\s+"," ",r["name"]).strip(), r["id"]))
# slug sekolah duplikat -> sufiks NPSN
dups = cur.execute("SELECT slug FROM schools WHERE slug IS NOT NULL GROUP BY slug HAVING count(*)>1").fetchall()
slug_changed = 0
for d in dups:
    for r in cur.execute("SELECT id,npsn FROM schools WHERE slug=? ORDER BY id", (d[0],)).fetchall():
        cur.execute("UPDATE schools SET slug=? WHERE id=?", (f"{d[0]}-{slugify(r['npsn'])}", r["id"])); slug_changed += 1
stats["slug_sekolah_disufiks"] = slug_changed
cur.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_schools_slug ON schools(slug)")
# slug prodi
uni_slug = {}
for u in cur.execute("SELECT id,name,short_name,slug FROM universities").fetchall():
    uni_slug[u["id"]] = u["slug"] or slugify(u["short_name"] or u["name"])
seen = {}
for r in cur.execute("SELECT id,university_id,name,degree FROM study_programs ORDER BY id").fetchall():
    base = f"{uni_slug[r['university_id']]}-{slugify(r['name'])}-{r['degree'].lower()}"
    s = base; i = 2
    while s in seen: s = f"{base}-{i}"; i += 1
    seen[s] = r["id"]
    cur.execute("UPDATE study_programs SET slug=? WHERE id=?", (s, r["id"]))
stats["slug_prodi"] = len(seen)
cur.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_programs_slug ON study_programs(slug)")
# is_portfolio kelompok Seni (1) + Keolahragaan (49)
cur.execute("UPDATE study_programs SET is_portfolio=1 WHERE program_group_id IN (1,49)")
stats["is_portfolio"] = cur.execute("SELECT count(*) FROM study_programs WHERE is_portfolio=1").fetchone()[0]

con.commit()

# ---------- search_index bangun ulang ----------
cur.execute("DELETE FROM search_index")
for r in list(cur.execute("SELECT id,name,short_name FROM universities")):
    cur.execute("INSERT INTO search_index(entity_kind,entity_id,title,subtitle) VALUES('university',?,?,?)",
                (r["id"], r["name"], r["short_name"] or ""))
for r in list(cur.execute("""SELECT sp.id,sp.name,sp.degree,u.name uni,COALESCE(pg.name,'') grp
    FROM study_programs sp JOIN universities u ON u.id=sp.university_id
    LEFT JOIN program_groups pg ON pg.id=sp.program_group_id""")):
    cur.execute("INSERT INTO search_index(entity_kind,entity_id,title,subtitle) VALUES('study_program',?,?,?)",
                (r["id"], r["name"], f"{r['uni']} {r['degree']} {r['grp']}"))
for r in list(cur.execute("SELECT id,name,npsn FROM schools")):
    cur.execute("INSERT INTO search_index(entity_kind,entity_id,title,subtitle) VALUES('school',?,?,?)",
                (r["id"], r["name"], r["npsn"] or ""))
for r in list(cur.execute("SELECT id,name FROM program_groups")):
    cur.execute("INSERT INTO search_index(entity_kind,entity_id,title,subtitle) VALUES('program_group',?,?,'')",
                (r["id"], r["name"]))
con.commit()
stats["search_index"] = cur.execute("SELECT count(*) FROM search_index").fetchone()[0]

# ---------- ekspor CSV tabel berubah ----------
for table in ["universities","study_programs","accreditations","aggregate_stats",
              "school_acceptance_reports","tuition_fees","schools"]:
    rows = cur.execute(f"SELECT * FROM {table} ORDER BY id").fetchall()
    with open(BASE/f"{table}.csv","w",newline="") as f:
        w = csv.writer(f); w.writerow(rows[0].keys()); w.writerows([tuple(r) for r in rows])
    stats[f"csv_{table}"] = len(rows)
print(stats)
print("integrity", cur.execute("PRAGMA integrity_check").fetchone()[0])
print("fk", len(cur.execute("PRAGMA foreign_key_check").fetchall()))
con.close()
