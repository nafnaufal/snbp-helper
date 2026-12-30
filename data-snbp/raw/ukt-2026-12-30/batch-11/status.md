# Batch 11 — UKT resmi vokasi (fetched_at 2026-12-30)

Cakupan: 9 PTN (95–103), 213 prodi. Terpetakan yakin ke `ukt.csv`: 104 prodi, 621 baris.
Sisa ke `sisa.csv`: 109 prodi. Semua baris ukt TA 2026/2027, prioritas seleksi nasional,
jalur apa adanya dari sumber. Hanya sumber resmi PTN; nominal agregator tidak ditranskripsi.
Tidak ada 429/403 yang ditemui; tidak ada bypass.

## Per PTN

| ID | PTN | Prodi | Terpetakan | Baris ukt | Sisa | Sumber resmi & jalur |
|---|---|---|---|---|---|---|
| 95 | Politeknik Negeri Kupang (PNK) | 16 | 0 | 0 | 16 | Laman PMB resmi hanya biaya pendaftaran; tabel kategori 1–7 hanya di carousel Instagram resmi 4 Jun 2026 (gambar, nominal tak terbaca teks) |
| 96 | Politeknik Negeri Lampung (POLINELA) | 35 | 0 | 0 | 35 | Situs resmi tidak memuat tabel tarif per prodi; UKT ditetapkan perorangan via SIDU. Laman Mandiri 2026 hanya biaya daftar + SPI SK 444/PL15/KPTS/2024 (TA 2024/2025) |
| 97 | Politeknik Negeri Lhokseumawe (PNL) | 27 | 0 | 0 | 27 | Pengumuman daftar ulang SNBP 2026/2027 di pnl.ac.id berupa gambar tanpa teks tarif; dokumen biaya mandiri tak ditemukan sebagai teks resmi |
| 98 | Politeknik Negeri Madiun (PNM) | 15 | 15 | 120 | 0 | https://pmb.pnm.ac.id/uang-kuliah-tunggal/ — tabel per prodi Kelompok I–VIII, dirujuk laman SNBP/SNBT 2026 → pathway SNBP/SNBT |
| 99 | Politeknik Negeri Madura (POLTERA) | 7 | 7 | 49 | 0 | https://portal-pmb.poltera.ac.id/jalur-seleksi-nasional-berdasarkan-prestasi-snbp/ — Kelompok 1–7 + kolom Mandiri (= nominal Kel. 7, dicatat di also_applies_to baris Kel. 7) → pathway SNBP apa adanya |
| 100 | Politeknik Negeri Malang (POLINEMA) | 41 | 41 | 243 | 0 | https://spmb.polinema.ac.id/portal/informasi_2026/snbt — Tabel UKT SNBP (gambar) per jenjang × Rekayasa/Tata Niaga Kel. 1–6, IPI Rp0 → SNBP/SNBT; PSDKU sama. Teknologi Pemeliharaan Pesawat Udara khusus: Rp500 rb/Rp1 jt/Rp9,5 jt (nomor kelompok nominal tertinggi tak dipastikan, group_no kosong) |
| 101 | Politeknik Negeri Manado (POLIMDO) | 22 | 20 | 20 | 2 | https://polimdo.ac.id/penerimaan-mahasiswa-baru-tahun-akademik-2026-2027/ — satu angka UKT/prodi, tanpa rincian kelompok/jalur → TIDAK_DIBEDAKAN_SUMBER, group_kind TARIF_TUNGGAL_SUMBER |
| 102 | Politeknik Negeri Medan (POLMED) | 26 | 0 | 0 | 26 | PDF penetapan tarif UKT 6 kelompok di polmed.ac.id tak menghasilkan teks; klasifikasi Tata Niaga/Rekayasa per prodi tak terkonfirmasi dari teks resmi |
| 103 | Politeknik Negeri Media Kreatif (POLIMEDIA) | 24 | 21 | 189 | 3 | https://pmb.polimedia.ac.id/pages/biayakuliah — Gol. 1–9 per prodi, SNBP/SNBT sesuai kemampuan; Mandiri gol. 7–9 (PSDKU 5/6) di also_applies_to, IPI mandiri di note |

Catatan padanan:
- POLTERA: sumber memuat 8 prodi termasuk Sarjana Terapan Teknologi Rekayasa Informatika
  Industri yang tidak ada di `prodi/099.csv`; tidak dimasukkan.
- POLIMDO sisa: D3 Akuntansi Perpajakan (4890) dan D3 Teknik Mesin (4896) tidak tercantum
  di daftar UKT laman PMB 2026/2027.
- POLIMEDIA sisa: D3 Penerbitan (Kampus Kota Makassar) (4942), D3 Penerbitan (Kampus Kota
  Medan) (4943), D3 Teknik Kemasan (4952). Tabel sumber memuat baris duplikat Periklanan
  Medan/Makassar masing-masing dua kali; padanan tidak ditebak.
- POLINEMA: klasifikasi Rekayasa/Tata Niaga mengikuti daftar jurusan di laman SNBT resmi
  (Sistem Informasi Bisnis & Manajemen Informatika = Rekayasa; Akuntansi/Administrasi
  Niaga termasuk Bahasa Inggris, Pengelolaan Arsip, Usaha Perjalanan Wisata, Keuangan =
  Tata Niaga). Tabel UKT di laman resmi berupa gambar; nominal Kel. V–VI terkonfirmasi teks
  resmi laman jalur Mandiri 2026, diungkapkan di note tiap baris.
- PNM: tabel UKT sendiri tanpa label tahun/jalur; TA 2026/2027 dan pathway SNBP/SNBT
  diambil dari laman SNBP/SNBT 2026 yang merujuk tabel itu (kisaran cocok Rp500 rb–Rp7 jt),
  dicatat di year_basis/pathway_detail.
- IPI: hanya diisi bila sumber menyebutnya untuk jalur baris itu (POLINEMA 0/0
  TIDAK_DIKENAKAN; POLIMEDIA TIDAK_DIKENAKAN_SNBP_SNBT dengan nominal IPI mandiri di note;
  lainnya TIDAK_DISEBUT_SUMBER, ipi_min/max kosong).

## Verifikasi

- Duplikat: 0 duplikat persis; 0 duplikat (study_program_id, group_no).
- Monoton: nominal naik tegas mengikuti group_no di semua prodi berkelompok; 0 pelanggaran.
- Cakupan: 104 prodi ukt + 109 sisa = 213 = total `prodi/095–103.csv`; tanpa tumpang tindih,
  tanpa prodi hilang/asing.
- Sampel 3 (cek ulang ke sumber):
  1. PNM D3 Teknologi Informasi (4830): 500 rb, 1 jt, 2,25 jt, 2,75 jt, 3,75 jt, 5 jt,
     5,25 jt, 5,5 jt — cocok baris Rekayasa D3 tabel resmi.
  2. POLINEMA D4 Usaha Perjalanan Wisata (4887, Tata Niaga): 500 rb, 1 jt, 3 jt, 3,5 jt,
     4,75 jt, 6,25 jt — cocok kategori Sarjana Terapan Tata Niaga.
  3. POLIMEDIA D4 Animasi (4953): 500 rb, 1 jt, 2,5 jt, 3,5 jt, 4,5 jt, 6 jt, 7 jt, 8 jt,
     10 jt — cocok baris D4 Animasi tabel resmi.
- Pathway: SNBP/SNBT 552 baris, SNBP 49, TIDAK_DIBEDAKAN_SUMBER 20. academic_year semua
  2026/2027; fetched_at semua 2026-12-30.
