# Mapel pendukung SNBP — Kepmendikdasmen 102/M/2025: provenance & catatan ekstrak

## Sumber

- Dokumen: Keputusan Menteri Pendidikan Dasar dan Menengah Nomor 102/M/2025
  tentang Mata Pelajaran Pendukung Program Studi dalam Seleksi Nasional
  Berdasarkan Prestasi, ditetapkan di Jakarta 29 Juli 2025 (Menteri Abdul Mu'ti).
  Mencabut Kepmendikbudristek 345/M/2022.
- **Salinan publik, BUKAN unduhan langsung dari server resmi** (lihat Hambatan).
  - Halaman penunjuk salinan: https://www.komunitasbelajar.id/2025/08/kepmendikdasmen-nomor-102m2025-tentang.html
  - Tautan unduh di halaman itu: https://drive.google.com/file/d/1GT8xdULhZ6yf-sF9nX5vIfoLE2D0oQea/view?usp=sharing
  - URL yang benar-benar diambil via curl: https://drive.google.com/uc?export=download&id=1GT8xdULhZ6yf-sF9nX5vIfoLE2D0oQea
  - Waktu ambil: 2026-12-20T17:18:47Z (UTC)
  - Berkas tersimpan: `kepmen-102-2025.pdf`, 11 halaman, 1.303.061 byte,
    sha256 `ff757600e04dac9760ff73f1ec1d6055d3384d51973ae21873291c327d56fe31`.
  - Isi PDF adalah SALINAN resmi (ada stempel Biro Hukum + "Salinan sesuai
    dengan aslinya", Kepala Biro Hukum Muhammad Ravii) dengan watermark
    situs penyalin di text layer. Ukuran 1.303.061 byte cocok dengan ukuran
    yang dicantumkan halaman regulasi resmi Pusmendik (1264 KB) — indikasi
    berkas yang sama, tapi bukan bukti hash resmi.
- Keberadaan versi resmi terkonfirmasi dari:
  - https://pusmendik.kemendikdasmen.go.id/tka/unduhan/ (memuat
    "Kepmendikdasmen Nomor 102_M_2025_Mata Pelajaran Pendukung Program Studi
    dalam SNBP")
  - https://pusmendik.kemendikdasmen.go.id/regulasi?page=2 (memuat
    "Kepmendikdasmen Nomor 102/M/2025 ... Ukuran File: 1264 KB")
  - https://pusatinformasi.ult.kemendikdasmen.go.id/hc/id/articles/51898826959769-Kenali-Tes-Kemampuan-Akademik-TKA
    (tautan "Cek Kepmendikdasmen Nomor 102/M/2025 di sini" mengarah ke
    pusmendik.kemendikdasmen.go.id)

## Hambatan

- Server resmi `pusmendik.kemendikdasmen.go.id` menolak koneksi dari VM ini:
  `curl` ke `/tka/unduhan/` dan `/regulasi?page=2` menghasilkan
  `curl: (52) Empty reply from server`. Fetch teks tautan PDF resminya juga
  gagal (network error). Tidak diulang-ulang / tidak di-bypass; karena itu
  dipakai salinan publik di atas dan ditandai jelas sebagai salinan.
- Text layer PDF salinan adalah OCR + watermark, berantakan untuk parsing
  otomatis (mis. "NOMOR lO2lMl2O2s"). Ekstrak karena itu TIDAK murni
  pdftotext.

## Cara ekstrak

1. `pdftotext -layout` untuk cek struktur + diktum.
2. `pdftoppm -png -r 200` halaman 4–11 (lampiran halaman 1–8), lalu
   transkripsi manual-visual tiap sel tabel (rumpun, no, kelompok,
   Merdeka, K13 IPA/IPS/Bahasa), dicek silang ke hasil pdftotext.
3. Skrip Python menulis CSV dan memverifikasi: nomor 1–59 berurutan,
   tidak ada duplikat (kepmen_no, subject_name, curriculum).

## Struktur lampiran & keputusan pemetaan

- Lampiran berjudul "DAFTAR MATA PELAJARAN PENDUKUNG PROGRAM STUDI UNTUK
  SMA/MA/SMK/MAK SEDERAJAT" dengan kolom: RUMPUN ILMU | NO. | KELOMPOK
  PROGRAM STUDI | mapel Kurikulum Merdeka | mapel Kurikulum 2013
  (IPA / IPS / BAHASA). **Tidak ada kolom SMK terpisah di lampiran.**
- Jumlah kelompok: **59 persis** (no. 1–59). Rumpun: HUMANIORA 5 (1–5),
  ILMU SOSIAL 4 (6–9), ILMU ALAM 7 (10–16), ILMU FORMAL 3 (17–19),
  ILMU TERAPAN 40 (20–59). Cluster ditulis apa adanya huruf kapital
  seperti dokumen; sel rumpun kosong di halaman lanjutan diisi rumpun
  yang sedang berjalan (ILMU TERAPAN untuk 26–59). Di halaman lampiran 3
  sel rumpun tertulis "ILMU TERAPAN / Ilmu Terapan" (duplikasi di dokumen).
- `supporting_subjects.csv`: 456 baris = 338 baris lampiran
  (merdeka 85, k13_ipa 87, k13_ips 82, k13_bahasa 84) + 118 baris `smk`.
  Satu baris per (kelompok, mapel, kurikulum); penghubung "dan/atau" dan
  "/" dipecah jadi baris terpisah, teks sel asli disimpan di `note`
  untuk sel multi-mapel.
- **Baris `smk` (118 = 59 kelompok × 2 mapel) berasal dari Diktum KETIGA,
  bukan lampiran**: "Nilai mata pelajaran dasar-dasar program keahlian
  dan/atau mata pelajaran produk/projek kreatif dan kewirausahaan bagi
  peserta didik lulusan SMK/MAK merupakan salah satu komponen seleksi
  nasional berdasarkan prestasi untuk mendukung program studi yang
  dipilih." Karena rumusnya umum (prodi yang dipilih, tanpa pembedaan
  kelompok), kedua mapel diterapkan ke semua 59 kelompok dan setiap baris
  diberi note asal-usul ini. Koordinator boleh membuang/mengubahnya bila
  skema menginginkan hanya isi lampiran; tanpa baris smk totalnya 338.
- Nama mapel apa adanya dari dokumen, tanpa normalisasi berlebihan.
  Pengecualian kecil: kapitalisasi awal diseragamkan untuk "matematika"
  (no. 7 Merdeka & K13 IPS tertulis huruf kecil) menjadi "Matematika",
  dan dua mapel SMK dari diktum diawali huruf kapital. Frasa
  "bahasa asing yang relevan" (no. 4) dipertahankan huruf kecil seperti
  dokumen, berbeda dari "Bahasa Asing lainnya" (no. 50).
- Nama khas yang dipertahankan sebagai subject tersendiri:
  "Matematika dari kelompok peminatan MIPA" (K13 IPA),
  "Bahasa dan Sastra Inggris" (no. 50 K13 Bahasa),
  "Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)" (no. 49 Merdeka
  & K13 IPA) vs "PJOK" saja (no. 49 K13 IPS/Bahasa, tanpa Biologi).
- No. 32 Pendidikan: semua kurikulum berisi frasa
  "Paling banyak 1 (satu) mata pelajaran pendukung yang relevan dengan
  program studi kependidikannya" — bukan nama mapel spesifik; disimpan
  sebagai subject_name frasa itu + note penjelas (4 baris).
- Ejaan kelompok apa adanya, termasuk "Teknik atau rekayasa" (r kecil),
  "Ilmu dan Sains Pertanian" (no. 20, "dan" bukan "atau"), dan nama
  panjang no. 52/53/55/56 yang terpotong antarhalaman (no. 55 lanjut
  dari halaman lampiran 7 ke 8; no. 32 lanjut dari halaman 4 ke 5).

## Verifikasi

- program_groups.csv: 59 baris data, kepmen_no 1–59 unik berurutan.
- supporting_subjects.csv: 456 baris data, 0 duplikat
  (kepmen_no, subject_name, curriculum).
- Mapel unik: 27, terdiri dari 24 nama mapel lampiran + 1 frasa
  Pendidikan (no. 32) + 2 mapel SMK dari diktum.
- Setiap kelompok punya baris untuk kelima kurikulum
  (merdeka, k13_ipa, k13_ips, k13_bahasa, smk).

## Belum terverifikasi / catatan untuk koordinator

- PDF yang diekstrak adalah salinan publik, belum dibandingkan byte-per-byte
  dengan berkas resmi Pusmendik (server resmi tidak terjangkau dari VM ini).
  Bila nanti bisa diunduh dari IP Indonesia, cocokkan sha256/isi lampiran.
- Apakah baris `smk` per kelompok diinginkan, atau cukup dicatat sebagai
  aturan umum Diktum KETIGA, adalah keputusan koordinator (lihat di atas).
- Penyatuan nama mapel lintas kurikulum (mis. PPKn vs Pendidikan Pancasila,
  Sejarah vs Sejarah Indonesia, PJOK vs nama panjangnya, Matematika dari
  kelompok peminatan MIPA vs Matematika Tingkat Lanjut) sengaja TIDAK
  dilakukan di CSV ini.
