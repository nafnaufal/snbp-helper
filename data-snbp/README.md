# Data SNBP

Snapshot data SNBP per 30 Desember 2026, dikumpulkan dari sumber resmi (SNPMB, BAN-PT, LAM, Portal Data Kemdiktisaintek, dan pengumuman resmi PTN/sekolah). Folder ini berisi data mentah dan hasil olahannya; web Banding Prodi SNBP di root repo memakai turunan ringkasnya di `data/data.json`.

## Isi

- `snbp.db` — database SQLite lengkap (sekitar 59 MB).
- `csv/` — ekspor CSV semua tabel database (27 tabel, 276.616 baris), cocok dengan isi `snbp.db` saat snapshot ini dibuat. Tabel bayangan FTS5 (`search_index_*`) tidak diekspor karena bisa dibuat ulang dari `search_index`.
- `raw/` — berkas sumber dan provenance per pengumpulan (913 berkas, sekitar 74 MB): unduhan resmi, hasil panen endpoint publik, dan catatan status per batch.
- `laporan/` — laporan pengumpulan, audit, pembersihan, dan validasi per tahap.
- `skrip/` — skrip perakitan, pembersihan, dan impor yang dipakai.
- `skema-database-snbp.sql`, `README-skema-snbp.md` — skema dan penjelasan desain database.
- `CATATAN.md`, `cek-endpoint-snpmb-2026-12-21.md` — catatan dan hasil cek endpoint SNPMB.

Total folder ini sekitar 176 MB. Berkas backup database tidak ikut.

## Tabel utama

| Tabel | Baris | Isi |
| --- | ---: | --- |
| universities | 159 | PTN peserta SNPMB (76 akademik, 44 vokasi, 39 PTKIN) |
| study_programs | 6.608 | Program studi aktif |
| program_offerings | 26.612 | Riwayat daya tampung, peminat, diterima 2021-2026 |
| accreditations | 6.621 | Akreditasi institusi dan prodi, termasuk nomor SK dan masa berlaku |
| tuition_fees | 35.756 | Golongan UKT per prodi |
| schools | 43.346 | Sekolah |
| school_quotas | 67.840 | Kuota sekolah SNBP 2027 per jurusan |
| school_pdss_status | 40.245 | Status PDSS dan e-Rapor 2026 |
| supporting_subjects | 456 | Mata pelajaran pendukung per kelompok prodi |
| special_requirements | 481 | Syarat khusus prodi |
| school_acceptance_reports | 671 | Persebaran diterima per sekolah |
| aggregate_stats | 45 | Statistik agregat resmi SNPMB |
| sources / scrape_runs | 20 / 17 | Provenance sumber dan riwayat pengumpulan |

## Caveat

- UKT baru ada untuk 114 dari 159 PTN (4.496 prodi). Tahun akademik dan jalurnya campuran apa adanya dari sumber masing-masing kampus; ringkasan min-maks di web menggabungkan semua jalur, jadi angka maksimum bisa tarif mandiri atau kelas internasional.
- Akreditasi institusi: peringkat 159/159 PTN, nomor SK dan masa berlaku 158 PTN. Akreditasi prodi 6.462 dari 6.608 prodi.
- Kuota sekolah 2027 snapshot pengumuman 29 Desember 2026, diperbarui 30 Desember: 42.634 sekolah dari 524 dari 526 kabupaten/kota. Kabupaten Sukabumi dan Ponorogo masih gagal dari server SNPMB. Bonus e-Rapor 5% tidak tampil di endpoint, persentase yang ada adalah persentase dasar. Versi final sesudah masa sanggah (sampai 15 Januari 2027) belum diambil.
- Daya tampung SNBP 2027 per prodi belum tampil di SNPMB per 30 Desember 2026. Peminat dan diterima 2026 baru ada untuk 20 prodi terlaris. Daftar 6.608 prodi adalah prodi aktif, bukan penawaran resmi SNBP 2027, dan 13 PTKIN masih inferensi keikutsertaan.
- Persebaran diterima per sekolah bersifat parsial dan bias pengumuman, bukan data lengkap nasional. Sebagian baris campur jalur dan ditandai di kolom purity/caveat.
- Angka historis bukan peluang lolos pribadi dan bukan passing grade.

Rincian per tahap ada di `laporan/`.

## Cara pakai

```bash
sqlite3 data-snbp/snbp.db
sqlite3 data-snbp/snbp.db "select name, short_name from universities limit 5;"
sqlite3 data-snbp/snbp.db "select count(*) from tuition_fees;"
```

CSV bisa dibuka langsung atau diimpor ke alat lain. Kolom `source_url`, `fetched_at`, dan tabel `sources`/`scrape_runs` menunjukkan asal tiap data.
