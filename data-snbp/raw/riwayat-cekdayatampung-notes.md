# Riwayat SNBP per prodi — cekdayatampung.my.id

Diambil 27 Desember 2026 (WIB) ke `riwayat-cekdayatampung.csv`.
Satu sumber saja: cekdayatampung.my.id. Tidak ditulis ke `snbp.db`.

## Koreksi asumsi awal: kolom `diterima` kosong semua

Situs ini **tidak menampilkan jumlah diterima per prodi**. Yang ditampilkan
per prodi adalah daya tampung 2026 + riwayat **peminat dan daya tampung**
2021–2025, untuk jalur SNBP dan SNBT. Halaman metodologi situs menjelaskan
alasannya: untuk SNBP jumlah diterima selalu sama dengan daya tampung tahun
itu sehingga tidak ditampilkan; untuk SNBT data SNPMB tidak mencantumkan
jumlah diterima sama sekali.

Karena itu kolom `diterima` di CSV dikosongkan seluruhnya (26.606 baris),
tidak diisi turunan `= daya_tampung`. Kalau nanti diputuskan mengisi dari
klaim metodologi itu, itu keputusan derivasi terpisah, bukan data tampil
per prodi. CSV ini hanya jalur **SNBP** (termasuk era SNMPTN 2021–2022,
yang di situs dilabeli SNBP); data SNBT yang ikut ada di JSON sumber tidak
dimasukkan.

## Cara ambil (jalur terstruktur, bukan crawl 5.150 halaman)

1. `robots.txt`: `User-agent: * / Allow: /`, sitemap dinyatakan. Dipatuhi.
2. `sitemap.xml`: 6.692 URL — 146 halaman PTN, 5.150 halaman prodi-di-PTN,
   1.327 halaman nama prodi, sisanya panduan/provinsi/dll.
3. Frontend statis memakai JSON publik:
   - `/data/search-index.json` (indeks pencarian; tanpa kode prodi),
   - `/data/ptn/<4 digit awal kode prodi>.json` (fitur "bandingkan" di
     `/assets/site.js`) — berisi seluruh prodi satu PTN: kode, nama,
     jenjang, portofolio, daya tampung SNBP/SNBT 2026, riwayat
     `[tahun, daya_tampung, peminat, keketatan]` SNBP dan SNBT 2021–2025.
4. Kode prodi tidak muncul di halaman PTN/indeks, jadi prefix per PTN
   diambil dari `data-kode` di satu halaman prodi per PTN (dari sitemap),
   lalu JSON PTN-nya diambil. Total crawl utama **290 request**
   (145 halaman prodi + 145 JSON; IPB sudah terambil saat penjajakan),
   jeda 0,8 detik antar request di luar latensi (~1,7 detik/request
   efektif), User-Agent jujur
   `Mozilla/5.0 (compatible; SNBP-research/1.0; polite crawler for personal research)`,
   durasi 498 detik, 3,7 MB, nol error, tidak ada 429/blokir.
   Di luar itu ±18 request penjajakan/verifikasi manual (robots, sitemap,
   beranda, metodologi, contoh halaman, 5 cek manual). Satu probe
   `/data/ptn/<slug>.json` menjawab 404 (file hanya berkunci prefix kode).
5. Baris CSV: satu baris per prodi-tahun yang **ada di sumber** untuk
   2021–2025 (tahun tanpa riwayat tidak dibuatkan baris kosong), plus
   baris 2026 untuk semua 5.150 prodi (8 di antaranya daya tampung SNBP
   kosong karena prodi tidak membuka SNBP 2026). `source_url` = halaman
   prodi di situs; kelima ribu URL terverifikasi ada di sitemap.

## Klaim sumber versi situs

- Sumber: SNPMB lewat halaman daya tampung resmi snpmb.id (SNBP dan SNBT),
  **data diambil 14 November 2026** (tertulis di beranda, metodologi, dan
  kaki setiap halaman prodi). Situs bukan situs resmi SNPMB.
- Nama PTN/prodi/jenjang/kode/portofolio/daya tampung/peminat disalin apa
  adanya; hanya kapitalisasi nama diubah jadi Title Case. Satu-satunya
  angka hitungan situs adalah keketatan (daya tampung/peminat × 100%),
  yang tidak ikut disalin ke CSV.
- Cakupan klaim situs: 146 PTN (146 membuka SNBP, 145 SNBT), 5.150 prodi,
  35 provinsi. Daya tampung 2027 belum dirilis SNPMB saat situs diperbarui
  (halaman SNPMB 2027 situs, 15 Des 2026), jadi angka kursi tetap 2026.
- Pembanding lokal: `snbp.db` punya 159 PTN / 6.608 prodi, jadi sumber ini
  lebih sempit (hanya PTN/prodi yang tampil di daya tampung SNPMB 2026).
  Kode prodi di sini 8 digit skema SNPMB (4 digit awal = PTN), berbeda
  dari `code` 5 digit di `study_programs.csv` lokal; pencocokan ke DB
  lokal perlu pemetaan nama/slug, bukan kode.

## Isi CSV per tahun

| Tahun | Baris/prodi | PTN | daya_tampung terisi | Total daya tampung | peminat terisi | Total peminat | diterima terisi |
|---|---|---|---|---|---|---|---|
| 2021 | 3.620 | 124 | 3.620 | 112.132 | 3.620 | 1.110.971 | 0 |
| 2022 | 3.670 | 123 | 3.670 | 121.726 | 3.670 | 1.129.056 | 0 |
| 2023 | 4.508 | 136 | 4.508 | 150.274 | 4.508 | 1.235.147 | 0 |
| 2024 | 4.747 | 144 | 4.747 | 165.147 | 4.747 | 1.293.302 | 0 |
| 2025 | 4.911 | 145 | 4.911 | 180.324 | 4.911 | 1.411.317 | 0 |
| 2026 | 5.150 | 146 | 5.142 | 189.017 | 0 (belum diterbitkan) | — | 0 |

Total 26.606 baris, 5.150 prodi unik, 146 PTN unik.
Jenjang (baris 2026): S1 3.823, D4 787, D3 540.
220 prodi tanpa riwayat SNBP 2021–2025 sama sekali; 8 prodi daya tampung
SNBP 2026 kosong (tetap membuka SNBT 2026).

## Verifikasi internal

- Duplikat `(kode_prodi, tahun)`: **0**. Kode prodi unik 5.150/5.150,
  prefix kode selalu cocok dengan file JSON PTN-nya.
- Klaim metodologi situs cocok persis dengan isi JSON: 202 prodi tanpa
  riwayat di kedua jalur (prodi baru), 18 prodi riwayat hanya satu jalur,
  115 baris riwayat peminat kosong — ketiganya terkonfirmasi; 115 kosong
  itu seluruhnya baris SNBT, riwayat SNBP tidak ada yang peminat/daya
  tampungnya kosong.
- Keketatan hasil hitung situs dihitung ulang dari daya tampung/peminat
  untuk 21.401 baris riwayat SNBP: 0 selisih.
- Daya tampung SNBP 2026 dicocokkan ke file terpisah
  `/data/search-index.json`: 5.150/5.150 cocok.
- Cek manual 5 halaman sumber vs CSV, semua cocok persis:
  Agribisnis S1 IPB (13411001, 2021–2026 lengkap), Pendidikan Dokter S1
  Universitas Indonesia (13211001), Akuntansi D3 Politeknik Negeri
  Jakarta (24213036, riwayat mulai 2023), Sosial Ekonomi Pertanian /
  Agribisnis S1 UIN Jakarta (13221001), dan Kedokteran Gigi S1
  Universitas Negeri Padang (11421103 — halaman menyatakan tidak membuka
  SNBP 2026, CSV baris 2026 kosong, tanpa riwayat SNBP).

## Hambatan

Tidak ada hambatan teknis: robots mengizinkan, JSON publik tersedia,
tidak ada rate-limit/blokir. Keterbatasan isi sumber: tidak ada kolom
diterima (lihat di atas), peminat 2026 belum ada, cakupan 146 PTN /
5.150 prodi lebih sempit dari DB lokal, dan kebenaran angka terhadap
SNPMB sendiri tidak diverifikasi di tugas ini (satu sumber sesuai tugas;
situs menyatakan halaman resmi SNPMB yang berlaku bila ada perbedaan).
