# Cek Daya Tampung SNPMB + coba lagi 29 kab/kota kuota sekolah — 30 Desember 2026

Dicek 30 Desember 2026 sekitar 19.28 WIB. Satu request per URL, jeda 2,5 detik,
tanpa retry. Tidak ada penulisan ke DB, tidak ada perubahan data.json, tidak ada jadwal baru.
Raw: `kuota-29-2026-12-30/` (cek.py, homepage.html, homepage-links.csv, manifest.csv,
`<kode>.b64` untuk semua 29, `<kode>.json` untuk yang berhasil,
kuota-27-kab-2026-12-30.csv gabungan rata per jurusan).

## 1. Daya Tampung SNBP: belum tampil

Bukti: HTML beranda https://www.snpmb.id/ diambil sekali (HTTP 200, 26.484 byte,
tersimpan sebagai `kuota-29-2026-12-30/homepage.html`, daftar link di
`homepage-links.csv`). Kata "daya tampung" tidak muncul sama sekali di HTML beranda,
dan tidak ada link Daya Tampung di navigasi. Menu yang ada:

- Beranda `/`, Portal `https://portal.snpmb.id`, SNPMB `/snpmb`
- SNBP: Informasi Umum `/snbp/informasi-umum`, Kuota Sekolah 2027
  `/snbp/kuota-sekolah`, Pengumuman SNBP `/snbp/pengumuman-snbp`
- UTBK-SNBT: Informasi Umum, Pusat UTBK, Sub Pusat UTBK, Pusat UTBK Peserta
  Tunanetra, Kota UTBK Pilihan Peserta, Pengumuman SNBT
- Jadwal `/jadwal-penting`, Unduhan `/unduhan`, Info Terkini `/terkini`,
  FAQ `/faq`, Tautan `/link-penting`

Halaman Informasi Umum SNBP (https://www.snpmb.id/snbp/informasi-umum) memang
menyebut di teks "Daftar program studi dan daya tampung SNBP dapat dilihat pada
menu Daya Tampung SNBP", tetapi menu itu sendiri belum ada di navigasi per
30 Desember 2026. Sesuai instruksi, URL tidak ditebak dan tidak ada CSV daya
tampung yang dibuat. Konsekuensinya daftar PTN/prodi penawaran 2027 dan
verifikasi 13 PTKIN inferensi (di luar 26 peserta 2026, lihat ptn159.csv) belum
bisa dilakukan dari sumber resmi; statusnya tetap belum terverifikasi per nama.
Angka peserta 159 PTN (76 akademik / 44 vokasi / 39 PTKIN) hanya dari siaran
pers peluncuran 15 Desember 2026, tanpa daftar nama PTKIN.

## 2. Coba lagi 29 kab/kota: 27 berhasil, 2 masih error yang sama

Endpoint sama seperti harvest 29 Desember:
`https://snpmb.id/ajax/id:<kode>/master:2`, sekali per kab/kota.
Berbeda dari 29 Desember, kali ini 27 dari 29 menjawab normal (HTTP 200,
base64 JSON valid). Total **1.638 sekolah**, NPSN unik semua (duplikat 0),
**2.567 baris rata per jurusan** di kuota-27-kab-2026-12-30.csv
(173 baris jurusan kosong). Persen kuota: 40% = 416 sekolah (akreditasi A),
30% = 684 (B), 20% = 538 (C 433, Tidak Terakreditasi 22, Sertifikat
Kedaluwarsa 9, akreditasi kosong 74). Sesuai aturan A 40 / B 30 / C-lainnya 20.

| Kode | Kab/kota | Sekolah |
|---|---|---:|
| 022000 | Prov. Jawa Barat / Kab. Purwakarta | 140 |
| 061500 | Prov. Aceh / Kab. Nagan Raya | 28 |
| 070900 | Prov. Sumatera Utara / Kab. Tapanuli Tengah | 64 |
| 076700 | Prov. Sumatera Utara / Kota Gunungsitoli | 30 |
| 086600 | Prov. Sumatera Barat / Kota Pariaman | 24 |
| 100700 | Prov. Jambi / Kab. Muaro Jambi | 83 |
| 110200 | Prov. Sumatera Selatan / Kab. Ogan Komering Ilir | 114 |
| 110500 | Prov. Sumatera Selatan / Kab. Lahat | 61 |
| 110800 | Prov. Sumatera Selatan / Kab. Ogan Komering Ulu Timur | 125 |
| 111000 | Prov. Sumatera Selatan / Kab. Ogan Ilir | 76 |
| 116300 | Prov. Sumatera Selatan / Kota Pagar Alam | 27 |
| 120400 | Prov. Lampung / Kab. Lampung Barat | 50 |
| 130100 | Prov. Kalimantan Barat / Kab. Sambas | 76 |
| 150200 | Prov. Kalimantan Selatan / Kab. Tanah Laut | 47 |
| 156100 | Prov. Kalimantan Selatan / Kota Banjarbaru | 46 |
| 170600 | Prov. Sulawesi Utara / Kab. Minahasa Utara | 49 |
| 190200 | Prov. Sulawesi Selatan / Kab. Pangkajene Kepulauan | 68 |
| 191700 | Prov. Sulawesi Selatan / Kab. Luwu | 79 |
| 192600 | Prov. Sulawesi Selatan / Kab. Luwu Timur | 41 |
| 200500 | Prov. Sulawesi Tenggara / Kab. Konawe Selatan | 67 |
| 206100 | Prov. Sulawesi Tenggara / Kota Baubau | 33 |
| 230500 | Prov. Nusa Tenggara Barat / Kab. Dompu | 93 |
| 260100 | Prov. Bengkulu / Kab. Bengkulu Utara | 44 |
| 296000 | Prov. Kepulauan Bangka Belitung / Kota Pangkalpinang | 32 |
| 321100 | Prov. Papua Barat / Kab. Pegunungan Arfak | 11 |
| 330100 | Prov. Sulawesi Barat / Kab. Mamuju | 78 |
| 370100 | Prov. Papua Selatan / Kab. Merauke | 52 |

Masih gagal dengan error yang sama persis (HTTP 200 berisi pesan error database,
raw tersimpan sebagai `020600.b64` dan `051100.b64`):

- `020600` Prov. Jawa Barat / Kab. Sukabumi:
  `Failed to query the database!<br />SQLSTATE[22P02]: Invalid text representation: 7 ERROR: invalid input syntax for type json DETAIL: Token "UL" is invalid. CONTEXT: JSON data, line 1: {"nama sekolah": "SMA PLUS MANBA"UL...`
- `051100` Prov. Jawa Timur / Kab. Ponorogo:
  `Failed to query the database!<br />SQLSTATE[22P02]: Invalid text representation: 7 ERROR: invalid input syntax for type json DETAIL: Token "ENTREPRENEUR" is invalid. CONTEXT: JSON data, line 1: {"nama sekolah": "MAS "ENTREPRENEUR...`

Catatan buat koordinator import: 27 kab/kota ini belum masuk DB (snapshot
29 Desember masih 40.996 sekolah / 65.273 baris tanpa mereka). Kalau diimport,
cakupan naik jadi 524 dari 526 kab/kota; yang tersisa hanya Kab. Sukabumi dan
Kab. Ponorogo. Angka di atas versi 30 Desember 2026, masih masa sanggah
sampai 15 Januari 2027, jadi tetap perlu ambil ulang terjadwal 16 Januari 2027.

## 3. Bonus e-Rapor +5%: belum ada sumber per sekolah

Endpoint kuota tidak memuat field e-Rapor/bonus sama sekali (field per sekolah
hanya: nama sekolah, npsn, akreditasi, tanggal kadaluarsa, persen kuota,
jumlah total siswa, kuota siswa; persen yang tampil persen dasar 40/30/20).
Sumber resmi yang ada hanya aturan umumnya: Informasi Umum SNBP menyebut
"Sekolah yang mengisi PDSS menggunakan e-Rapor lengkap akan mendapatkan
tambahan kuota 5%", dan FAQ SNPMB menyebut kuota tambahan 5% diberikan saat
pengisian PDSS oleh sekolah menggunakan opsi e-Rapor. Jadi bonus ditentukan
saat pengisian PDSS (4 Januari–1 Februari 2027), bukan diumumkan per sekolah
sekarang. Belum ada sumber resmi per sekolah yang bisa dicatat.

## Batas verifikasi

- Menu Daya Tampung dinilai dari HTML beranda + teks Informasi Umum pada
  30 Desember 2026; halaman di balik login/portal tidak dicek.
- 27 kab/kota hanya dicoba sekali dan berhasil sekali itu; isi belum
  direkonsiliasi ke master schools/DB (itu tugas koordinator import).
- Kab. Sukabumi dan Kab. Ponorogo tetap tidak terambil lewat endpoint ini.
