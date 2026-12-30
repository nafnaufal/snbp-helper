# Batch 05 — UKT resmi PTN (diambil 2026-12-30)

Sumber resmi PTN saja; agregator hanya petunjuk lokasi dokumen, angkanya tidak dipakai.

| id | PTN | status | baris ukt.csv | prodi terpadan | baris sisa.csv |
|---|---|---|---|---|---|
| 44 | UNIMA | berhasil, tahun tidak terbukti | 336 | 48 | 12 |
| 45 | UNIMED | berhasil TA 2025/2026 | 448 | 56 | 0 |
| 46 | UNP | berhasil, tahun masuk 2026 | 800 | 100 | 16 |
| 47 | UNNES | berhasil, seleksi 2026 | 532 | 76 | 0 |
| 48 | UNESA | berhasil, tahun tidak terbukti | 936 | 117 | 16 |
| 50 | UNDANA | berhasil, tahun 2024 | 490 | 49 | 0 |
| 52 | UPR | gagal | 0 | 0 | 0 |
| 53 | UNIPA | gagal | 0 | 0 | 0 |

## 44 UNIMA — Universitas Negeri Manado
- Sumber: https://unima.ac.id/admisi/biaya-pendidikan (bagian "Kategori UKT per Prodi", Kelompok 1–7 per prodi).
- Tahun/jalur: laman tidak mencantumkan tahun akademik, tahun seleksi, jenjang, maupun jalur → `academic_year` kosong, `year_basis=tidak_terbukti`, `pathway=TIDAK_DIBEDAKAN_SUMBER`, `degree_raw` kosong. IPI tidak disebut.
- Hasil: 48 prodi × 7 kelompok = 336 baris. Padanan nama persis ke DB (termasuk Manajemen Pemasaran yang di DB satu-satunya D3).
- Sisa 12 baris: blok "Tanpa Nama Prodi" (9 baris, semua berlabel Kelompok 1 dengan nominal berbeda — data sumber rusak, tidak dipadankan) dan 3 prodi S2 (Pendidikan Guru SD, Pendidikan IPA, Pendidikan IPS) di luar DB.
- Belum tercakup dari DB: Geofisika, Ilmu Lingkungan, Pendidikan Profesi Guru (tidak ada di laman).

## 45 UNIMED — Universitas Negeri Medan
- Sumber: https://ppid.unimed.ac.id/wp-content/uploads/2026/08/0281.-Penetapan-UKT-dan-IPI-Tahun-2025-1.pdf — Keputusan Rektor Nomor 0281/UN33/KPT/2025 tanggal 21 Maret 2025 (PDF scan, dibaca visual per halaman).
- Tahun/jalur: TA 2025/2026 eksplisit (Menimbang b; Tahun Angkatan 2025). Diktum KETIGA: UKT jalur SNBP/SNBT/Mandiri Lampiran I → `pathway=SNBP/SNBT`, `also_applies_to=Seleksi Mandiri`. IPI Lampiran II khusus Mandiri kategori 1–5 Rp10–50 jt semua prodi → `ipi_min/max` terisi, status `khusus_mandiri_kategori_1_sampai_5`. Kolom Mahasiswa Asing/Kelas Internasional/Jalur Kerjasama tidak ditranskripsi.
- Hasil: 56 prodi × 8 kelompok = 448 baris, sisa 0. Padanan nama: Bimbingan dan Konseling→Bimbingan Konseling, Ilmu Gizi→Gizi, Pendidikan Teknik Informatika Komputer→Pendidikan Teknologi Informatika dan Komputer, Pendidikan Seni Musik→Pendidikan Musik, Pendidikan Seni Tari→Pendidikan Tari.
- Belum tercakup dari DB: Teknik Sipil D3, Hukum Bisnis, Kedokteran, Pendidikan Kesejahteraan Keluarga, Pendidikan Seni Drama Tari dan Musik, dan 3 profesi (Dokter/Guru/Insinyur) — tidak ada di SK 2025 ini. SK angkatan 2026 tidak ditemukan di laman resmi.

## 46 UNP — Universitas Negeri Padang
- Sumber: https://dituka.unp.ac.id/storage/downloads/sLOSyWkAmo6nESgONm1gvccOceRzrkAxYJZ534OL.pdf — Keputusan Rektor Nomor 115/UN35/KU/2026 tanggal 30 Maret 2026 (PDF scan, dibaca visual). Tautan ditemukan lewat petunjuk agregator; dokumennya resmi di domain unp.ac.id. PPID UNP menampilkan bot-check ("One moment, please...") dan feb.unp.ac.id tidak terhubung langsung, keduanya tidak dibypass.
- Tahun/jalur: berlaku untuk mahasiswa tahun masuk 2026, TA tidak dinyatakan → `academic_year` kosong, `year_basis=tahun_seleksi_tanpa_TA_eksplisit`. Lampiran I (78 S1) dan II (24 Diploma) jalur SNBP, SNBT dan Seleksi Mandiri → `pathway=SNBP/SNBT`, `also_applies_to=Seleksi Mandiri`. IPI Lampiran III satu nominal per prodi (umumnya Rp10 jt; Kedokteran/Kedokteran Gigi Rp100 jt, Kedokteran Hewan Rp75 jt, Kebidanan Rp12,5 jt) → `ipi_min=ipi_max`.
- Hasil: 100 prodi × 8 kelompok = 800 baris. Sisa 16 baris: Kebidanan S1 dan Kedokteran Gigi S1 tidak ada di prodi DB.
- Padanan nama: Agroteknologi/Agrobisnis/Peternakan→varian Kampus Kabupaten Sijunjung di DB (satu-satunya entri), Bahasa dan Sastra Inggris→Sastra Inggris, "Pendididkan Ilmu Pengetahuan Alam" (typo sumber)→Pendidikan Ilmu Pengetahuan Alam, Pendidikan Teknik Otomotif→"Pendidkan Teknik Otomotif" (typo DB), Keperawatan D3→Keperawatan PSDKU Pariaman, varian PSDKU Sawahlunto/Payakumbuh→varian Kampus di DB, Teknik Sipil dan Bangunan Gedung→Teknik Sipil Bangunan Gedung, Informasi Perpustakaan dan Kearsipan→Informasi, Perpustakaan & Kearsipan.
- Catatan: Keperawatan S1 dan D3 kelompok 3–8 sama Rp4.750.000 sesuai sumber (monoton tidak turun).

## 47 UNNES — Universitas Negeri Semarang
- Sumber: https://unnes.ac.id/admission/ukt-jalur-umum/ — "UKT untuk D3/S1 Jalur Umum (SNBP, SNBT & Seleksi Mandiri) 2026".
- Tahun/jalur: hanya tahun seleksi 2026, TA tidak dinyatakan → `academic_year` kosong, `year_basis=tahun_seleksi_tanpa_TA_eksplisit`. Tabel SNBP, SNBT, dan SM per fakultas identik nominal (dicek programatik) → satu transkripsi `pathway=SNBP/SNBT`, `also_applies_to=Seleksi Mandiri`. IPI tidak disebut di laman ini.
- Hasil: 76 prodi × 7 kelompok = 532 baris, sisa 0.
- Padanan nama: PG-PAUD/PGSD tanpa singkatan, Pendidikan Luar Sekolah→Pendidikan Non Formal, Pendidikan Bahasa Prancis→Perancis, Pendidikan Bahasa, Sastra Indonesia, dan Bahasa Daerah→Pendidikan Bahasa dan Sastra Indonesia, Pendidikan Sendratasik→Pendidikan Seni Drama, Tari Dan Musik, Sastra Prancis→Perancis, Seni Rupa Murni→Seni Rupa, Pendidikan Pancasila Kewarganegaraan→…Dan…, Statistika (Staterkom) D3→Statistika Terapan dan Komputasi, Pendidikan Ilmu Pengetahuan Alam→Pendidikan Ipa, Statistik dan Sains Data→Statistika dan Sains Data, Arsitektur→Teknik Arsitektur.

## 48 UNESA — Universitas Negeri Surabaya
- Sumber: https://admisi.unesa.ac.id/page/ukt-kelas-reguler — UKT Kelas Reguler S1 & D4, Kelompok 1–8 per prodi.
- Tahun/jalur: tahun akademik tidak dinyatakan di laman → `academic_year` kosong, `year_basis=tidak_terbukti`. Jalur Nasional (SNBP dan SNBT) K0–K8 (K0 khusus KIP Kuliah, tanpa nominal, tidak ditranskripsi); Mandiri Reguler K5–K8 dan Kerjasama K7–K8 tarif sama → `pathway=SNBP/SNBT` + `also_applies_to`. IPI tidak disebut di laman reguler (laman IUP terpisah tidak diambil, bukan prioritas).
- Hasil: 117 prodi × 8 kelompok = 936 baris. Sisa 16 baris: Geofisika S1 dan Sains Informasi Geografi S1 tidak ada di prodi DB.
- Padanan nama: typo sumber diperbaiki (Sastra lnggris, llmu…, lnformasi, Seni Rupa Mumi), Pembangunan Wilayah dan Kota→Perencanaan Wilayah dan Kota, Pangan dan Hasil Pertanian→Teknologi Pangan dan Hasil Pertanian, Pendidikan llmu Pengetahuan Sosial→Pendidikan IPS, varian "(Kampus Magetan)"/"(Unesa Kampus Magetan)"→varian "(Kampus Kabupaten Magetan)" di DB (Ilmu Administrasi Negara→(PSDKU Magetan), PGPAUD→Pendidikan Guru Pendidikan Anak Usia Dini, Bimbingan Konseling→Bimbingan dan Konseling).

## 50 UNDANA — Universitas Nusa Cendana
- Sumber: https://undana.ac.id/wp-content/uploads/2026/07/SK-REKTOR-IP-DAN-UKT-2024.pdf — Keputusan Rektor Nomor 1000/KU/2024 tanggal 16 Juli 2024, perubahan atas 499/KU/2024 (PDF scan, dibaca visual). Ini dokumen resmi terbaru yang ditayangkan laman Biaya Studi UNDANA; penetapan UKT SNBT 2026 hanya per peserta lewat login ukt.undana.ac.id, tidak dibypass.
- Tahun/jalur: "Tahun 2024" untuk mahasiswa baru, TA tidak dinyatakan eksplisit → `academic_year` kosong, `year_basis=tahun_seleksi_tanpa_TA_eksplisit`. Lampiran 1 (48 S1) dan 2 (1 D3) jalur SNBP, SNBT dan Seleksi Mandiri, UKT 1–10 → `pathway=SNBP/SNBT`, `also_applies_to=Seleksi Mandiri`. IPI jalur Mandiri Kelompok I–II per prodi terisi di `ipi_min/max` (D3 Tenun Ikat tidak tercantum di tabel IPI). Tabel tarif WNA tidak ditranskripsi.
- Hasil: 49 prodi × 10 kelompok = 490 baris, sisa 0.
- Padanan nama: Pend. Bimbingan Konseling→Bimbingan Konseling, Ilmu Kesehatan Masyarakat→Kesehatan Masyarakat, singkatan Pend./Kes. diperluas, Manajemen Sumber Daya Perairan→Manajemen Sumberdaya Perairan, Tenun Ikat D3→Teknik Pembuatan Tenun Ikat.

## 52 UPR — Universitas Palangka Raya — GAGAL
- Alasan persis: laman resmi yang memuat tabel, https://pmb.upr.ac.id/berita/uang-kuliah-tunggal-ukt-iuran-pengembangan-institusi-ipi-upr (persetujuan tarif Dirjen Diktiristek 0676/E/PR.07.04/2024, TA 2024/2025 menurut petunjuk agregator), tidak bisa diambil: koneksi langsung ke pmb.upr.ac.id gagal berulang (empty reply dari server, HTTP 000, http maupun https), dan fetch teks laman hanya mengembalikan menu navigasi tanpa isi tabel. Pengumuman PMB resmi lain hanya mengarahkan borang/penetapan UKT ke ukt.upr.ac.id dengan akun masing-masing (login, tidak dibypass). Angka agregator tidak dipakai.
- Tindak lanjut: ambil ulang laman PMB itu saat host pulih, atau dokumen persetujuan tarif 2024 dari PPID UPR.

## 53 UNIPA — Universitas Papua — GAGAL
- Alasan persis: https://unipa.ac.id/akademik/admisi membalas HTTP 403; sesuai aturan host yang memblokir dihentikan, tidak dibypass. Pencarian lain hanya menemukan pengumuman registrasi per jalur (mis. Mandiri Pendidikan Dokter TA 2026/2027 tarif tunggal) dan petunjuk agregator soal SK Rektor SP-380/UN42/KP/2024, tanpa tabel per prodi resmi yang bisa dibuka. Angka agregator tidak dipakai.
- Tindak lanjut: coba lagi dari jaringan lain / minta dokumen SK UKT 2024 ke PPID UNIPA.

## Verifikasi
- Duplikat kunci `(study_program_id, academic_year, pathway, group_no)` di ukt.csv: 0 dari 3.542 baris.
- Monoton: nominal tidak turun antar kelompok untuk semua 386 prodi terpadan (termasuk Keperawatan UNP yang datar di kelompok 3–8 sesuai sumber).
- Sampel 3 angka per PTN berhasil dicek ulang ke sumber: UNIMA Akuntansi VII Rp6.000.000, Arsitektur VII Rp6.000.000, Bahasa dan Sastra Inggris VII Rp6.000.000; UNIMED Teknik Mesin D3 VIII Rp7.500.000, Manajemen Konstruksi D4 VIII Rp7.500.000, Akuntansi VIII Rp6.500.000; UNP Pendidikan Teknik Bangunan VIII Rp5.000.000, Teknik Sipil VIII Rp5.000.000, Pendidikan Teknik Elektro VIII Rp5.000.000; UNNES Bimbingan dan Konseling VII Rp6.500.000, PG-PAUD VII Rp5.700.000, PGSD VII Rp6.400.000; UNESA Bimbingan dan Konseling K8 Rp6.700.000, Teknologi Pendidikan K8 Rp6.200.000, Pendidikan Luar Sekolah K8 Rp6.200.000; UNDANA Agroteknologi UKT10 Rp4.500.000, Akuntansi UKT10 Rp6.000.000, Arsitektur UKT10 Rp6.000.000.
- Batas verifikasi: UNIMED/UNP/UNDANA dari PDF scan dibaca visual halaman per halaman (pola tarif per kelompok dipakai untuk transkripsi, bukan OCR); UNIMA/UNNES/UNESA di-parse programatik dari HTML resmi. Tahun UNIMA dan UNESA tidak terbukti dari sumbernya.
