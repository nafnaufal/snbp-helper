# Skema database SNBP

SQLite / Cloudflare D1. File: `skema-database-snbp.sql` (teruji jalan di sqlite3, 24 tabel + 1 view + FTS5).

## Kelompok tabel

- **Provenance**: `sources`, `scrape_runs`. Setiap baris hasil scraping menyimpan sumber, waktu ambil, dan hash data mentah, supaya angka bisa diaudit dan perubahan antar-snapshot kelihatan.
- **PTN/prodi**: `universities`, `study_programs`, `program_groups`, `program_offerings` (daya tampung, peminat, diterima per tahun per jalur SNBP/SNBT/mandiri), `accreditations`, `tuition_fees`, `special_requirements`. View `v_competition` menghitung persen diterima dan peminat per kursi.
- **Mapel pendukung**: `subjects`, `supporting_subjects` per kelompok prodi dan kurikulum.
- **Sekolah**: `schools`, `school_quotas` (snapshot pengumuman, sesudah sanggah, final), `school_pdss_status`.
- **Persebaran penerimaan**: `aggregate_stats` (agregat resmi per provinsi asal, jenis sekolah, KIP), `school_acceptance_reports` (per sekolah dari rilis PTN/pengumuman sekolah/laporan pengguna, wajib ada kolom `coverage` dan `confidence` karena datanya parsial), `university_origin_stats` (sebaran asal per PTN).
- **Jadwal/dokumen**: `schedule_events`, `documents`.
- **Pengguna/funnel**: `users`, `simulations`, `simulation_choices`, `outcome_reports`, `leads`. Nilai rapor mentah tidak disimpan di server; hanya pita nilai dan pita peringkat untuk laporan hasil anonim.

## Keputusan penting

1. Identitas prodi dipisah dari penawaran per tahun, karena kode prodi dan daya tampung berubah tiap siklus.
2. Kuota sekolah disimpan per snapshot, karena angka 29 Desember bisa berubah selama masa sanggah.
3. Data penerimaan per sekolah tidak pernah dianggap lengkap: tidak ada daftar nasionalnya, jadi setiap baris menandai cakupan dan tingkat kepercayaannya.
4. Tidak ada tempat untuk data tertutup: nilai PDSS, bobot PTN, indeks sekolah, hasil per peserta.

## Urutan isi data

1. `universities`, `study_programs`, `program_offerings` dari daya tampung SNPMB + riwayat peminat/diterima.
2. `program_groups`, `supporting_subjects` dari Kepmendikdasmen 102/M/2025.
3. `schools`, `school_quotas` mulai 29 Desember 2026, ambil ulang sesudah sanggah.
4. `aggregate_stats` dari paparan hasil SNBP 2026.
5. `tuition_fees`, `accreditations`, `special_requirements` bertahap.
6. `school_acceptance_reports` dan `outcome_reports` sesudah pengumuman 30 Maret 2027.
