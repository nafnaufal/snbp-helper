#!/usr/bin/env python3
"""Impor snapshot kuota sekolah 2027 (29 Des 2026) ke snbp.db.

Baca raw/kuota-sekolah-2027-2026-12-29/master2/*.b64 + manifest.csv.
Backup DB dulu. Sekolah NPSN baru (belum ada di master 2026) ditambahkan ke
schools dengan form inferensi dari awalan nama (ditandai di laporan), provinsi/
kab dari lokasi harvest bila cocok ke tabel wilayah, selain itu NULL.
school_quotas: satu baris per (sekolah, jurusan); 'Umum' -> major ''.
Snapshot 'announced', tahun 2027, erapor_bonus_pct 0 (persen tampil = dasar).
Idempoten: hapus school_quotas 2027/announced dari source ini sebelum impor ulang.
"""
import base64, csv, hashlib, json, pathlib, re, shutil, sqlite3, sys
from datetime import datetime, timezone

ROOT = pathlib.Path.home() / "workspace/snbp/data"
RAW = ROOT / "raw/kuota-sekolah-2027-2026-12-29"
DB = ROOT / "snbp.db"

def infer_form(name):
    n = name.upper()
    if n.startswith(("SLB", "SMTK", "SMAK", "SMAG", "SPK", "SMAg")) or "SLB" in n.split()[:1]:
        return "lainnya"
    if re.match(r"^(SMAN|SMAS|SMA)\b", n): return "SMA"
    if re.match(r"^(SMKN|SMKS|SMK)\b", n): return "SMK"
    if re.match(r"^(MAN|MAS|MA)\b", n): return "MA"
    if re.match(r"^MAK\b", n): return "MAK"
    return None

def norm(s):
    s = s.lower()
    s = re.sub(r"^(prov\.|provinsi)\s*", "", s)
    s = s.replace("d.k.i.", "daerah khusus ibukota").replace("d.i.", "daerah istimewa")
    s = s.replace("kab.", "kabupaten").replace("adm.", "administrasi")
    s = re.sub(r"[^a-z0-9 ]", " ", s)
    return re.sub(r"\s+", " ", s).strip()

def main():
    manifest = list(csv.DictReader(open(RAW / "manifest.csv")))
    kab_rows = [r for r in manifest if r["kind"] == "kuota_kab" and int(r["rows"]) > 0]
    if not kab_rows:
        sys.exit("manifest kosong / belum ada kab berhasil")

    backup = ROOT / f"backup-snbp-pra-kuota-2027-{datetime.now().strftime('%Y-%m-%d-%H%M')}.db"
    shutil.copy2(DB, backup)
    print("backup:", backup)

    con = sqlite3.connect(DB)
    con.execute("PRAGMA foreign_keys=ON")
    prov_by_norm = {norm(n): i for i, n in con.execute("SELECT id,name FROM provinces")}
    reg_by_norm = {}
    for rid, pid, name in con.execute("SELECT id,province_id,name FROM regencies"):
        reg_by_norm.setdefault(norm(name), []).append((rid, pid))
    # alias kab/kota: harvest "Kab. X"/"Kota X", DB "Kabupaten X"/"Kota X" (norm menyamakan kab.)
    school_by_npsn = {npsn: sid for sid, npsn in con.execute("SELECT id,npsn FROM schools WHERE npsn IS NOT NULL")}
    master_before = len(school_by_npsn)

    cur = con.execute(
        "INSERT INTO sources(name,base_url,kind,notes) VALUES(?,?,?,?)",
        ("SNPMB Kuota Sekolah 2027", "https://www.snpmb.id/snbp/kuota-sekolah", "official",
         "Snapshot announced 29 Des 2026 (masa sanggah s.d. 15 Jan 2027; ambil ulang pertengahan Jan). "
         "Endpoint publik dari JS halaman: /ajax/id:<kode_kab>/master:2. Raw+manifest di raw/kuota-sekolah-2027-2026-12-29/."))
    source_id = cur.lastrowid
    started = min(r["fetched_at_utc"] for r in kab_rows)
    cur = con.execute(
        "INSERT INTO scrape_runs(source_id,started_at,status) VALUES(?,?,?)",
        (source_id, started, "running"))
    run_id = cur.lastrowid
    con.execute("DELETE FROM school_quotas WHERE year=2027 AND snapshot='announced'")

    stats = dict(kab=0, schools_seen=0, quota_rows=0, new_schools=0, dup_npsn=0,
                 unmatched_region=0, form_inferred=0, form_null=0)
    seen_npsn = set()
    accreditation_counts = {}
    pct_counts = {}
    for r in kab_rows:
        prov_name, kab_name = [x.strip() for x in r["name"].split("/", 1)]
        data = json.loads(base64.b64decode((RAW / r["file"]).read_text().strip()))
        assert len(data) == int(r["rows"]), (r["code"], len(data), r["rows"])
        stats["kab"] += 1
        pid = prov_by_norm.get(norm(prov_name))
        rid = None
        cands = reg_by_norm.get(norm(kab_name), [])
        for cand_rid, cand_pid in cands:
            if pid is None or cand_pid == pid:
                rid, pid = cand_rid, cand_pid
                break
        for key, v in data.items():
            if not isinstance(v, dict):
                stats["no_data_entries"] = stats.get("no_data_entries", 0) + 1
                continue
            npsn = str(v["npsn"]).strip()
            stats["schools_seen"] += 1
            if npsn in seen_npsn:
                stats["dup_npsn"] += 1
                continue
            seen_npsn.add(npsn)
            sid = school_by_npsn.get(npsn)
            if sid is None:
                form = infer_form(v["nama sekolah"])
                stats["form_inferred" if form else "form_null"] += 1
                if pid is None and rid is None:
                    stats["unmatched_region"] += 1
                cur = con.execute(
                    "INSERT INTO schools(npsn,name,form,province_id,regency_id) VALUES(?,?,?,?,?)",
                    (npsn, v["nama sekolah"], form, pid, rid))
                sid = cur.lastrowid
                school_by_npsn[npsn] = sid
                stats["new_schools"] += 1
            pct = float(str(v["persen kuota"]).strip().rstrip("%"))
            accreditation_counts[v.get("akreditasi", "")] = accreditation_counts.get(v.get("akreditasi", ""), 0) + 1
            pct_counts[pct] = pct_counts.get(pct, 0) + 1
            raw_hash = hashlib.sha256(json.dumps(v, sort_keys=True, ensure_ascii=False).encode()).hexdigest()
            majors = v.get("jumlah total siswa") or {}
            quotas = v.get("kuota siswa") or {}
            if not majors:
                majors = {"Umum": None}
            for major, n_students in majors.items():
                con.execute(
                    """INSERT INTO school_quotas(school_id,year,major,accreditation,grade12_students,
                       quota_pct,erapor_bonus_pct,quota_students,snapshot,source_id,scrape_run_id,fetched_at,raw_hash)
                       VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)""",
                    (sid, 2027, "" if major == "Umum" else major, v.get("akreditasi") or None,
                     int(n_students) if n_students not in (None, "") else None, pct, 0,
                     int(quotas[major]) if quotas.get(major) not in (None, "") else None,
                     "announced", source_id, run_id, r["fetched_at_utc"], raw_hash))
                stats["quota_rows"] += 1
    finished = max(r["fetched_at_utc"] for r in kab_rows)
    con.execute("UPDATE scrape_runs SET finished_at=?,status=?,rows_seen=?,rows_changed=? WHERE id=?",
                (finished, "ok" if stats["kab"] >= 500 else "partial",
                 stats["schools_seen"], stats["quota_rows"], run_id))
    con.commit()

    # Verifikasi + rekonsiliasi ke raw
    q = lambda sql, *a: con.execute(sql, a).fetchone()[0]
    verify = {
        "master_schools_before": master_before,
        "schools_total_after": q("SELECT COUNT(*) FROM schools"),
        "schools_distinct_npsn": q("SELECT COUNT(DISTINCT npsn) FROM schools"),
        "quota_rows_db": q("SELECT COUNT(*) FROM school_quotas WHERE year=2027 AND snapshot='announced'"),
        "quota_schools_db": q("SELECT COUNT(DISTINCT school_id) FROM school_quotas WHERE year=2027 AND snapshot='announced'"),
        "fk_check": con.execute("PRAGMA foreign_key_check").fetchall(),
        "accreditation_counts": accreditation_counts,
        "pct_counts": pct_counts,
        **stats,
    }
    print(json.dumps(verify, indent=2, ensure_ascii=False))
    (RAW / "import-verify.json").write_text(json.dumps(verify, indent=2, ensure_ascii=False))
    con.close()

if __name__ == "__main__":
    main()
