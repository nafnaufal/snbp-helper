# Laporan primary data SNBP, 21 Desember 2026

Database: `snbp.db` (SQLite, skema `../skema-database-snbp.sql`, 10,9 MB), dirakit oleh `assemble.py` dari berkas di `raw/`. CSV per tabel utama ada di folder ini. Semua data publik tanpa login; tidak ada captcha/login/rate-limit yang di-bypass. Provenance per dataset ada di tabel `sources` + `scrape_runs` dan notes di `raw/`.

## Isi database

| Tabel | Baris | Sumber | Status |
|---|---:|---|---|
| provinces | 38 | Dataset wilayah rujukan Kepmendagri 2025 | Lengkap; kode Kemendagri, bukan BPS |
| regencies | 514 (416 kabupaten, 98 kota) | Sama | Lengkap |
| universities | 159 (76 akademik, 44 vokasi, 39 PTKIN) | Rekonstruksi, lihat bawah | **Belum terverifikasi penuh** |
| program_groups | 59 | Kepmendikdasmen 102/M/2025 | Lengkap persis 59 |
| subjects | 27 | Sama | Nama apa adanya dari lampiran |
| supporting_subjects | 456 | Sama | Termasuk 118 baris SMK dari Diktum KETIGA |
| schedule_events | 17 | snpmb.id/jadwal-penting | Resmi, terverifikasi |
| documents | 3 | snpmb.id/unduhan | Resmi 2027 |
| schools | 40.245 | Monitoring PDSS SNPMB | Siklus 2026 |
| school_pdss_status | 40.245 | Sama | 25.637 pengisian selesai, 1.526 e-Rapor |
| accreditations | 5 | BAN-PT (sampel, verifikasi silang) | Sampel saja |
| sources / scrape_runs | 7 / 7 | — | Provenance |
| search_index (FTS5) | 40.463 | Turunan | PTN + sekolah + kelompok prodi |

Tabel lain (study_programs, program_offerings, school_quotas, tuition_fees, dll.) masih kosong, menunggu data berikutnya.

## Catatan per dataset

**159 PTN.** Daftar nama resmi peserta SNPMB 2027 belum diterbitkan (menu Daya Tampung belum tampil). Angka 159 = 76/44/39 resmi dari rilis Kemdiktisaintek 15 Des 2026. Daftar nama direkonstruksi: 146 PTN peserta 2026 (76/44/26, nama dari salinan data daya tampung SNPMB) diasumsikan lanjut karena rincian akademik/vokasi tidak berubah, ditambah 13 PTKIN yang diidentifikasi dari daftar UM-PTKIN 2026. Ke-13 nama itu **inferensi, belum terverifikasi per nama** (ditandai di `raw/ptn159.csv` kolom source_note; risiko penggeser: UIN Sultan Amai Gorontalo, UIN Kendari, UIN Siber Syekh Nurjati Cirebon). Verifikasi penutup saat Daya Tampung 2027 terbit. `legal_status` dan `website` kosong, `city` belum diverifikasi per kampus.

**Wilayah.** 38 provinsi dan 514 kab/kota, kode Kemendagri (provinsi sama dengan BPS). Nomor Kepmendagri persis belum diverifikasi. Pencocokan sekolah ke kab/kota: 40.232 dari 40.245 cocok; 13 sisanya sekolah luar negeri (provinsi/kab-kota kosong).

**Mapel pendukung.** PDF resmi ada di Pusmendik tapi servernya menolak koneksi dari VM ini, jadi dipakai salinan publik berstempel Biro Hukum yang ukurannya cocok dengan resmi (belum dibandingkan byte-per-byte). Lampiran hanya memuat kolom Merdeka + K13 IPA/IPS/Bahasa; 118 baris `smk` berasal dari Diktum KETIGA yang berlaku umum, ditandai di kolom note, bisa dibuang bila mau murni lampiran (sisa 338 baris). Nama mapel tidak dinormalisasi lintas kurikulum.

**Jadwal dan dokumen.** 17 event resmi (1 launching, 8 SNBP, 8 UTBK-SNBT) dan 3 dokumen 2027. Bagian unduhan panduan portofolio/PDSS 2027 masih kosong di situs; halaman Informasi Umum SNBT masih berisi ketentuan 2026.

**Sekolah PDSS.** Endpoint publik ditemukan dari HTML/JS halaman monitoring: iframe `pantau-snbp.snpmb.id`, data CSV per provinsi dari `/api/public/v1/pdss/school/finalization/search`. Diambil 39 provinsi dengan jeda sopan, 40.245 sekolah, NPSN unik semua. Data masih siklus 2026. Pemetaan ke skema: status finalisasi masuk `school_pdss_status` (bukan `schools.status` negeri/swasta, itu masih kosong); bentuk SMTK/SMAK/SMAg.K/SPK SMA (411 sekolah) dipetakan ke `lainnya` karena CHECK skema, bentuk aslinya ada di `raw/schools_pdss.csv`; `fill_method` hanya terisi `erapor` untuk 1.526 sekolah, sisanya kosong karena manual/hybrid tidak dibedakan sumber.

**Prodi dan akreditasi (baru penilaian + sampel).** PDDikti langsung tidak bisa diambil sopan (reCAPTCHA). Jalur resmi pengganti: Portal Data Kemdiktisaintek (`data.kemdiktisaintek.go.id`) menyediakan XLSX publik tanpa login (daftar prodi aktif, daftar PT, PT + akreditasi), belum diunduh/diinspeksi kolomnya, lag 1–2 tahun ajaran. Direktori BAN-PT terbuka tanpa login/captcha dan mencakup PTKIN, tapi pola form pencariannya belum terverifikasi (fetch teks hanya mengembalikan header tabel); sampel 5 PTN (UI, UGM, ITS, Unila, PNJ, semua Unggul) diverifikasi silang dan masuk tabel. `accreditations.valid_until` di skema INTEGER tahun, jadi tanggal penuh hanya ada di `raw/akreditasi-institusi-sampel.csv`; disarankan skema diubah ke tanggal penuh (akreditasi Unila kedaluwarsa tepat 21 Des 2026).

## Verifikasi

- PTN 159 terbagi 76/44/39, nama dan slug tanpa duplikat.
- Kelompok prodi tepat 59, duplikat (kelompok, mapel, kurikulum) nol.
- NPSN 40.245 unik, foreign key check bersih.

## Langkah berikutnya yang disarankan

1. Unduh 3 XLSX Portal Data Kemdiktisaintek, saring 159 PTN + S1/D4/D3 untuk `study_programs`.
2. Verifikasi form BAN-PT sekali, lalu akreditasi institusi 159 PTN (±1 request/PTN, jeda 3–5 detik).
3. 29 Des 2026: kuota sekolah 2027; Februari 2027: daya tampung + rekonsiliasi daftar 159 PTN dan prodi peserta.
4. Akreditasi prodi per PTN dari BAN-PT, LAM hanya untuk celah.

Detail provenance, URL persis, dan hambatan per dataset: `raw/ptn-wilayah-notes.md`, `raw/mapel-pendukung-notes.md`, `raw/jadwal-pdss-notes.md`, `raw/prodi-akreditasi-notes.md`.
