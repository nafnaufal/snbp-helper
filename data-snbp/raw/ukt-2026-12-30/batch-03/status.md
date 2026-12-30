# Batch 03 — UKT resmi PTN (diambil 2026-12-30)

Ringkasan: 4 dari 8 PTN berhasil ditranskripsi dari sumber resmi (`ukt.csv` 1.113 baris, `sisa.csv` 79 baris).
4 PTN gagal karena tabel nominal per prodi tidak terpublikasi/terakses di host resmi (alasan persis per PTN di bawah).
Angka agregator tidak dipakai sama sekali; agregator hanya petunjuk nomor SK/judul dokumen.

## 26 — Universitas Haluoleo (UHO): GAGAL

- Status: tidak ada baris.
- Alasan persis: tidak ditemukan tabel tarif UKT per prodi × golongan yang publik di situs resmi uho.ac.id.
  Pengumuman pembayaran UKT SNBP/SNBT/mandiri (2025 dan 2026) di uho.ac.id semuanya menyatakan besaran UKT/IPI
  hanya dapat diakses melalui akun calon mahasiswa di https://maba.uho.ac.id. Pencarian terarah
  (`site:uho.ac.id "tarif UKT"`, SK rektor penetapan besaran UKT UN29, jdih/ppid/admisi) tidak menghasilkan tabel.
  Satu-satunya tabel lengkap yang beredar adalah surat persetujuan tarif Dirjen Dikti 2024 di Scribd
  (bukan host resmi PTN), jadi angkanya tidak diambil.

## 29 — Universitas Jambi (UNJA): GAGAL

- Status: tidak ada baris.
- Alasan persis: tidak ditemukan tabel nominal UKT per prodi × kelompok yang publik di host resmi
  (unja.ac.id, bak.unja.ac.id, ppid.unja.ac.id, pmb.unja.ac.id). Halaman https://bak.unja.ac.id/biaya-pendidikan/
  hanya menjelaskan UKT ditetapkan Rektor dan memuat tabel IPI 2024 per fakultas
  (Keputusan Nomor 912/UN21/TM/2024), bukan UKT per prodi. Pengumuman registrasi SNBP/SNBT/mandiri 2026/2027
  mengarahkan penetapan dan ID tagihan UKT ke login https://regis.unja.ac.id; pengumuman Seleksi Mandiri 2026
  hanya memuat daya tampung dan IPI per prodi, UKT ditetapkan setelah verifikasi.

## 30 — Universitas Jember (UNEJ): BERHASIL

- Sumber: https://unej.ac.id/wp-content/uploads/2026/04/Panduan-Verifikasi-dan-Registrasi-SNBP-UNEJ-2026-1.pdf
  (Pengumuman Nomor 1073/DST/UN25/TU.00.01/2026; tabel UKT sesuai Keputusan Rektor Nomor 1037/UN25/KU/2026
  tentang Biaya Pendidikan Mahasiswa Baru Program Sarjana dan Vokasi jalur SNBP dan SNBT Tahun 2026).
- Tahun: TA 2026/2027 (eksplisit di pengumuman). Jalur: SNBP/SNBT. Kelompok I–VI untuk semua prodi.
- Hasil: 420 baris, 70 prodi terpadan ke DB. Sisa 36 baris / 6 prodi varian kampus cabang
  (Agribisnis, Akuntansi, Ekonomi Syariah, Pendidikan Matematika, PGSD Kampus Bondowoso;
  Ilmu Keperawatan Kampus Lumajang) karena DB hanya memuat satu prodi nama sama tanpa pembeda kampus itu;
  varian kampus utama (Jember) dipadankan. Varian tunggal Bondowoso/Lumajang tanpa pasangan
  (Ilmu Pertanian, Peternakan, Gizi, Keperawatan D3) dipadankan ke prodi DB nama sama.
  Nama sumber "ILMU ADMINISTRASI BISNIS" dipadankan ke DB "Ilmu Administrasi Niaga" (63211);
  "ILMU KESEHATAN MASYARAKAT" ke "Kesehatan Masyarakat"; "PEND. GURU PAUD" ke
  "Pendidikan Guru Pendidikan Anak Usia Dini". Ejaan sumber "KONTRUKSI" dipertahankan apa adanya.
- Tidak dicakup sumber: 6 prodi profesi di DB. IPI tidak dicantumkan di tabel sumber.

## 31 — Universitas Jenderal Soedirman (UNSOED): BERHASIL

- Sumber: https://admisi.unsoed.ac.id/storage/2026/04/SK_UKT_Sarjana_Diploma_2026.pdf
  (Keputusan Rektor Nomor 1897/UN23/TM.01.02/2026, 9 April 2026, perubahan atas SK 1124/UN23/TM.01.02/2024;
  menimbang surat Dirjen Dikti 232/DSTB.B1PR.07.04/2026 tentang Persetujuan Tarif UKT Program Studi Baru
  Tahun Akademik 2026/2027). PDF hasil scan, ditranskripsi visual per halaman.
- Tahun: TA 2026/2027 (eksplisit di konsiderans). Jalur: tabel UKT eksplisit SNBP, SNBT, dan Seleksi Mandiri,
  dicatat `pathway=SNBP/SNBT`, `also_applies_to=Seleksi Mandiri`. UKT 1–8 (S1), UKT 1–7 (D3);
  sel "-" tidak dibuatkan baris.
- IPI: `ipi_min_idr`/`ipi_max_idr` adalah rentang IPI 1–4 dari tabel "Tarif IPI" pada lampiran SK yang sama;
  judul tabel IPI tidak menyebut jalur, jadi rentang itu tidak diklaim khusus SNBP/SNBT
  (`ipi_status=bertingkat_IPI1_sampai_IPI4`, dijelaskan di `note` tiap baris).
- Hasil: 385 baris, 56 prodi terpadan (46 S1 + 10 D3). Sisa 7 baris / 1 prodi: Arsitektur S1 ada di tabel UKT
  tetapi tidak ada di daftar prodi DB dan tidak tercantum di tabel IPI. Nama sumber "Statistik" dipadankan ke
  DB "Statistika" S1; "Kedokteran" (tabel UKT) berpadanan dengan "Pendidikan Dokter" (tabel IPI).
- Tidak dicakup sumber: 6 prodi profesi di DB.

## 32 — Universitas Khairun (UNKHAIR): GAGAL

- Status: tidak ada baris.
- Alasan persis: tautan resmi tabel rincian UKT lulusan SNBP 2024
  (https://unkhair.ac.id/wp-content/uploads/2024/06/RINCIAN-BIAYA-UKT-UNKHAIR.pdf, dari berita resmi
  https://unkhair.ac.id/berita/unkhair-resmi-umumkan-ukt-lulusan-snbp-2024) mengembalikan 404 saat diakses
  2026-12-30, dan gambar tabel UKT/IPI 2022 di halaman resmi
  https://unkhair.ac.id/berita/uang-kuliah-tunggal-ukt-dan-iuran-pengembangan-institusi-ipi juga 404
  (berkas unggahan lama hilang dari server). Pengumuman SNBP/SNBT/mandiri 2025–2026 semuanya mengarahkan
  penetapan UKT ke akun masing-masing di ukt.unkhair.ac.id. Salinan cache mesin pencari atas PDF 2024
  terpotong/teracak sehingga pemetaan prodi × kelompok tidak dapat dipastikan; tidak ditranskripsi agar
  tidak mengarang. Pernyataan resmi 2024: kategori non-kedokteran sampai kategori 5, tidak ada kenaikan UKT,
  SNBP/SNBT tanpa IPI — tetapi tanpa tabel nominal yang terakses.

## 33 — Universitas Lambung Mangkurat (ULM): BERHASIL (mandiri, angkatan 2025)

- Sumber: https://pmb.ulm.ac.id/wp-content/uploads/2025/05/SK-Rektor-2459-Penetapan-Pilihan-Kelompok-UKT-Mahasiswa-Baru-Jalur-Mandiri-Tahun-2025.pdf
  (Keputusan Rektor Nomor 2459/UN8/KU.01.00/2025, 19 Mei 2025, Penetapan Pilihan Kelompok/Tarif UKT
  Mahasiswa Baru Jalur Mandiri Tahun Angkatan 2025).
- Tahun: sumber hanya menyebut "Tahun Angkatan 2025" tanpa TA eksplisit, jadi `academic_year` kosong dan
  `year_basis=tahun_seleksi_tanpa_TA_eksplisit`. Jalur: MANDIRI. Tabel SNBP/SNBT per prodi tidak ditemukan
  publik (pengumuman daftar ulang SNBT 2026 mengarahkan nominal ke login ukt.ulm.ac.id/sirema.ulm.ac.id).
  SK mandiri 2026 (disebut "SK Rektor 448" di portal PMB) tautan PDF-nya tidak tertera/terindeks;
  unduhan langsung ke pmb.ulm.ac.id terkena tantangan Cloudflare dan tidak di-bypass, jadi dipakai SK 2025
  yang terbaca penuh lewat teks resmi portal PMB.
- Bentuk tabel: lampiran berk kolom Kelompok 3–8 dan hanya memuat kelompok yang ditawarkan sebagai pilihan
  mandiri per prodi (mis. FISIP 3–8, Kehutanan 4–8, Kedokteran/FMIPA/Perikanan/Pertanian 7–8,
  FKIP/FEB/Hukum/Kedokteran Gigi/Teknik hanya Kelompok 8). Sel kosong tidak dibuatkan baris.
  Caveat: penetapan nomor kelompok mengikuti posisi kolom lampiran sebagaimana terbaca dari teks PDF resmi;
  unduhan PDF untuk verifikasi visual terhalang tantangan Cloudflare di host tersebut.
- IPI: diktum KEEMPAT SK menyatakan diploma dan sarjana jalur mandiri angkatan 2025 tidak dipungut IPI
  (`ipi_status=tidak_dipungut`).
- Hasil: 137 baris, 70 prodi terpadan, sisa 0. Nama sumber "Kedokteran Gigi" dipadankan ke DB
  "Pendidikan Dokter Gigi". Tidak dicakup sumber: 3 prodi Kampus Kabupaten Kotabaru dan 6 prodi profesi di DB.

## 34 — Universitas Lampung (UNILA): GAGAL

- Status: tidak ada baris.
- Alasan persis: SK tarif yang diketahui (Keputusan Rektor No. 2661/UN26/KU/2025 tentang Tarif UKT mulai
  TA 2025/2026 dan No. 2662/UN26/KU/2025 tentang IPI) hanya teridentifikasi lewat petunjuk agregator;
  tautan resminya ("Biaya UKT"/"Cek UKT" di simanila.unila.ac.id dan menu "Informasi UKT dan IPI" di
  admisi.unila.ac.id) tidak dapat diekstrak — curl ke simanila.unila.ac.id/keuangan.unila.ac.id selalu
  berakhir "empty reply from server" dan teks halaman hasil fetch tidak memuat href tautan tersebut.
  Pengumuman SNBP/SNBT 2025–2026 mengarahkan nominal UKT ke akun masing-masing di sidakma.unila.ac.id.
  Angka agregator tidak diambil.

## 35 — Universitas Malikussaleh (UNIMAL): BERHASIL (mandiri cadangan, TA 2026/2027)

- Sumber: https://pmb.unimal.ac.id/berita/pengumuman-penerimaan-mahasiswa-baru-jalur-seleksi-mandiri-cadangan-smc-universitas-malikussaleh-tahun-akademik-2026-2027
  (Pengumuman Nomor 1124/DST/UN45/KS..01.01/2026, Penerimaan Mahasiswa Baru Jalur Seleksi Mandiri Cadangan
  (SMC) Tahun Akademik 2026/2027, bagian D. Biaya Pendidikan (UKT & IPI)).
- Tahun: TA 2026/2027 eksplisit. Jalur: MANDIRI (Seleksi Mandiri Cadangan). Tabel SNBP/SNBT per prodi tidak
  ditemukan publik di pmb.unimal.ac.id (pengisian/penetapan UKT SNBP 2026 lewat ukt.unimal.ac.id per akun),
  jadi dipakai tabel SMC 2026/2027 yang lengkap. UKT 1–7, sel "-" tidak dibuatkan baris;
  IPI tunggal per prodi (`ipi_min_idr=ipi_max_idr`, dibayar sekali di awal).
- Hasil: 171 baris, 33 prodi terpadan (32 S1 + Keperawatan D3). Sisa 36 baris / 6 prodi yang dibuka di SMC
  tetapi tidak ada di daftar prodi DB: Pendidikan IPA, Pend. Vokasional Rekayasa Elektro, Bioteknologi,
  Perencanaan Wilayah dan Kota, Teknik Lingkungan, Pendidikan Biologi.
- Tidak dicakup sumber: Kedokteran S1 dan 3 prodi profesi di DB (tidak dibuka di SMC).

## Verifikasi

- Duplikat kunci (university_id, study_program_id, pathway, group_no) di `ukt.csv`: 0.
- Monoton naik per prodi × jalur (amount terhadap group_no): lolos untuk semua prodi di `ukt.csv`.
- Semua `study_program_id` terpadan ada di berkas prodi DB dan jenjangnya cocok dengan `degree_raw`.
- Sampel 3 angka per PTN berhasil, dicek ulang ke sumber:
  - UNEJ: Ilmu Hukum Kelompok III Rp3.000.000; Pendidikan Dokter Kelompok VI Rp20.000.000;
    Akuntansi D3 Kelompok V Rp3.250.000.
  - UNSOED: Agribisnis S1 UKT 8 Rp5.600.000; Kedokteran S1 UKT 3 Rp7.100.000;
    Agribisnis D3 UKT 6 Rp4.900.000.
  - ULM: Administrasi Bisnis Kelompok 3 Rp2.377.000; Kedokteran Kelompok 8 Rp17.757.000;
    Teknologi Informasi Kelompok 8 Rp8.000.000.
  - UNIMAL: Agribisnis UKT 7 Rp10.000.000 (IPI Rp2.600.000); Arsitektur UKT 3 Rp2.200.000;
    Teknik Sipil UKT 7 Rp10.500.000.
