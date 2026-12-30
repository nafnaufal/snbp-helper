# Pembersihan data SNBP, 27 Desember 2026

Backup sebelum menulis: `backup-snbp-pra-bersih-2026-12-27.db`.
Skrip: `clean_data.py` (dari berkas mentah existing, tanpa scraping ulang,
tanpa bypass). Analisis keputusan per baris: `raw/clean-persebaran-agregat.md`,
`raw/clean-ukt.md` (+ `clean-ukt-masuk.csv`, `clean-ukt-sisa.csv`),
`raw/clean-prodi-akreditasi-ptn.md`. Empat temuan kritis audit sudah beres
sebelumnya dan tidak diulangi. CSV tujuh tabel berubah diekspor ulang,
`search_index` dibangun ulang sesudahnya (47.071 baris).

## 1. Persebaran per sekolah

- Migrasi kolom `purity_flag` (`pure`/`pure_adjusted`/`mixed_unseparated`/
  `unknown`) + `caveat_flags` (token dipisah `;`). 84 baris terflag eksplisit,
  nol baris dihapus.
- SMAN 101 Jakarta (id 166): **10 → 18** dari daftar penuh halaman sumber
  (ITB 1, UB 1, UPI 1, UNTIRTA 1, UNJ 9, IPB 3, UNS 1, UNSIKA 1; audit
  lapis 3b). Tetap `partial`, sumber tidak menyebut total sekolah.
  Jumlah `row_kind='total'`: 14.695 → **14.703**.
- 25 partial terurai: 4 `mixed_unseparated` bukan SNBP murni (id 99, 363,
  380, 422; jumlah 447, wajib dikecualikan dari jumlah SNBP), 2 `unknown`,
  12 `pure_adjusted`. Tujuh baris naik partial→complete (angka tersimpan
  terbukti total SNBP murni sesudah penyesuaian); partial tersisa 18.
- Penanda lain: rekap sementara 30 baris, angka pembanding tahun lalu 8,
  judul vs isi 8, rincian tak menjumlah 6, konflik antar-sumber 4
  (termasuk SMAN 34 Jakarta tetap satu baris 21, alternatif 18 di note,
  flag `duplicate_in_source`), tahun ambigu 3, outlier 3.
- Sengaja dibiarkan: Kamal 107 vs 307, SMAN 34 21 vs 18, dan konflik lain
  tanpa bahan pemutus tetap apa adanya berflag, tidak ditebak.

## 2. UKT

- **996 baris masuk DB** dari 1.088 tak cocok (Unhas 507 alias Inggris,
  UB 143, UNY 104, Unpad 56, UNS 56, USU 48, Unair 38, Undip 24, UI 20
  Kesejahteraan Sosial→Ilmu Kesejahteraan Sosial). Semua padanan terverifikasi
  PTN+jenjang sama, alasan per baris tersimpan di note. Total UKT
  6.005 → **7.001 baris / 707 prodi / 10 PTN**. Duplikat logis 0.
- **92 baris tetap di luar** (`raw/clean-ukt-sisa.csv` + alasan): ITB 21 per
  fakultas (bukan prodi), 71 prodi tidak ada di daftar DB TA 2024.
- Normalisasi tahun/jalur semua 7.001 baris, kolom baru `year_label_raw`,
  `year_basis`, `pathway_detail`, `also_applies_to`, `group_kind`,
  `ipi_status`. `academic_year` hanya terisi bila tahun ajaran dinyatakan:
  UB/UNS 1.889 baris jadi NULL berlabel seleksi/peraturan 2026
  (`tahun_seleksi_tanpa_TA_eksplisit`), UNY 648 baris NULL
  (`tidak_terbukti`, label mentah 2025/2026 tapi SK 2024). Tidak ditebak.
- Pathway tanpa NULL: UNY 648 `TIDAK_DIBEDAKAN_SUMBER`; `SNBP/SNBT` gabungan
  dipertahankan berlabel, keberlakuan tambahan Undip UM SBUB/JPSV dan Unhas
  Mandiri Prestasi kini di `also_applies_to`. Tarif tunggal Unhas ditandai
  `group_kind='tarif_tunggal'`; makna IPI dibedakan di `ipi_status`
  (rentang bidang UGM, rentang kemampuan UNS, belum diambil UB Mandiri,
  sesuai kesanggupan UNY, tidak ada jalur ini).
- Sengaja dibiarkan: UKT 148 PTN lain belum dikerjakan; tahun ajaran
  UB/UNS/UNY menunggu verifikasi SK/peraturan sumber.

## 3. Statistik agregat

- Kolom baru `note` + `value_kind` (`printed`/`derived_sum`). Kaidah kanonis:
  dokumen tahun bersangkutan, deret waktu definisi paparan 2026, angka yang
  menjumlah persis menang. Alternatif semua disimpan di note, jejak tidak
  dihapus.
- Satu-satunya perubahan angka: id 32 total KIP diterima 2025
  NULL → **60.020** (turunan kanonis 50.553+9.467; alternatif tren 57.518
  di note).
- Selisih lain angka DB sudah kanonis, cukup note: pendaftar KIP akademik
  2026 273.980 (alt 285.504), KIP diterima akademik 2025 50.553
  (alt 48.051), total 2024 156.434 (alt 156.029), rincian 2024 definisi tren
  berlabel. Pendaftar KIP akademik 2025 tetap NULL beralasan.
  Daya tampung akademik 2026 kanonis 162.088 (bukan 162.116) dicatat di
  dokumen keputusan; belum ada kolomnya di DB.
- Note tidak-aditif untuk dimensi jenis PTN/pilihan/KIP, note turunan
  6 baris, note definisi KIP eligible dan jenjang 2025.

## 4. Prodi tak terpetakan

- **14 dari 108 dipetakan** karena padanan pasti berbasis kode PDDikti:
  10 Bimbingan Penyuluhan Islam → Pendidikan (32), 2 Teknika → Transportasi
  (51), 1 Tarjamah → Linguistik (3), 1 Tata Rias dan Busana → Desain (25).
  Terpetakan 6.514/6.608 (98,58%).
- 94 tetap NULL, masing-masing beralasan eksplisit di note (82 studi
  keagamaan Islam tidak ada kelompok agama di Kepmen, 4 kecantikan/kosmetik,
  2 Fisikawan Medik, 6 ambigu). Tidak dipaksakan.

## 5. Akreditasi

- Kolom baru `verification_status` + `verification_note` untuk semua 159 PTN:
  `terverifikasi_sk` 4 (ITS, UGM, UI, PNJ), `peringkat_saja` 140 (fallback
  Portal Data, kini tidak bisa dibaca sebagai data BAN-PT),
  `kedaluwarsa_perlu_cek` 1 (Unila, lewat 21 Des 2026, indikasi SK baru
  tidak dimasukkan), `kosong` 14.
- 14 PTN kosong dibuatkan baris kosong berpenanda (grade/SK NULL) supaya
  join eksplisit 159/159; kosong berarti belum terverifikasi, bukan tidak
  terakreditasi. Tidak ada peringkat/SK yang dikarang.
- Sengaja dibiarkan: SK/kedaluwarsa penuh dan akreditasi prodi menunggu
  akses BAN-PT dari IP Indonesia.

## 6. PTKIN inferensi

- Kolom baru `universities.snpmb_2027_status`: 13 PTKIN (id 147–159)
  `inferensi_ptkin_belum_terverifikasi`, 146 sisanya
  `peserta_2026_asumsi_lanjut`. Keduanya belum terverifikasi untuk 2027,
  tingkat buktinya dibedakan. Tidak ada PTN dihapus; flip saat daya tampung
  Februari 2027 terbit.

## 7. Normalisasi umum

- Slug sekolah duplikat: 4.190 baris diberi sufiks NPSN, duplikat slug 0,
  unique index dipasang. Slug prodi digenerate untuk 6.608 prodi, unik.
- `is_portfolio=1` untuk 106 prodi kelompok Seni + Keolahragaan.
- Bentuk asli 411 sekolah dipulihkan ke `form_raw` via NPSN
  (SMTK 154, SPK SMA 134, SMAK 75, SMAg.K 48); kolom `form` lama tidak diubah.
- `display_name` ternormalisasi spasi untuk sekolah dan prodi; nama resmi
  di kolom `name` tidak disentuh (kapitalisasi sumber, ejaan Trunojoyo,
  NPSN NPxxxx apa adanya).
- CSV tujuh tabel berubah diekspor ulang; `search_index` dibangun ulang
  47.071 baris (sekolah 40.245, prodi 6.608, PTN 159, kelompok 59),
  query FTS `kedokteran` pada prodi mengembalikan 182 baris.

## Verifikasi akhir

- `PRAGMA integrity_check` ok, `foreign_key_check` 0 pelanggaran.
- Duplikat: NPSN 0, slug sekolah 0, slug prodi 0, kunci logis UKT 0.
- Hitungan: persebaran total 14.703, partial 18, mixed_unseparated 4/447;
  agregat id 32 = 60.020 derived_sum; prodi NULL 94 beralasan;
  akreditasi 4/140/1/14; PTN status 146/13; UKT 7.001 baris/707 prodi.
- Skrip dijalankan ulang untuk membuktikan idempoten (tidak ada baris dobel);
  dua bug proses sempat ketemu dan diperbaiki di skrip: iterasi kursor FTS
  dan status akreditasi baris kosong tertimpa peringkat_saja.

## Sengaja dibiarkan

Kuota sekolah 29 Desember 2026, daya tampung Februari 2027, akreditasi
SK/prodi penuh (BAN-PT), UKT 148 PTN, 92 baris UKT sisa, 94 prodi NULL
beralasan, konflik persebaran tanpa bahan pemutus, dan statistik provinsi
asal yang tidak diterbitkan paparan resmi.
