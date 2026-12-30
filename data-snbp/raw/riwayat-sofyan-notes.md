# Riwayat SNBP per prodi dari snbp.sofyanbimbel.com — catatan pengambilan

Output: `~/workspace/snbp/data/raw/riwayat-sofyan.csv`
(26.598 baris data + header, 4,2 MB, sha256
`066b5b86ee6a03454f005edfcae44a3ad5a3c6f6b1398e3d5b461cfc9ff16ecf`).
Kolom: `kode_prodi,nama_ptn,nama_prodi,jenjang,tahun,daya_tampung,peminat,diterima,source_url`.
Satu baris per prodi-tahun yang ditampilkan sumber; tahun yang tidak ada di
riwayat prodi itu tidak dibuatkan baris kosong. `snbp.db` tidak disentuh,
tidak deploy/push. Diambil 27 Desember 2026 sekitar 20.51–22.22 WIB.

## Klaim sumber di situs

- Halaman `/daya-tampung`, `/jelajah-prodi`, `/bandingkan-prodi`, dan halaman
  prodi menampilkan: "Diperbarui 25 Oktober 2026 · Sumber resmi:
  snpmb.id/snbp/daya-tampung-snbp", dan menyebut angka 2026 adalah data resmi
  terbaru untuk persiapan SNBP 2027 (daya tampung 2027 belum diumumkan).
- Klaim cakupan: SNBP 2026 di 146 PTN (76 akademik, 44 vokasi, 26 PTKIN),
  5.142 program studi, total daya tampung 189.017 kursi.
- Catatan: JSON-LD `Dataset` di halaman PTN/prodi justru menulis `isBasedOn`
  dan `citation` ke `https://snpmb.id/utbk-snbt/daya-tampung-snbt` (SNBT),
  berbeda dari klaim teks terlihat (SNBP). Ini dicatat apa adanya; kebenaran
  angka terhadap SNPMB tidak diverifikasi di tugas ini, hanya konsistensi
  internal situs.

## Robots dan jalur terstruktur

- `robots.txt` (dicek pertama): `User-Agent: *` `Allow: /`, dengan
  `Disallow: /be/`, `/md/`, `/admin`, `/dashboard`, `/profile`, `/sambungan`,
  `/masuk-antarplatform`, `/onboarding`, `/orang-tua`, `/rapor`, `/rencana`,
  `/kesiapan`, `/pilihan-prodi`, `/guru-bk`, `/kelompok-bk`. Aturan sama untuk
  bot AI yang disebut eksplisit. Sitemap dinyatakan di
  `https://snbp.sofyanbimbel.com/sitemap.xml`.
- API frontend ada di bawah `/be/` (mis. `/be/referensi/ptn`,
  `/be/referensi/bandingkan-prodi?kode=...`, terlihat dari chunk JS publik),
  tetapi `/be/` di-disallow robots, jadi **tidak dipakai**. `/md/` juga tidak
  dipakai. Tidak ditemukan dataset unduhan publik.
- `sitemap.xml`: 5.090 URL = 146 halaman PTN + 4.930 halaman prodi + halaman
  lain, `lastmod` halaman daya tampung 2026-10-25. Sitemap **tidak lengkap**
  sebagai daftar prodi: 212 dari 5.142 URL prodi hasil crawl tidak ada di
  sitemap (termasuk seluruh 10 prodi Universitas Terbuka), jadi daftar prodi
  tidak diambil dari sitemap.
- Jalur yang dipakai (semua halaman publik yang di-allow robots):
  1. Slug 146 PTN dari sitemap, lalu halaman `/daya-tampung/<slug-ptn>`
     (146 request). Payload terstruktur (RSC/Next.js flight data) di halaman
     itu memuat daftar prodi PTN tsb: `kode`, `slug`, `nama`, `jenjang`,
     `snbp.daya_tampung` 2026, dan tahun terakhir. Hasil fase ini persis
     klaim situs: 5.142 prodi, kode unik semua, total kursi SNBP 2026
     189.017.
  2. Halaman publik `/bandingkan-prodi?kode=a,b,c,d` (maks 4 prodi, batas ini
     ditegakkan server; kode ke-5 diabaikan) — payload terstrukturnya memuat
     per prodi `ptn`, `daya_tampung_snbp` 2026, dan `riwayat_snbp`
     2021–2025 (`tahun`, `daya_tampung`, `peminat`, `diterima`,
     `persen_diterima`). 5.142 kode dibagi batch 4 = 1.286 halaman, jauh
     lebih sedikit daripada 5.142 halaman prodi satu-satu.
- `source_url` di CSV adalah URL kanonis halaman prodi
  (`/daya-tampung/<slug-ptn>/<slug-prodi>`), tempat angka yang sama tampil di
  tabel "Riwayat SNBP"; pengambilan massalnya lewat batch bandingkan di atas.
- `nama_ptn`/`nama_prodi` ditulis apa adanya dari payload terstruktur, yaitu
  huruf kapital semua (tampilan situs title-case). Alias `nama_umum`
  (mis. PENDIDIKAN DOKTER → KEDOKTERAN) tidak dipakai; `nama_prodi` adalah
  nama resmi di payload. Kunci gabung yang aman adalah `kode_prodi`
  (8 digit; 4 digit pertama kode PTN di situs ini).

## Tempo, jumlah request, hambatan

- Sekuensial, satu request sekali jalan, jeda 0,6 detik antar-request pada
  awalnya lalu 1,0 detik setelah ada gangguan (di luar waktu respons
  ±1–2 detik), gzip, User-Agent jujur
  `MuseSNBPResearch/1.0 (polite data collection; robots-compliant)`.
  Total ±1.500 request selama ±1,5 jam (termasuk ±39 request penjelajahan
  robots/sitemap/JS/contoh dan 5 request verifikasi), bukan ribuan request
  cepat. Tidak ada 403/429.
- Hambatan nyata: setelah ±550 batch bandingkan, respons mulai sering putus
  di tengah (`IncompleteRead`/timeout, sekali HTTP 522) baik gzip maupun
  identity lewat urllib HTTP/1.1, walau situs tetap bisa dibuka dari fetcher
  lain. Crawl dihentikan dan dijeda beberapa kali (total jeda belasan menit),
  lalu dilanjutkan dengan curl HTTP/2 + jeda 1,0 detik dan retry terbatas
  (maks 3 percobaan, backoff 15/30 detik); sesudah itu bersih kecuali
  3 timeout yang berhasil pada retry. Semua batch akhirnya lengkap:
  5.142/5.142 prodi, tidak ada batch yang hilang. Cache HTML mentah ada di
  `/tmp/sofyan/cache/` (ephemeral, bukan deliverable).

## Isi dan cakupan

Baris per tahun (prodi yang punya riwayat tahun itu di sumber):

| Tahun | Baris | Total daya tampung | Total peminat | Total diterima |
|---|---|---|---|---|
| 2021 | 3.620 | 112.132 | 1.110.971 | 109.422 |
| 2022 | 3.670 | 121.726 | 1.129.056 | 119.937 |
| 2023 | 4.508 | 150.274 | 1.235.147 | 142.544 |
| 2024 | 4.747 | 165.147 | 1.293.302 | 155.832 |
| 2025 | 4.911 | 180.324 | 1.411.317 | 172.518 |
| 2026 | 5.142 | 189.017 | — (kosong) | — (kosong) |

- 146 PTN (76 akademik/4.017 prodi, 44 vokasi/874 prodi, 26 PTKIN/251 prodi),
  5.142 prodi unik. Jenjang 2026: S1 3.815, D4 787, D3 540.
- 2026 hanya daya tampung; `peminat`/`diterima` kosong untuk semua 5.142
  baris (situs: "belum ada"). Tahun 2021–2025 tidak ada sel kosong.
- Riwayat tidak selalu lengkap per prodi: baris naik dari 3.620 (2021) ke
  4.911 (2025). D3 tidak punya baris 2021/2022 sama sekali di sumber
  (mulai 2023); ada juga lubang tahun di tengah (mis. Teknik Sipil D4 ITS
  punya 2021 lalu lompat ke 2023). Tahun yang absen berarti tidak ditampilkan
  sumber, bukan nol.
- Total peminat per tahun adalah jumlah pilihan/peminat per prodi, bukan
  siswa unik (satu siswa bisa memilih 2 prodi), jadi wajar jauh di atas
  jumlah pendaftar unik nasional.

## Verifikasi internal

- Duplikat (`kode_prodi`,`tahun`): 0 dari 26.598 baris.
- Total daya tampung 2026 = 189.017, persis klaim situs; daya tampung 2026
  per prodi dari halaman PTN dan dari batch bandingkan cocok semua
  (0 mismatch dari 5.142).
- `diterima > peminat`: 0 baris. `daya_tampung = 0`: 0 baris.
  Persen diterima hitung ulang vs `persen_diterima` sumber: selisih maks
  0,01 poin persen (pembulatan) dari 21.401 baris riwayat.
- 5 prodi dicek manual ke halaman prodi sumbernya (tabel Riwayat SNBP),
  semua cocok persis dengan CSV termasuk tahun yang absen:
  1. 11221058 Statistika S1 Universitas Negeri Medan — 2026: 41;
     2025: 44/330/44; 2024: 35/308/35; 2023: 26/198/26.
  2. 13411001 Agribisnis S1 Institut Pertanian Bogor — 2026: 60;
     2025: 72/892/82; 2024: 72/776/79; 2023: 53/804/58; 2022: 54/780/69;
     2021: 54/833/56.
  3. 24823012 Teknologi Multimedia Broadcasting (Kampus Kab Lamongan) D3
     Politeknik Elektronika Negeri Surabaya (PENS) — 2026: 13;
     2025: 9/12/8; 2024: 9/18/9; 2023: 11/8/4.
  4. 13822033 Teknik Sipil D4 Institut Teknologi Sepuluh Nopember —
     2026: 27; 2025: 23/327/23; 2024: 23/222/23; 2023: 18/132/18;
     2021: 18/156/20 (2022 absen di sumber dan di CSV).
  5. 13633022 Teknik Kimia D3 UPN "Veteran" Yogyakarta — 2026: 43;
     2025: 31/98/31; 2024: 18/26/18; 2023: 18/11/9.
- Batas verifikasi: ini data mentah satu sumber sekunder. Angka belum
  dicocokkan ke SNPMB langsung; klaim "sumber resmi" adalah klaim situs
  (dengan inkonsistensi JSON-LD SNBT di atas). Cakupan 146 PTN situs ini
  lebih kecil dari 159 PTN database lokal (PTKIN di sini hanya 26), jadi
  prodi PTN di luar 146 itu memang tidak ada di berkas ini.
