# Probe SNPMB resmi — daya tampung & kuota sekolah

Waktu probe: 2026-12-27 20:51–20:53 WIB (13:51–13:53 UTC), dari VM ini,
publik tanpa login, satu request sekali jalan dengan jeda ±3 detik,
User-Agent jujur `MuseProbe/1.0 (public SNPMB structure check)`.
Tidak ada captcha/login/429/blokir yang ditemui; tidak ada bypass.
Database `~/workspace/snbp/data/snbp.db` tidak disentuh.
Sampel CSV `riwayat-snpmb-resmi-sampel.csv` TIDAK dibuat: halaman daya
tampung resmi sudah 404, jadi tidak ada data yang bisa disampel.

## 1. Daya tampung SNBP resmi — SUDAH TIDAK TAMPIL (404), bukan 2026, belum 2027

| URL dicek | Status | Bukti |
|---|---|---|
| https://snpmb.id/snbp/daya-tampung-snbp | 404, 18.147 byte | `<title>Page not Found \| Seleksi Nasional Penerimaan Mahasiswa Baru</title>`, isi "Error 404 Woops. Looks like this page doesn't exist." |
| https://www.snpmb.id/snbp/daya-tampung-snbp | 404, 17.597 byte | Judul sama "Page not Found" |
| https://snpmb.id/snbp/daftar-ptn-snbp (varian yang disebut sumber sekunder sekolah) | 404, 18.140 byte | Judul sama "Page not Found" |
| https://www.snpmb.id/ (beranda) | 200, 27.040 byte | Navigasi SNBP hanya: `/snbp/informasi-umum`, `/snbp/viewer-data-sekolah` (Monitoring PDSS), `/snbp/pengumuman-snbp`. Tidak ada tautan daya tampung/kuota. Menu di halaman 404 juga sama (Informasi Umum, Vervalpd, Monitoring PDSS, Pengumuman SNBP). |
| https://www.snpmb.id/snbp/informasi-umum | 200, 28.086 byte | Sudah ketentuan 2027 (kuota akreditasi A 40% / B 30% / C 20% +5% e-Rapor; lulus SNBP 2027/2026/2025 tidak boleh UTBK-SNBT 2027). Teks masih menyebut "Daftar program studi dan daya tampung SNBP dapat dilihat pada menu Daya Tampung SNBP", tetapi menu/tautannya tidak ada di navigasi. |
| https://www.snpmb.id/sitemap.xml | 404 | Halaman "Page not Found" yang sama; tidak ada sitemap publik untuk memetakan route lain. |

Kesimpulan daya tampung: per 27 Des 2026 halaman resmi sudah dicabut dalam
transisi ke siklus 2027. Data siklus 2026 (daya tampung 2026 + riwayat
peminat/diterima per prodi) TIDAK lagi tampil publik di URL resmi, dan data
2027 belum tampil. Jadi tidak ada struktur API/JSON frontend yang bisa
dipetakan dari halaman live, dan tidak ada sampel 3 PTN yang bisa diambil.

Struktur terakhir yang teramati (bukan live): salinan crawl mesin pencari
2026-12-06 atas URL yang sama masih menampilkan judul "Daya Tampung SNBP",
"146 PTN Tersedia" (Akademik 76, Vokasi 44, PTKIN 26 — komposisi siklus
2026, bukan 159 PTN 2027), daftar PTN berkode 4 digit (mis. Universitas
Indonesia 1321, Universitas Gadjah Mada 1361, Institut Teknologi Bandung
1332), panel "Data Historis (5 Tahun Terakhir)", dan tabel prodi berkode
dengan kolom No | Kode | Program Studi | Jenjang | Daya Tampung |
Portofolio yang dimuat asinkron ("Memuat data program studi…", saat crawl
gagal: "Gagal memuat data program studi."). Ini bukti bentuk halaman lama
saja; endpoint di baliknya tidak teridentifikasi dan halamannya kini 404,
jadi jangan dianggap jalur ambil yang masih hidup.

## 2. Kuota sekolah SNBP 2026 — halaman kuota MATI (404); monitoring PDSS masih data 2026 tapi BUKAN kuota

| URL dicek | Status | Bukti |
|---|---|---|
| https://snpmb.id/snbp/kuotasekolah (URL persis dari PDF resmi Sosialisasi PDSS 2026: "Dapat diakses melalui https://snpmb.id/snbp/kuotasekolah oleh publik") | 404, 18.140 byte | "Page not Found", "Error 404 Woops. Looks like this page doesn't exist." |
| https://snpmb.id/snbp/kuota-sekolah (varian bertanda hubung dari sumber sekunder) | 404, 18.147 byte | "Page not Found" yang sama |
| https://www.snpmb.id/snbp/viewer-data-sekolah | 200, 17.653 byte | Judul "Monitoring PDSS"; satu iframe `https://pantau-snbp.snpmb.id/` |
| https://pantau-snbp.snpmb.id/ | 200, 1.219 byte | Shell Dart, judul "SNBP", memuat `/js/main.dart.js?v=2025.0.33` (versi sama persis dengan pengambilan 20 Des 2026) |
| https://pantau-snbp.snpmb.id/js/main.dart.js?v=2025.0.33 | 200, 485.765 byte | Satu-satunya path API publik di JS: `/api/public/v1/pdss/list/city`, `/api/public/v1/pdss/school/finalization/search`, `/api/public/v1/pdss/statistic/erapor/total`, `/api/public/v1/pdss/statistic/finalization/total`. Kata "kuota" muncul 0 kali; tidak ada endpoint kuota/akreditasi/jumlah siswa eligible. |
| https://pantau-snbp.snpmb.id/api/public/v1/pdss/statistic/finalization/total | 200, 135 byte JSON | `{"total_information_finalized":27777,"total_curriculum_finalized":24639,"total_student_finalized":25256,"total_score_finalized":25679}` — `total_score_finalized` 25.679 sama persis angka finalisasi siklus 2026 yang tercatat 21 Des 2026, jadi monitoring masih data 2026 dan tidak berubah. |
| https://www.snpmb.id/jadwal-penting | 200, 19.388 byte | "Jadwal SNBP 2027: Pengumuman Kuota Sekolah 29 Desember 2026; Sanggah 29 Desember 2026 – 15 Januari 2027; … Pengisian PDSS 04 Januari - 01 Februari 2027; Pendaftaran SNBP 02 - 16 Februari 2027" |

Kesimpulan kuota: tidak ada jalur kuota per sekolah (per NPSN/lokasi) yang
masih menjawab data 2026. Kedua URL kuota yang diketahui 404, menu Kuota
Sekolah tidak ada di navigasi (FAQ resmi masih menjelaskan pencarian per
lokasi/NPSN, tetapi menunya belum tampil lagi), dan satu-satunya aplikasi
sekolah publik yang hidup (pantau-snbp) hanya berisi status finalisasi PDSS
2026 tanpa kolom kuota. Karena tidak ada halaman/endpoint kuota yang hidup,
uji 2–3 NPSN contoh tidak dilakukan — tidak ada tempat publik untuk
mengujinya. Kuota siklus 2027 dijadwalkan diumumkan 29 Desember 2026;
cek ulang sesudah tanggal itu (halaman kuota kemungkinan muncul lagi
dengan data 2027, bukan 2026).

## Ringkas

- Daya tampung resmi: 404 di semua URL yang diketahui, menu dicabut, situs
  sudah ketentuan 2027. Data 2026 tidak lagi publik di sana; data 2027
  belum tampil. Sampel CSV tidak dapat dibuat.
- Kuota sekolah 2026: halaman kuota 404 (kedua varian URL), tidak ada
  endpoint kuota di pantau-snbp; monitoring PDSS tetap hidup dengan data
  finalisasi 2026 yang sama (25.679), tetapi itu bukan kuota.
- Langkah berikutnya yang masuk akal: probe ulang 29 Des 2026 (pengumuman
  kuota 2027) dan menjelang pendaftaran SNBP Feb 2027 (daya tampung 2027);
  untuk riwayat 2026/2021–2025 per prodi perlu sumber lain karena jalur
  resmi publiknya sudah ditutup.
