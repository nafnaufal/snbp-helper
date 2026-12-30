# Laporan data lanjutan SNBP, 27 Desember 2026

Database `snbp.db` diupdate satu pintu oleh `assemble_lanjutan.py` dari berkas mentah di `raw/`. Backup sebelum menulis: `backup-snbp-2026-12-27.db`. Semua data publik tanpa login; tidak ada captcha/login/rate-limit yang di-bypass. Provenance di `sources` + `scrape_runs` (12/12) dan notes per dataset di `raw/`. Foreign key check bersih, duplikat kunci unik nol.

Migrasi kecil terdokumentasi: `accreditations.valid_until` INTEGER tahun menjadi TEXT tanggal ISO penuh; kolom `note` ditambah ke `study_programs`, `school_acceptance_reports`, `tuition_fees`, `special_requirements`. Data lama tidak rusak.

## Baris sebelum / sesudah

| Tabel | Sebelum | Sesudah | Sumber |
|---|---:|---:|---|
| study_programs | 0 | 6.608 | XLSX Portal Data Kemdiktisaintek 2025 (TA 2024) |
| accreditations | 5 | 145 | Peringkat Portal Data 2025; SK sampel lama |
| aggregate_stats | 0 | 45 | Paparan/siaran pers resmi SNPMB |
| school_acceptance_reports | 0 | 432 | Pengumuman sekolah/Kemenag/Dinas/media |
| tuition_fees | 0 | 6.005 | Situs PTN resmi, 10 PTN cocok prodi |
| special_requirements | 0 | 105 | PTN resmi + SNPMB |

## Per dataset

**1. Prodi per PTN.** XLSX resmi 34.711 prodi disaring ke 159/159 PTN, jenjang S1 4.852 / D4 775 / D3 647 / profesi 334. Terpetakan ke 59 kelompok 6.500 (98,37%); 108 tak terpetakan beralasan (92 studi keagamaan Islam, tidak ada kelompok agama di Kepmen). Ini prodi aktif TA 2024, bukan penawaran SNBP 2027; rekonsiliasi wajib saat daya tampung terbit Februari 2027. Detail `raw/prodi-notes.md`.

**2. Akreditasi.** Direktori BAN-PT tidak terjangkau dari VM (koneksi ditutup server, bukan 429/captcha; dugaan WAF/IP datacenter), berhenti tanpa bypass. Fallback resmi Portal Data: peringkat institusi 145/159 (Unggul 79, Baik Sekali 36, Baik 13, B 13, A 4), tanpa no SK/kedaluwarsa kecuali 5 sampel lama. 14 PTN kosong termasuk 8 UIN baru. Akreditasi prodi 0 baris, celah LAM belum terukur. Perlu sesi browser dari IP Indonesia/Chrome pengguna + cek robots.txt BAN-PT sebelum pengambilan massal. Kedaluwarsa Unila 21 Des 2026 sudah lewat, perpanjangan belum terverifikasi. Detail `raw/akreditasi-notes.md`.

**3. Statistik agregat.** 45 baris resmi: 2026 (16), 2025 (18), 2024 (11); dimensi total, jenis sekolah, jenis PTN, pilihan, KIP, jenjang 2025. Provinsi asal 0 baris, paparan 2026 tidak memuatnya dan PDF resmi 2025/2024 tidak terjangkau lagi; angka media tidak dimasukkan. Selisih antar dokumen resmi dicatat di `raw/aggregate-notes.md`. Daya tampung tidak masuk tabel (tidak ada kolomnya), angkanya di notes.

**4. Persebaran per sekolah.** 432 baris masuk (1 tanpa school_id dilewati, tetap di CSV mentah), 371 sekolah unik, 99,8% cocok NPSN. Per tahun: 2026 295 sekolah, 2025 77, 2024 32. Hanya sekitar 5,4%/2,2%/0,8% dari total lolos nasional, bias sekolah besar/unggulan dan Jawa/kota besar. Baris `partial` bukan SNBP murni wajib difilter downstream. Tanpa nama siswa. Detail `raw/persebaran-sekolah-notes.md`.

**5. UKT + syarat khusus.** Kurasi mentah 7.093 baris UKT dari 11 PTN; 6.005 cocok ke study_programs dan masuk DB (UGM, USU, UB, UNS, UNY, Unpad, Undip, Unair, Unhas, UI parsial). 1.088 tidak cocok nama prodi (terbesar Unhas 507, nama Inggris di sumber; ITB 21 baris per fakultas memang bukan prodi) dan tetap ada di `raw/tuition_fees.csv` untuk pencocokan alias belakangan. 148 PTN belum dikerjakan. Syarat khusus 105 baris. Tahun ajaran apa adanya per PTN (2024/2025 s.d. 2026/2027). Detail `raw/ukt-notes.md`.

## Tertunda

- Akreditasi SK/kedaluwarsa 159 PTN + akreditasi prodi: menunggu akses BAN-PT dari IP Indonesia.
- Provinsi asal agregat: menunggu PDF paparan resmi 2025 ketemu.
- UKT 148 PTN + alias nama prodi Unhas dll.
- Kuota sekolah 29 Des 2026 dan daya tampung Februari 2027 di luar tugas ini.
