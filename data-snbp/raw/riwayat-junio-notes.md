# Riwayat SNBP/SNMPTN per prodi — snbp.junio.id

Diambil 2026-12-27 (sekitar 20.52–21.29 WIB) dari satu sumber: https://snbp.junio.id.
Hasil: `riwayat-junio.csv`, 26.604 baris data (satu baris per prodi-tahun), kolom
`kode_prodi,nama_ptn,nama_prodi,jenjang,tahun,era,daya_tampung,peminat,diterima,source_url`.
`snbp.db` tidak disentuh.

## Cara ambil

- Jalur terstruktur yang dicari dulu: `robots.txt`, `sitemap.xml`, API publik/JSON,
  dataset unduhan.
  - Sitemap ada dan memuat halaman PTN + prodi (5.142 prodi), tapi mengambil per
    halaman prodi berarti ±5.142 request.
  - API tidak dipakai: robots melarang `/api/` (lihat bawah), jadi tidak di-probe.
  - Dataset unduhan (CSV dsb.) tidak ditemukan di halaman cakupan/sumber/metodologi
    maupun pencarian situs.
- Jalur yang dipakai: halaman daftar publik
  `/data-metodologi/riwayat?tahun=<tahun>&halaman=<n>` (20 baris/halaman), yang
  menampilkan tabel yang sama dengan halaman prodi. Kode prodi diambil dari tautan
  `/data-metodologi/prodi/<kode>` pada tiap baris; `source_url` adalah URL halaman
  daftar tempat baris itu diambil.
- Total 1.333 halaman daftar (2026: 258, 2025: 246, 2024: 238, 2023: 226,
  2022: 184, 2021: 181), sequential satu koneksi keep-alive, jeda 0,6 detik
  antar-request (naik jadi 1,0 detik setelah insiden 503, lihat hambatan),
  User-Agent jujur `MuseResearchBot/1.0 (...)`, gzip. Di luar itu ±20 request
  penjelajahan/verifikasi (robots, sitemap, cakupan, sumber, metodologi, contoh
  halaman prodi, dsb.) dan 3 request uji yang mengulang halaman yang sama.
- Angka `—` di situs ("angka tidak tercantum, bukan nol") dikosongkan di CSV.
  Pemisah ribuan titik dibuang. Nama PTN/prodi apa adanya (huruf kapital situs).

## Robots

`https://snbp.junio.id/robots.txt` (dicek sebelum crawl):

- `User-Agent: *` → `Allow: /`, dengan `Disallow: /api/`, `/dashboard`,
  `/evaluasi/`, `/admin`, `/masuk`, `/checkout`. Halaman riwayat publik diizinkan;
  API tidak disentuh.
- Blok Cloudflare managed: `Content-Signal: search=yes,ai-train=no,use=reference`
  dan daftar crawler training yang di-disallow total. Pengambilan ini bukan untuk
  training AI.
- `Sitemap: https://snbp.junio.id/sitemap.xml`.

## Cakupan hasil

| Tahun | Era label situs | Baris | Prodi unik | PTN unik (nama) | Total daya tampung | Baris ada peminat | Total peminat | Baris ada diterima | Total diterima |
|---|---|---|---|---|---|---|---|---|---|
| 2021 | SNMPTN | 3.620 | 3.620 | 124 | 112.132 | 3.620 | 1.110.971 | 3.620 | 109.422 |
| 2022 | SNMPTN | 3.670 | 3.670 | 123 | 121.726 | 3.670 | 1.129.056 | 3.670 | 119.937 |
| 2023 | SNBP | 4.508 | 4.508 | 136 | 150.274 | 4.508 | 1.235.147 | 4.508 | 142.544 |
| 2024 | SNBP | 4.747 | 4.747 | 144 | 165.147 | 4.747 | 1.293.302 | 4.747 | 155.832 |
| 2025 | SNBP | 4.917 | 4.917 | 146 | 180.474 | 4.917 | 1.412.561 | 4.917 | 172.668 |
| 2026 | SNBP | 5.142 | 5.142 | 146 | 189.017 | 20 | 21.323 | 20 | 1.102 |

- Total 26.604 baris; prodi unik keseluruhan 5.142 (= katalog 2026 situs; tahun
  lebih lama adalah subsetnya, prodi yang tidak ada di katalog 2026 tidak muncul),
  PTN unik keseluruhan 146. Jenjang: S1 20.930 baris, D4 3.552, D3 2.122.
- Hitungan baris per tahun persis sama dengan klaim halaman
  `/data-metodologi/cakupan` situs (5.142 / 4.917 / 4.747 / 4.508 / 3.670 / 3.620;
  catatan SNBP 19.314 + arsip SNMPTN 7.290), termasuk peminat/diterima 2026 yang
  hanya terisi 20 baris.
- 2026: peminat/diterima hanya ada untuk 20 prodi (antara lain UI dan ITB);
  5.122 baris lainnya kosong pada kedua kolom itu, daya tampung terisi semua.
- Nol tercatat apa adanya: peminat 0 pada 55 baris, diterima 0 pada 130 baris
  (tahun 2021–2025). Daya tampung tidak ada yang 0/kosong.

## Klaim sumber/metodologi situs

- Halaman cakupan: "Jumlah dihitung dari katalog dan arsip yang dipakai SNBP
  Junio"; 146 PTN, 5.142 prodi, 19.314 catatan SNBP, 7.290 catatan arsip SNMPTN,
  69 entri sumber. "Satu catatan mewakili satu prodi pada satu tahun."
- Halaman metodologi: "SNBP 2023–2026 dipisahkan dari arsip SNMPTN 2021–2022...
  data penerimaan yang tidak tersedia tidak dianggap nol." Cakupan resmi diklaim
  5.142 prodi · 19.314 catatan prodi & tahun SNBP.
- Sumber yang dirujuk situs untuk data ini terutama Panitia SNPMB: "Paparan Hasil
  Seleksi Nasional Berdasarkan Prestasi (SNBP) Tahun 2026" (2024–2026) dan
  "Portal Daya Tampung SNBP SNPMB BPPP" (2021–2026, www.snpmb.id). Kolom Sumber
  pada tiap baris riwayat menautkan "Publikasi" ke www.snpmb.id. Daftar sumber
  lengkap di `/data-metodologi/sumber` (69 entri, kebanyakan untuk data sekolah).
- Situs sendiri menyatakan daya tampung bukan jumlah diterima, dan tanda —
  berarti angka tidak tercantum.

## Verifikasi internal

- Duplikat (kode_prodi, tahun): 0.
- Semua kode_prodi 8 digit; nama PTN/prodi tidak ada yang kosong;
  diterima > peminat: 0 baris.
- Total per tahun di tabel atas dihitung dari CSV hasil.
- 5 baris contoh acak dicek manual ke halaman prodi sumber, semua cocok persis:
  - 25523003 Teknik Sipil Infrastruktur Perkotaan, Politeknik Negeri Nunukan, D3,
    2025: daya 15, peminat 9, diterima 4.
  - 19211021 Nutrisi dan Teknologi Pakan Ternak, Universitas Papua, S1, 2024:
    daya 36, peminat 0, diterima 0 (prodi ini memang tidak punya baris 2025).
  - 13341107 Teknologi Pangan, Universitas Pendidikan Indonesia, S1, 2026:
    daya 12, peminat/diterima kosong.
  - 13611025 Teknologi Hasil Perikanan, Universitas Gadjah Mada, S1, 2023:
    daya 23, peminat 104, diterima 23.
  - 13721012 Kimia, Universitas Brawijaya, S1, 2023: daya 66, peminat 227,
    diterima 66.

## Hambatan

- Satu kali HTTP 503 di tengah crawl (2022 halaman 161, setelah ±1.100 halaman).
  Crawl langsung berhenti, jeda ±4 menit, lalu dilanjutkan dari checkpoint dengan
  jeda antar-request dinaikkan 0,6 → 1,0 detik; sesudah itu selesai tanpa 503/429
  lagi. Tidak ada blokir permanen.
- Halaman daftar hanya 20 baris dan tidak ada parameter ukuran halaman yang
  ditawarkan form situs, jadi 1.333 request adalah jalur HTML paling ringan yang
  tersedia tanpa API (API dilarang robots).
- Cakupan PTN situs ini 146, lebih sedikit dari 159 PTN di database lokal;
  prodi tahun lama yang sudah tidak ada di katalog 2026 tidak terwakili.
