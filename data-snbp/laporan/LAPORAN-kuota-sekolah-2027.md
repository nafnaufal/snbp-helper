# Laporan Kuota Sekolah SNBP 2027 — snapshot 29 Desember 2026

Diambil 29 Desember 2026 dari menu publik https://www.snpmb.id/snbp/kuota-sekolah
(endpoint ajax publik dari JS halaman: `/ajax/id:<kode>/master:0|1|2`, respons base64 JSON,
tanpa login/captcha, satu request sekali jalan dengan jeda 2 detik).
Raw + manifest: `raw/kuota-sekolah-2027-2026-12-29/` (manifest.csv, harvest.py, import_kuota.py, harvest.log, failures.txt).
Snapshot ditandai `announced` tahun 2027 di tabel `school_quotas`.
Masa sanggah sampai 15 Januari 2027: data perlu diambil ulang pertengahan Januari 2027 (snapshot post_sanggah/final).

## Hasil harvest

- Total kab/kota terdaftar di endpoint: **526** (termasuk 12 wilayah Luar Negeri;
  angka awal 518 karena daftar kab Papua Pegunungan sempat gagal 504, sesudah berhasil totalnya 526).
- Berhasil diambil: **497 kab/kota**, berisi **40.996 sekolah** (entri NPSN unik, duplikat 0).
- 3 wilayah Luar Negeri (Taiwan, Cina, Brunei Darussalam) menjawab `{"error":"no data"}`: tidak ada sekolah.
- **29 kab/kota gagal permanen lewat endpoint ini** (daftar di failures.txt), bukan karena rate limit:
  server mengembalikan HTTP 200 berisi pesan error database
  `SQLSTATE[22P02] invalid input syntax for type json` karena ada nama sekolah berpetik
  di kab/kota tersebut (contoh Kab. Sukabumi: "SMA PLUS MANBA'UL..."; bukti respons
  tersimpan di `raw/kuota-sekolah-2027-2026-12-29/probe-020600-error.b64`).
  Retry sesudah server pulih menghasilkan kegagalan yang sama persis untuk 29 kab/kota itu.
  Sekolah di 29 kab/kota tersebut belum masuk snapshot ini; perlu dicek ulang bila SNPMB
  memperbaiki endpoint-nya, paling lambat saat pengambilan ulang pertengahan Januari.
- Selama harvest server sempat sangat berat (502/504/timeout beruntun sekitar 17.10–17.25 WIB);
  harvest dijeda lalu dilanjutkan, tidak ada HTTP 429.

29 kab/kota yang gagal: Kab. Sukabumi, Kab. Purwakarta, Kab. Ponorogo, Kab. Nagan Raya,
Kab. Tapanuli Tengah, Kota Gunungsitoli, Kota Pariaman, Kab. Muaro Jambi,
Kab. Ogan Komering Ilir, Kab. Lahat, Kab. Ogan Komering Ulu Timur, Kab. Ogan Ilir,
Kota Pagar Alam, Kab. Lampung Barat, Kab. Sambas, Kab. Tanah Laut, Kota Banjarbaru,
Kab. Minahasa Utara, Kab. Pangkajene Kepulauan, Kab. Luwu, Kab. Luwu Timur,
Kab. Konawe Selatan, Kota Baubau, Kab. Dompu, Kab. Bengkulu Utara, Kota Pangkalpinang,
Kab. Pegunungan Arfak, Kab. Mamuju, Kab. Merauke.

## Hasil import ke snbp.db

Backup sebelum import: `backup-snbp-pra-kuota-2027-2026-12-29-1102.db` (UTC pada nama berkas).

- `school_quotas` snapshot announced 2027: **65.273 baris** (satu baris per sekolah per jurusan;
  jurusan kosong = tanpa jurusan/Umum), mencakup **40.996 sekolah**.
- Kecocokan ke master `schools` 2026 (40.245 sekolah): **38.004 cocok NPSN**;
  **2.992 sekolah baru** ditambahkan ke `schools` (bentuk sekolah inferensi dari awalan nama
  untuk 2.613, kosong untuk 379; wilayah dari lokasi harvest, semua terpetakan).
  Total `schools` sekarang 43.237, NPSN unik semua.
- **2.241 sekolah master lama tidak muncul** di snapshot kuota ini. Sebagian karena 29 kab/kota
  yang gagal di atas, sisanya belum dianalisis per sekolah (bisa tutup/ganti NPSN/tidak terdaftar 2027).
  Tidak dipaksa cocok.
- Rekonsiliasi: total sekolah di manifest mentah 40.999 entri = 40.996 sekolah + 3 entri
  `no data`; baris kuota DB 65.273 sama dengan hasil rakitan dari raw. FK bersih, integrity ok.

## Distribusi akreditasi dan persen kuota

Persen yang tampil di endpoint adalah persen dasar; bonus e-Rapor +5% belum tercermin
(`erapor_bonus_pct` = 0 untuk semua baris snapshot ini).

| Akreditasi | Persen | Sekolah |
|---|---:|---:|
| A | 40% | 13.139 |
| B | 30% | 17.795 |
| C | 20% | 7.948 |
| Tidak Terakreditasi | 20% | 407 |
| Sertifikat Kedaluwarsa | 20% | 184 |
| (kosong) | 20% | 1.523 |

Sesuai aturan 2027: A 40 / B 30 / C dan lainnya 20.

## Menu Daya Tampung

Dicek 29 Desember 2026 sore di navigasi snpmb.id: menu Daya Tampung SNBP **belum tampil**
(yang ada Informasi Umum, Kuota Sekolah, Pengumuman SNBP). Belum ada yang dipetakan;
cek lagi menjelang pendaftaran Februari 2027.

## Batas verifikasi

- Snapshot ini belum lengkap: 29 kab/kota hilang karena bug endpoint SNPMB, jadi total sekolah
  dan cakupan wilayahnya parsial, bukan daftar nasional penuh.
- Angka kuota adalah versi pengumuman 29 Desember 2026, bisa berubah sesudah masa sanggah.
- Sekolah baru hasil inferensi bentuk/wilayah belum diverifikasi manual.
- CSV diekspor ulang: `school_quotas.csv` (65.273 baris), `schools.csv`, `sources.csv`, `scrape_runs.csv`.
