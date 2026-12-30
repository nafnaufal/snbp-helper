# Status Batch 07 — UKT Resmi PTN (fetched_at 2026-12-30)

PTN: UNSAM (59), USN Kolaka (61), UNSIL (62), UNSIKA (63), UNSRI (64), UNSULBAR (65), UNTIRTA (66), USK (68).
Hasil: `ukt.csv` 1.789 baris, `sisa.csv` 65 baris. Gagal tanpa baris: UNSIL (62), UNSRI (64).

## Konvensi kolom

- `academic_year` hanya diisi bila sumber menyebut tahun akademik eksplisit; sumber berlabel tahun seleksi/angkatan dikosongkan dengan `year_basis=tahun_seleksi_tanpa_TA_eksplisit`. TA eksplisit memakai `year_basis=tahun_akademik_eksplisit`.
- `group_kind=kelompok_ukt` (istilah sumber "Kelompok/UKT 1–8"), kecuali UNTIRTA `kategori_ukt` (istilah sumber "Kategori III–VIII", `group_no` 3–8).
- `ipi_status`: `tidak_disebut_di_sumber`, `tidak_tercantum_di_lampiran_ipi`, `ada_khusus_jalur_mandiri` (satu nominal), `ada_satu_nominal`, `ada_jalur_mandiri_kelas_internasional_kerja_sama_rpl_wna` (rentang IPI 1–4), `nol_di_sumber_jalur_mandiri_kelas_internasional_kerja_sama_rpl_wna` (IPI tertulis 0 di sumber).
- Tarif yang berlaku sama untuk SNBP/SNBT dan mandiri ditulis `pathway=SNBP/SNBT`, `also_applies_to=MANDIRI`; IPI khusus mandiri ditandai di `ipi_status`/`note`, bukan disamarkan sebagai IPI SNBP/SNBT.
- Tanda `-` di sumber tidak dibuat baris nominal.
- Baris sumber yang prodinya tidak ada di daftar target masuk `sisa.csv` dengan `alasan_sisa`; prodi target tanpa data dicatat per PTN di bawah.

## Verifikasi global

- Duplikat kunci logis (PTN + prodi raw + jenjang + label tahun + jalur + kelompok) di `ukt.csv`+`sisa.csv`: **0**.
- Monotonisitas nominal per prodi-jalur (tidak turun antar kelompok): **semua lolos**, 0 pelanggaran.
- Semua `study_program_id` ada di file prodi PTN yang benar; semua baris `fetched_at=2026-12-30`; semua baris sisa punya `alasan_sisa`.
- Sampel 3 baris per PTN berhasil dicocokkan ulang ke sumber (rincian per PTN); UNSIL/UNSRI tidak ada sampel karena gagal.

---

## 59 — UNSAM (Universitas Samudra) — BERHASIL

- Sumber resmi: SK Rektor 198/UN54/M/2026 (16 Mar 2026), PDF pindai dibaca visual.
  https://penerimaan.unsam.ac.id/wp-content/uploads/2026/06/SK_198_PENETAPAN-BESARAN-BIAYA-KULIAH-TUNGGAL-DAN-UANG-KULIAH-TUNGGAL-MAHASISWA-PROGRAM-SARJANA-UNIVERSITAS-SAMUDRA-TAHUN-ANGKATAN-2026.pdf
- Tahun: label "Tahun Angkatan 2026" (bukan TA eksplisit) → `academic_year` kosong.
- Jalur: Kelompok I–VII `SNBP/SNBT`, Kelompok VIII `MANDIRI` (detail SMMPTN). IPI tidak disebut di SK.
- Prodi sumber 34 S1; terpadan 31; sisa 3 prodi (24 baris): Hukum Bisnis, Teknologi Pangan dan Hasil Pertanian, Bisnis Digital.
- Baris: `ukt.csv` 248 (SNBP/SNBT 217, MANDIRI 31), `sisa.csv` 24.
- Target tanpa data: Pendidikan Profesi Guru (3488, profesi) — SK hanya program sarjana.
- Sampel cocok: Geofisika kel. 4 = 1.800.000; Hukum mandiri kel. 8 = 2.300.000; Informatika kel. 3 = 1.400.000.

## 61 — USN Kolaka (Universitas Sembilan Belas November Kolaka) — BERHASIL DENGAN CATATAN TAHUN

- Sumber resmi: https://usn.ac.id/usn-kolaka.php?view=pendbiaya — persetujuan Ditjen Diktiristek 0650/E/PR.07.04/2024 (14 Jun 2024).
- **Peringatan: ini tabel TA 2024/2025** (`academic_year=2024/2025`), berlaku SNBP, SNBT, dan seleksi mandiri 2024. Tabel resmi 2026/2027 maupun 2025/2026 tidak ditemukan; halaman resmi masih menampilkan persetujuan 2024/2025. Ditranskripsikan apa adanya agar parent bisa memfilter per tahun.
- Jalur: `SNBP/SNBT`, `also_applies_to=MANDIRI`. Kelompok 1–8. IPI tidak disebut.
- Prodi sumber 30 (29 S1 + D3 Keperawatan); terpadan 30; sisa 0. Target tanpa data: tidak ada.
- Baris: `ukt.csv` 240, `sisa.csv` 0.
- Sampel cocok: Farmasi kel. 3 = 2.000.000; D3 Keperawatan kel. 8 = 4.000.000; Pendidikan Biologi kel. 2 = 1.000.000.

## 62 — UNSIL (Universitas Siliwangi) — GAGAL, 0 baris

- Petunjuk agregator (tidak dipakai sebagai data): SK Rektor 1543/UN58/M/2026 (23 Jun 2026) tentang UKT mahasiswa baru 2026/2027 dan 1542/UN58/M/2026 tentang IPI.
- Alasan persis: portal resmi `admisi.unsil.ac.id` mengembalikan HTTP 403 "Verifikasi Keamanan", `pmb.unsil.ac.id` HTTP 403 "Akses Terbatas - UNSIL", dan `unsil.ac.id/wp-json` HTTP 403; sesuai aturan akses host 403 dihentikan tanpa bypass. Pencarian PPID/JDIH (`jdih.unsil.ac.id` bisa dibuka) dan web resmi tidak menemukan lampiran tarif SK 1543/UN58/M/2026 atau 1542/UN58/M/2026.
- Tidak ada baris UKT dari sumber resmi yang dapat ditranskripsikan; angka agregator tidak digunakan.

## 63 — UNSIKA (Universitas Singaperbangsa Karawang) — BERHASIL

- Sumber resmi UKT: https://pmb.unsika.ac.id/2026/03/besaran-uang-kuliah-tunggal-ukt-2026-sarjana-diploma.html — SK Rektor 242/UN64/KPT/2026 (1 Apr 2026), angkatan 2026.
- Sumber resmi IPI: halaman IPI PMB UNSIKA, SK Rektor 241/UN64/KPT/2026 (1 Apr 2026), IPI khusus jalur mandiri, satu nominal per prodi (lampiran PDF pindai dibaca visual).
- Tahun: label "Angkatan Tahun 2026" → `academic_year` kosong.
- Jalur: halaman tabel UKT tidak membedakan jalur → `pathway=TIDAK_DIBEDAKAN_SUMBER` (tidak diklaim hanya SNBP/SNBT). Kelompok 1–8.
- Prodi sumber 38; terpadan 34; sisa 4 prodi (32 baris): S1 Teknologi Industri Pertanian, S1 Pendidikan Pancasila & Kewarganegaraan, S1 Kimia, S1 Statistika.
- Baris: `ukt.csv` 272, `sisa.csv` 32.
- Target tanpa data: Pendidikan Profesi Bidan (3706), Pendidikan Profesi Guru (3707).
- Sampel cocok: Farmasi kel. 3 = 8.500.000, IPI mandiri 23.000.000; S1 Akuntansi kel. 8 = 6.200.000, IPI 13.000.000; Teknik Lingkungan kel. 6 = 5.550.000, IPI 14.000.000.

## 64 — UNSRI (Universitas Sriwijaya) — GAGAL, 0 baris

- Alasan persis: tabel resmi jalur mandiri `https://sm.unsri.ac.id/main/ukt_prodi` mengembalikan HTTP 468 (akses langsung dan fetch teks sama-sama gagal; tidak diulangi/dibypass). Portal registrasi resmi `reg.unsri.ac.id` dan PDF pengumuman registrasi SM UNSRI hanya memuat tata cara pembayaran/tagihan, tanpa nominal UKT per prodi/kelompok. Sumber resmi lain yang ditemukan (artikel `lppm.unsri.ac.id`) hanya narasi nominal per fakultas/prodi jalur mandiri yang tidak lengkap, bukan tabel tarif resmi lengkap. Tabel SNBP/SNBT per kelompok juga tidak ditemukan di sumber resmi yang dapat diakses.
- Angka agregator (UKT mandiri flat per prodi) tidak digunakan.

## 65 — UNSULBAR (Universitas Sulawesi Barat) — BERHASIL

- Sumber resmi: SK Rektor 0723/UN55/HK.03/2026 (26 Mei 2026), PDF pindai dibaca visual, tertaut dari halaman pengumuman resmi.
  https://unsulbar.ac.id/uploads/posts/2026/05/pdf-sk-penetapan-tarif-ukt-2026-1779805296-6a15ac7099c50.pdf
- Tahun: TA 2026/2027 eksplisit → `academic_year=2026/2027`.
- Jalur: UKT 1–6 untuk SNBP, SNBT, seleksi mandiri → `SNBP/SNBT`, `also_applies_to=MANDIRI`. Lampiran IPI hanya memuat S1 Kedokteran IPI 1 = 250.000.000 khusus mandiri; prodi lain `ipi_status=tidak_tercantum_di_lampiran_ipi` (tidak dikarang).
- Padanan nama: sumber "Aktuaria" → target Ilmu Aktuaria (3793); "Hukum" → Hukum (3792), bukan Ilmu Hukum; "Hubungan Internasional" → Hubungan Internasional (3791), bukan Ilmu Hubungan Internasional; "Informatika" → Informatika (3797), bukan Teknik Informatika.
- Prodi sumber 38; terpadan 38; sisa 0.
- Baris: `ukt.csv` 228, `sisa.csv` 0.
- Target tanpa data: D3 Keperawatan (3778), Budidaya Perairan (3789), Ilmu Hubungan Internasional (3794), Ilmu Hukum (3795), Teknik Informatika (3817), Pendidikan Profesi Dokter (3820), Pendidikan Profesi Ners (3821).
- Sampel cocok: Kedokteran kel. 3 = 8.500.000, IPI mandiri 250.000.000; Aktuaria kel. 6 = 2.000.000; Hukum kel. 4 = 1.750.000.

## 66 — UNTIRTA (Universitas Sultan Ageng Tirtayasa) — BERHASIL SEBAGIAN (HANYA MANDIRI)

- Sumber resmi: https://pmb.untirta.ac.id/biaya-pendidikan-mandiri-2026/ — "Biaya Pendidikan Mandiri 2026".
- **Peringatan: hanya jalur mandiri**, Kategori III–VIII (`group_no` 3–8, `group_kind=kategori_ukt`); kategori I–II dan tarif SNBP/SNBT per prodi/kelompok tidak ditemukan dan tidak dikarang. Tanda `-` di sumber tidak dibuat baris.
- Tahun: label "2026" → `academic_year` kosong. IPI satu nominal per prodi (`ipi_min=ipi_max`); IPI Kedokteran di tabel 200.000.000 (pedoman lain menyebut rentang 125–200 juta; yang dipakai tabel ini).
- Padanan nama: sumber terpotong "Pendidikan Guru Pendidikan Anak" → Pendidikan Guru Pendidikan Anak Usia Dini (3849); "Perikanan" → Ilmu Perikanan (3840).
- Prodi sumber 48; terpadan 48; sisa 0.
- Baris: `ukt.csv` 213 (semua MANDIRI), `sisa.csv` 0.
- Target tanpa data: D3 Keperawatan (3824), Pendidikan Profesi Dokter (3871), Pendidikan Profesi Guru (3872), Pendidikan Profesi Ners (3873), Program Profesi Insinyur (3874).
- Sampel cocok: Kedokteran kategori VIII = 22.000.000, IPI 200.000.000; Keperawatan kategori V = 7.075.000, IPI 20.000.000; Hukum kategori III = 3.500.000, IPI 10.000.000.

## 68 — USK (Universitas Syiah Kuala) — BERHASIL

- Sumber resmi: SK Rektor 433/UN11/KPT/2026 (13 Feb 2026), PDF teks diparse lengkap Lampiran I–IV.
  https://ppid.usk.ac.id/wp-content/uploads/2026/10/433_PENETAPAN-BESARAN-UANG-KULIAH-TUNGGAL-UKT-UNTUK-MAHASISWA-BARU-JENJANG-DIPLOMA-S1-JALUR-KHUSUS-DAN-IPI-2026-USK.pdf
- Tahun: label angkatan 2026 → `academic_year` kosong. **Lampiran III (kelas internasional) diktumnya menyebut angkatan 2025** walau SK 2026; dicatat apa adanya di `year_label_raw`.
- Jalur: Lampiran I (S1, 68 prodi) + II (diploma, 12 prodi) UKT 1–8 untuk SNBP, SNBT, seleksi mandiri → `SNBP/SNBT`, `also_applies_to=MANDIRI`. Lampiran III satu tarif per semester `KELAS_INTERNASIONAL` (detail: Kelas Internasional, Kerja Sama, RPL, WNA), 20 prodi. Lampiran IV IPI 1–4 untuk mandiri/kelas internasional/kerja sama/RPL/WNA diringkas ke `ipi_min_idr`/`ipi_max_idr`; IPI tertulis 0 dipertahankan sebagai 0 dengan status khusus.
- Anomali sumber ditranskripsikan apa adanya: Bisnis Digital UKT 5 = 3.989.400 dan UKT 7 = 5.544.000; Teknik Sumber Daya Air UKT 5 = 7.125.000.
- Padanan nama: prodi Kab. Gayo Lues dipadankan ke target "K. Kab. Gayo Lues" (bukan prodi reguler); "Pendidikan Kewarganegaraan" → Pendidikan Pancasila Dan Kewarganegaraan (4014); ejaan sumber "Tehnologi Hasil Pertanian" di Lampiran IV dipadankan ke Teknologi Hasil Pertanian.
- Prodi sumber Lampiran I/II 80; terpadan 79 prodi target (termasuk kelas internasional); sisa 1 prodi: Bisnis Digital (9 baris: 8 UKT reguler + 1 kelas internasional).
- Baris: `ukt.csv` 588 (SNBP/SNBT 569, KELAS_INTERNASIONAL 19), `sisa.csv` 9.
- Target tanpa data: D3 Teknik Elektronika (3966) dan 8 prodi profesi (4038–4045) — SK hanya diploma/S1.
- Sampel cocok: Pendidikan Dokter kel. 8 = 21.000.000, IPI 76.617.000–250.000.000; D3 Manajemen Perusahaan kel. 3 = 2.500.000, IPI 0; S1 Akuntansi kelas internasional = 12.000.000, IPI 12.000.000–15.000.000.
