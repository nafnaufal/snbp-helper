#!/usr/bin/env python3
"""Cek menu Daya Tampung + coba lagi 29 kab/kota kuota sekolah, 30 Des 2026.
Satu request per URL, jeda 2.5 detik, tanpa retry. Berhenti total bila HTTP 429.
Tidak menulis DB / data.json."""
import base64, csv, hashlib, html, json, pathlib, re, time, urllib.request, urllib.error
from datetime import datetime, timezone

BASE = pathlib.Path(__file__).resolve().parent
UA = "Mozilla/5.0"
DELAY = 2.5

KAB = [
 ("020600","Prov. Jawa Barat / Kab. Sukabumi"),
 ("022000","Prov. Jawa Barat / Kab. Purwakarta"),
 ("051100","Prov. Jawa Timur / Kab. Ponorogo"),
 ("061500","Prov. Aceh / Kab. Nagan Raya"),
 ("070900","Prov. Sumatera Utara / Kab. Tapanuli Tengah"),
 ("076700","Prov. Sumatera Utara / Kota Gunungsitoli"),
 ("086600","Prov. Sumatera Barat / Kota Pariaman"),
 ("100700","Prov. Jambi / Kab. Muaro Jambi"),
 ("110200","Prov. Sumatera Selatan / Kab. Ogan Komering Ilir"),
 ("110500","Prov. Sumatera Selatan / Kab. Lahat"),
 ("110800","Prov. Sumatera Selatan / Kab. Ogan Komering Ulu Timur"),
 ("111000","Prov. Sumatera Selatan / Kab. Ogan Ilir"),
 ("116300","Prov. Sumatera Selatan / Kota Pagar Alam"),
 ("120400","Prov. Lampung / Kab. Lampung Barat"),
 ("130100","Prov. Kalimantan Barat / Kab. Sambas"),
 ("150200","Prov. Kalimantan Selatan / Kab. Tanah Laut"),
 ("156100","Prov. Kalimantan Selatan / Kota Banjarbaru"),
 ("170600","Prov. Sulawesi Utara / Kab. Minahasa Utara"),
 ("190200","Prov. Sulawesi Selatan / Kab. Pangkajene Kepulauan"),
 ("191700","Prov. Sulawesi Selatan / Kab. Luwu"),
 ("192600","Prov. Sulawesi Selatan / Kab. Luwu Timur"),
 ("200500","Prov. Sulawesi Tenggara / Kab. Konawe Selatan"),
 ("206100","Prov. Sulawesi Tenggara / Kota Baubau"),
 ("230500","Prov. Nusa Tenggara Barat / Kab. Dompu"),
 ("260100","Prov. Bengkulu / Kab. Bengkulu Utara"),
 ("296000","Prov. Kepulauan Bangka Belitung / Kota Pangkalpinang"),
 ("321100","Prov. Papua Barat / Kab. Pegunungan Arfak"),
 ("330100","Prov. Sulawesi Barat / Kab. Mamuju"),
 ("370100","Prov. Papua Selatan / Kab. Merauke"),
]

def fetch_once(url):
    time.sleep(DELAY)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, r.read(), r.headers.get_content_type()
    except urllib.error.HTTPError as e:
        return e.code, e.read(), ""
    except Exception as e:
        return 0, f"{type(e).__name__}: {e}".encode(), ""

def main():
    # 1) Homepage sekali, ekstrak link navigasi
    url = "https://www.snpmb.id/"
    status, body, ctype = fetch_once(url)
    print(f"homepage HTTP {status} bytes={len(body)}", flush=True)
    if status == 429:
        print("STOP 429 homepage"); return
    (BASE / "homepage.html").write_bytes(body)
    text = body.decode("utf-8", "replace")
    links = []
    for m in re.finditer(r'<a\b[^>]*href="([^"]*)"[^>]*>(.*?)</a>', text, re.S | re.I):
        href = html.unescape(m.group(1)).strip()
        label = html.unescape(re.sub(r"<[^>]+>", " ", m.group(2)))
        label = re.sub(r"\s+", " ", label).strip()
        if href and not href.startswith(("#", "mailto:", "tel:")):
            links.append((label, href))
    seen, uniq = set(), []
    for label, href in links:
        if (label, href) not in seen:
            seen.add((label, href)); uniq.append((label, href))
    with open(BASE / "homepage-links.csv", "w", newline="") as f:
        w = csv.writer(f); w.writerow(["label", "href", "source_url", "fetched_at_utc", "http_status"])
        now = datetime.now(timezone.utc).isoformat()
        for label, href in uniq:
            w.writerow([label, href, url, now, status])
    for label, href in uniq:
        print(f"LINK {label!r} -> {href}", flush=True)
    print("DAYA_TAMPUNG_IN_LINKS:", any("daya" in (l + h).lower() for l, h in uniq), flush=True)
    print("DAYA_TAMPUNG_IN_HTML:", "daya tampung" in text.lower(), flush=True)

    # 2) 29 kab/kota sekali masing-masing
    rows = []
    for code, name in KAB:
        u = f"https://snpmb.id/ajax/id:{code}/master:2"
        status, body, ctype = fetch_once(u)
        now = datetime.now(timezone.utc).isoformat()
        if status == 429:
            print(f"STOP 429 {code}"); rows.append([code, name, u, now, status, len(body), "", "STOP_429", "", ""])
            break
        dest = BASE / f"{code}.b64"
        dest.write_bytes(body)
        result, nrows, err = "", "", ""
        try:
            data = json.loads(base64.b64decode(body.decode().strip()))
            if isinstance(data, dict) and "error" in data:
                result, err = "json_error", str(data)[:500]
            else:
                result = "ok"
                nrows = len(data) if isinstance(data, (dict, list)) else ""
                (BASE / f"{code}.json").write_text(json.dumps(data, ensure_ascii=False))
        except Exception as e:
            result = "decode_error"
            # simpan cuplikan error persis (body mungkin base64 pesan error / teks)
            snippet = body[:2000].decode("utf-8", "replace")
            try:
                dec = base64.b64decode(body.decode().strip(), validate=False).decode("utf-8", "replace")
                if "SQLSTATE" in dec or "Failed" in dec:
                    snippet = dec
            except Exception:
                pass
            err = re.sub(r"\s+", " ", snippet).strip()[:1000]
        sha = hashlib.sha256(body).hexdigest()
        rows.append([code, name, u, now, status, len(body), nrows, result, err, sha])
        print(f"{code} {name} HTTP {status} bytes={len(body)} result={result} rows={nrows} err={err[:160]}", flush=True)
        with open(BASE / "manifest.csv", "w", newline="") as f:
            w = csv.writer(f)
            w.writerow(["code","name","url","fetched_at_utc","http_status","bytes","rows","result","error","sha256"])
            w.writerows(rows)
    print(f"SELESAI {len(rows)}/29 ok={sum(1 for r in rows if r[7]=='ok')}", flush=True)

if __name__ == "__main__":
    main()
