#!/usr/bin/env python3
"""Harvest kuota sekolah SNBP 2027 dari endpoint publik halaman resmi.

Endpoint dari JS inline publik https://www.snpmb.id/snbp/kuota-sekolah:
  GET /ajax/id:0/master:0, /ajax/id:<prov>/master:1, /ajax/id:<kab>/master:2
Respons base64 JSON. Tanpa login/captcha. Jeda 2 detik antar-request, satu-satu.
Server rilis 29 Des sore sering 502/503/504: retry maks 3x per pass per request dengan
backoff 5/15 detik, lalu lanjut dan catat gagal di failures.txt.
Catatan: host www.snpmb.id (yang dipakai JS halaman) banyak 502/504 sore 29 Des,
sedangkan host resmi yang sama tanpa www (snpmb.id) menjawab normal untuk endpoint
yang sama (uji DIY + Jakarta Pusat, ukuran respons identik dengan pilot www).
Harvest memakai snpmb.id.
Resume: .b64 valid yang sudah ada tidak diambil ulang.
"""
import base64, csv, hashlib, json, pathlib, time, urllib.request, urllib.error
from datetime import datetime, timezone

BASE = pathlib.Path(__file__).resolve().parent
DELAY = 2.0
BACKOFF = [10]
UA = "Mozilla/5.0"
manifest = []
failures = []

def record(kind, code, name, url, dest, status, size, rows):
    manifest.append({
        "kind": kind, "code": code, "name": name, "url": url,
        "fetched_at_utc": datetime.now(timezone.utc).isoformat(),
        "http_or_cache": status, "bytes": size, "rows": rows,
        "sha256": hashlib.sha256(dest.read_bytes()).hexdigest() if dest.exists() else "",
        "file": str(dest.relative_to(BASE)),
    })
    with open(BASE / "manifest.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(manifest[0].keys()))
        w.writeheader(); w.writerows(manifest)

def fetch(url, dest):
    if dest.exists() and dest.stat().st_size > 0:
        try:
            return json.loads(base64.b64decode(dest.read_text().strip())), "cached", dest.stat().st_size
        except Exception:
            pass
    last = None
    for attempt in range(1):
        time.sleep(DELAY)
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        try:
            with urllib.request.urlopen(req, timeout=20) as r:
                body, status = r.read(), r.status
        except urllib.error.HTTPError as e:
            last = f"HTTP {e.code}"
            body, status = b"", e.code
        except Exception as e:
            last = f"{type(e).__name__}: {e}"
            body, status = b"", 0
        if status == 429:
            raise SystemExit(f"STOP HTTP 429 rate-limit {url}")
        if status == 200:
            try:
                data = json.loads(base64.b64decode(body.decode().strip()))
            except Exception as e:
                last = f"decode: {e}"
            else:
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(body)
                return data, status, len(body)
        print(f"  gagal {last or status} {url} percobaan {attempt+1}/1", flush=True)
        if attempt < len(BACKOFF):
            time.sleep(BACKOFF[attempt])
    failures.append(f"{url}\t{last}")
    (BASE / "failures.txt").write_text("\n".join(failures) + "\n")
    return None, last, 0

def main():
    provs, st, sz = fetch("https://snpmb.id/ajax/id:0/master:0", BASE / "master0.b64")
    if provs is None:
        print("STOP daftar provinsi gagal", flush=True); return
    record("provinsi_list", "0", "", "https://snpmb.id/ajax/id:0/master:0", BASE / "master0.b64", st, sz, len(provs))
    print(f"provinsi: {len(provs)}", flush=True)

    all_kab = []
    for prov in provs:
        pid, pname = prov["id"], prov["nama"]
        url1 = f"https://snpmb.id/ajax/id:{pid}/master:1"
        dest1 = BASE / "master1" / f"{pid}.b64"
        d1, st, sz = fetch(url1, dest1)
        kabs = d1.get("data", []) if isinstance(d1, dict) else []
        record("kab_list", pid, pname, url1, dest1, st, sz, len(kabs))
        print(f"{pname}: {len(kabs)} kab/kota", flush=True)
        for kab in kabs:
            all_kab.append((pname, kab["Kode_Kab"], kab["Nama_Kab"]))
    print(f"total kab/kota: {len(all_kab)}", flush=True)

    total_schools = done = 0
    for pname, kid, kname in all_kab:
        url2 = f"https://snpmb.id/ajax/id:{kid}/master:2"
        dest2 = BASE / "master2" / f"{kid}.b64"
        d2, st, sz = fetch(url2, dest2)
        rows = len(d2) if isinstance(d2, dict) else 0
        record("kuota_kab", kid, f"{pname} / {kname}", url2, dest2, st, sz, rows)
        done += 1; total_schools += rows
        if done % 10 == 0 or rows == 0:
            print(f"  {done}/{len(all_kab)} kab, {total_schools} sekolah, gagal={len(failures)}", flush=True)
    print(f"SELESAI kab={done}/{len(all_kab)} sekolah={total_schools} gagal={len(failures)}", flush=True)

if __name__ == "__main__":
    main()
