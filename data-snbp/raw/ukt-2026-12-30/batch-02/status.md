# Batch 02 — UKT resmi PTN (diambil 2026-12-30)

Total: `ukt.csv` 2.146 baris; `sisa.csv` 85 baris. Duplikat kunci (university_id, study_program_id, pathway, group_no, year_label_raw): 0. Nominal monoton tidak menurun per seri; tidak ada seri menurun. Anomali tercatat: UNIB D3 Farmasi, D3 Kebidanan, D3 Keperawatan punya pasangan golongan berurutan bernominal sama (mis. UKT4=UKT5) sesuai Lampiran I sumber.

Sampel cek ulang 3 angka/PTN terhadap sumber: ITB SBM UKT-7 Rp14.500.000, FMIPA-M UKT-3 Rp4.250.000, kelompok fakultas lain UKT-6 Rp10.500.000. ITK Matematika UKT8 Rp9.500.000, Bisnis Digital UKT4 Rp4.500.000, Desain Komunikasi Visual UKT8 Rp9.400.000. ITS Mandiri kelompok 7/8/9 Rp7.500.000/Rp10.000.000/Rp12.500.000. ITERA Matematika UKT12 Rp9.000.000, Fisika UKT12 Rp9.500.000, Teknik Informatika UKT12 Rp9.000.000. UNAND Kedokteran Kelompok 7 Rp12.000.000, Hukum Kelompok 5 Rp2.300.000, Farmasi Kelompok 3 Rp2.100.000. UBB Kedokteran Kelompok VI Rp20.000.000, Manajemen Sumber Daya Perairan Kelompok III Rp2.400.000, Keperawatan D3 Kelompok VI Rp5.200.000. UNIB Kedokteran UKT14 Rp21.500.000, D3 Akuntansi UKT3 Rp1.590.000, S1 Kebidanan UKT14 Rp13.000.000. UBT Kedokteran kelompok 6 Rp22.500.000, Psikologi kelompok 6 Rp6.500.000, Teknologi Hasil Perikanan kelompok 3 Rp1.750.000. UNCEN tidak ada angka yang ditranskripsi (lihat alasan gagal).

## 10 — Institut Teknologi Bandung (ITB)
- Status: sebagian (sisa saja); tidak ditemukan tabel resmi per prodi, tarif resmi level fakultas/sekolah, tidak dipecah ke prodi.
- URL: https://akademik.itb.ac.id/en/news-and-events/snbp-2026-selection-results-announcement-and-enrollment-guide
- Tahun/jalur: SNBP 2026 (TA tidak dinyatakan eksplisit di pengumuman; academic_year dikosongkan), UKT-1 s.d. UKT-7.
- Baris/prodi: ukt.csv 0 baris / 0 prodi; sisa.csv 21 baris (3 kelompok fakultas/sekolah × 7 golongan).
- Sisa/alasan: seluruh 56 prodi DB tidak terisi per prodi karena sumber resmi hanya per fakultas/sekolah (FMIPA-M; SBM; FITB/FTTM/FMIPA-IPA/FSRD/FTI/FTMD/FTSL/SAPPK/SITH/SF/STEI).

## 11 — Institut Teknologi Kalimantan (ITK)
- Status: berhasil.
- URL: https://api-web.itk.ac.id/storage/IYVySuKYUyadEkPagxSIRxxnHv1iyAs68vKbIVoE.pdf
- Tahun/jalur: TA 2026/2027 eksplisit (Pengumuman 449/IT10/AK.08/2026); tabel UKT jalur SNBP, SNBT, dan Seleksi Mandiri; IPI khusus mandiri.
- Baris/prodi: ukt.csv 176 baris / 22 prodi (seluruh prodi DB); sisa.csv 24 baris / 3 prodi sumber.
- Sisa/alasan: Teknik Biomedis, Teknik Sistem Perkapalan, Teknik Transportasi Laut ada di sumber tetapi tidak ada di daftar prodi DB.

## 12 — Institut Teknologi Sepuluh Nopember (ITS)
- Status: sebagian (sisa saja); tabel resmi per prodi × golongan tidak ditemukan.
- URL: https://www.its.ac.id/news/buka-kesempatan-lagi-its-tawarkan-jalur-seleksi-mandiri-2024/ dan https://www.its.ac.id/admission/smits-ace/
- Tahun/jalur: TA 2024/2025 untuk kelompok Mandiri 7–9 (berita resmi; SNBP/SNBT kelompok 1–9 hanya kisaran Rp500.000–Rp12.500.000); SMITS ACE/FLAT 2026 untuk tarif tunggal joint degree.
- Baris/prodi: ukt.csv 0 baris / 0 prodi; sisa.csv 5 baris (3 golongan generik + 2 tarif tunggal joint degree).
- Sisa/alasan: halaman admisi resmi hanya memberi rentang UKT per kategori prodi (Kedokteran Rp500.000–Rp30.000.000; Studi Pembangunan Rp500.000–Rp7.500.000; lainnya Rp500.000–Rp12.500.000 pada halaman SNBP yang kini berlabel 2027) dan IPI per prodi jalur mandiri; Peraturan Rektor 16/2024 yang terunduh berupa petunjuk teknis keringanan tanpa nominal tarif. Angka agregator tidak diambil.

## 13 — Institut Teknologi Sumatera (ITERA)
- Status: berhasil dengan catatan tahun/jalur tidak dinyatakan sumber.
- URL: https://pmb.itera.ac.id/pages/golongan-ukt (IPI: https://pmb.itera.ac.id/pages/nominal-ipi-khusus-jalur-mandiri)
- Tahun/jalur: halaman Golongan UKT PMB ITERA tanpa tahun dan tanpa pembedaan jalur (year_basis=tidak_terbukti, pathway=TIDAK_DIBEDAKAN_SUMBER); UKT 1–12; IPI khusus jalur mandiri.
- Baris/prodi: ukt.csv 492 baris / 41 prodi (seluruh prodi DB); sisa.csv 0.
- Sisa/alasan: tidak ada; tahun berlaku tabel tidak terbukti dari halaman sumber.

## 18 — Universitas Andalas (UNAND)
- Status: berhasil.
- URL: https://pmb.unand.ac.id/images/Biaya%20Pendidikan/2026%20SNBP%20dan%20SNBT.pdf
- Tahun/jalur: Jalur SNBP dan SNBT Tahun 2026 (TA tidak dinyatakan; academic_year dikosongkan), Kelompok 1–7.
- Baris/prodi: ukt.csv 406 baris / 58 prodi; sisa.csv 7 baris / 1 prodi sumber.
- Sisa/alasan: S1 Nutrisi dan Teknologi Pakan Ternak ada di sumber tetapi tidak ada di daftar prodi DB; 7 prodi profesi DB tidak ada di tabel D3/S1 ini.

## 19 — Universitas Bangka Belitung (UBB)
- Status: berhasil sebagian.
- URL: https://pmb.ubb.ac.id/pages/infosnbp dan https://pmb.ubb.ac.id/pages/infosnbt (tabel identik; curl ke host ini sempat 403, isi diambil via browser.open)
- Tahun/jalur: SNBP 2026 dan SNBT 2026 (TA tidak dinyatakan; academic_year dikosongkan), Kelompok I–VI.
- Baris/prodi: ukt.csv 162 baris / 27 prodi; sisa.csv 0.
- Sisa/alasan: 6 prodi DB tidak ada di tabel UKT halaman tersebut (Hubungan Internasional, Ilmu Komunikasi, Pendidikan Bahasa Indonesia, Pendidikan Bahasa Inggris, Pendidikan Pancasila dan Kewarganegaraan, Pendidikan Profesi Dokter), walau 5 di antaranya ada di tabel daya tampung halaman yang sama.

## 20 — Universitas Bengkulu (UNIB)
- Status: berhasil.
- URL: https://drive.google.com/file/d/1LzHZvMQg7sAhrNn0GSVtMc_Al4Fg5ZBw/view?usp=drive_link (tautan dari https://www.unib.ac.id/pusat-informasi/peraturan-peraturan/peraturan_rektor/)
- Tahun/jalur: Peraturan Rektor Nomor 5 Tahun 2026 tanggal 2 Maret 2026 (TA tidak dinyatakan; academic_year dikosongkan); Pasal 2: SNBP/SNBT dan JAMAK Talenta/Inklusi hanya UKT, SMMPTN Barat/JAMAK Berdasarkan Tes UKT+IPI; UKT 1–14 Lampiran I, IPI Lampiran II.
- Baris/prodi: ukt.csv 742 baris / 53 prodi; sisa.csv 28 baris / 2 prodi sumber.
- Sisa/alasan: Penyuluhan Pertanian dan Teknik Industri ada di sumber tetapi tidak ada di daftar prodi DB; 3 prodi profesi DB tidak ada di peraturan D3/S1 ini. PDF pindaian tanpa teks, ditranskripsi visual per halaman.

## 21 — Universitas Borneo Tarakan (UBT)
- Status: berhasil dengan catatan tahun/jalur tidak dinyatakan sumber.
- URL: https://www.ubt.ac.id/ukt-ipi/
- Tahun/jalur: halaman UKT/IPI mahasiswa baru tanpa tahun dan tanpa pembedaan jalur (year_basis=tidak_terbukti, pathway=TIDAK_DIBEDAKAN_SUMBER); 6 kelompok; disebut ditetapkan SK Wakil Rektor II Bidang Keuangan dan Umum tanpa nomor/tanggal; IPI hanya prodi bertanda * (Kedokteran, Psikologi, Hukum Bisnis).
- Baris/prodi: ukt.csv 168 baris / 28 prodi; sisa.csv 0.
- Sisa/alasan: Pendidikan Profesi Dokter dan Pendidikan Profesi Guru DB tidak ada di tabel halaman tersebut.

## 23 — Universitas Cenderawasih (UNCEN)
- Status: gagal, tidak ada baris ditranskripsi.
- URL dicoba: https://www.uncen.ac.id/universitas-cenderawasih-tegaskan-tidak-ada-kenaikan-ukt-bantah-isu-ukt-naik-hingga-rp-8-juta/ ; tautan SK di artikel itu https://www.uncen.ac.id/book/ukt-2025/ , https://www.uncen.ac.id/book/ukt-2024/ , https://www.uncen.ac.id/book/ukt-2023/
- Tahun/jalur: artikel resmi 22 Mei 2025 menyebut tarif sejak 2023, kelompok 1–10, Kelompok 1 Rp500.000 dan Kelompok 2 Rp1.000.000, serta SK Rektor 349/UN20/KU/2023, 136/UN20/KU/2024, 128/UN20/KU/2025.
- Baris/prodi: ukt.csv 0; sisa.csv 0.
- Alasan gagal persis: ketiga tautan SK dari artikel resmi mengembalikan HTTP 404 (Page not found) saat diakses 2026-12-30, sehingga tabel per prodi × kelompok 1–10 tidak dapat dibaca dari sumber resmi; angka agregator/blog tidak diambil.
