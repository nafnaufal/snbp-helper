#!/usr/bin/env python3
"""Validasi + pembersihan riwayat SNBP 2021-2026 (27 Des 2026).

Menerapkan usulan padanan pasti dari raw/validasi-pemadanan.csv, memberi
alasan eksplisit untuk kode ambigu/tidak ada padanan, dan memasang
caveat_flags yang bisa difilter. Angka daya tampung/peminat/diterima
tidak diubah: tidak ada baris yang terbukti salah salin.
"""
import csv
import sqlite3
from pathlib import Path

BASE = Path(__file__).parent
DB = BASE / "snbp.db"

con = sqlite3.connect(DB)
con.row_factory = sqlite3.Row
cur = con.cursor()

# Kolom penanda ambigu/anomali yang bisa difilter downstream.
cols = [r[1] for r in cur.execute("PRAGMA table_info(program_offerings)")]
if "caveat_flags" not in cols:
    cur.execute(
        "ALTER TABLE program_offerings ADD COLUMN caveat_flags TEXT NOT NULL DEFAULT ''"
    )

rows = list(csv.DictReader(open(BASE / "raw/validasi-pemadanan.csv", encoding="utf-8")))

# Koreksi Haluoleo dulu: kode S1 17511016 pada 2021-2022 menempel ke entri
# D3 (id 1076); kosongkan supaya indeks unik tidak bentrok saat penerapan.
cur.execute(
    "UPDATE program_offerings SET study_program_id=NULL "
    "WHERE code_in_year='17511016' AND study_program_id=1076"
)
haluoleo_cleared = cur.rowcount

applied_codes = applied_rows = 0
for r in rows:
    if r["klasifikasi"] != "padanan_pasti":
        continue
    cur.execute(
        """UPDATE program_offerings
           SET study_program_id=?, match_status='cocok_validasi_nama',
               note=note || '; padanan validasi: ' || ?
           WHERE code_in_year=? AND match_status<>'cocok_validasi_nama'""",
        (int(r["study_program_id_usulan"]), r["alasan"], r["code_in_year"]),
    )
    if cur.rowcount:
        applied_codes += 1
        applied_rows += cur.rowcount

# Kode ambigu / tidak ada padanan: alasan eksplisit per kode di note,
# match_status dipertahankan supaya tetap bisa difilter.
reason_rows = 0
for r in rows:
    if r["klasifikasi"] == "padanan_pasti":
        continue
    cur.execute(
        """UPDATE program_offerings
           SET note=note || '; ' || ? || ': ' || ?
           WHERE code_in_year=? AND note NOT LIKE '%: ' || ? || '%'""",
        (r["klasifikasi"], r["alasan"], r["code_in_year"], r["alasan"][:40]),
    )
    reason_rows += cur.rowcount

# Provenance per sel untuk 20 prodi terlaris 2026: peminat/diterima hanya
# dari junio (paparan resmi), bukan tiga penyalin.
cur.execute(
    """UPDATE program_offerings
       SET note=note || '; peminat/diterima 2026 dari paparan resmi via junio'
       WHERE year=2026 AND applicants IS NOT NULL
         AND note NOT LIKE '%paparan resmi via junio%'"""
)
top20_rows = cur.rowcount

# caveat_flags: token dipisah ';', dibangun ulang dari nol agar idempoten.
cur.execute("UPDATE program_offerings SET caveat_flags=''")
flag_sql = [
    ("diterima_melebihi_daya_tampung",
     "accepted IS NOT NULL AND capacity IS NOT NULL AND accepted>capacity"),
    ("diterima_jauh_di_atas_daya_tampung",
     "accepted IS NOT NULL AND capacity>0 AND accepted>1.5*capacity"),
    ("peminat_nol", "applicants=0"),
    ("diterima_nol", "accepted=0"),
    ("kapasitas_kosong_tidak_membuka_snbp", "year=2026 AND capacity IS NULL"),
    ("peminat_diterima_2026_paparan_resmi",
     "year=2026 AND applicants IS NOT NULL"),
    ("prodi_belum_terpadankan",
     "match_status IN ('prodi_tidak_terpadankan','ambigu_dua_kode_satu_prodi_db')"),
]
flag_counts = {}
for token, cond in flag_sql:
    cur.execute(
        f"""UPDATE program_offerings
            SET caveat_flags = CASE WHEN caveat_flags='' THEN ?
                                    ELSE caveat_flags || ';' || ? END
            WHERE {cond}""",
        (token, token),
    )
    flag_counts[token] = cur.rowcount

# Lubang tahun di tengah riwayat (39 kode): tandai semua baris kodenya.
years_by_code = {}
for code, year in cur.execute(
    "SELECT code_in_year, year FROM program_offerings"
):
    years_by_code.setdefault(code, set()).add(year)
gap_codes = [
    code for code, ys in years_by_code.items()
    if set(range(min(ys), 2026)) - ys
]
gap_rows = 0
for code in gap_codes:
    cur.execute(
        """UPDATE program_offerings
           SET caveat_flags = CASE WHEN caveat_flags='' THEN 'lubang_tahun_riwayat'
                                   ELSE caveat_flags || ';lubang_tahun_riwayat' END
           WHERE code_in_year=?""",
        (code,),
    )
    gap_rows += cur.rowcount
flag_counts["lubang_tahun_riwayat"] = gap_rows

con.commit()

print("haluoleo_cleared", haluoleo_cleared)
print("applied_codes", applied_codes, "applied_rows", applied_rows)
print("reason_rows", reason_rows)
print("top20_rows", top20_rows)
print("gap_codes", len(gap_codes))
for k, v in flag_counts.items():
    print("flag", k, v)
for r in cur.execute(
    "SELECT match_status, count(*), count(DISTINCT code_in_year) "
    "FROM program_offerings GROUP BY 1"
):
    print("match_status", tuple(r))
print("integrity", cur.execute("PRAGMA integrity_check").fetchone()[0])
print("fk_violations", len(cur.execute("PRAGMA foreign_key_check").fetchall()))
con.close()
