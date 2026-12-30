# Keputusan pembersihan prodi, akreditasi, PTN SNBP (siap terapkan)

Analisis read-only 27 Desember 2026 dari `AUDIT-triple-check.md` (B-01, B-03, B-04, B-08, C-01..C-03, A-07, A-08), `LAPORAN-data-lanjutan.md`, `raw/prodi-notes.md`, `raw/akreditasi-notes.md`, `raw/ptn159.csv`, `raw/study_programs.csv`, `raw/akreditasi-institusi.csv`, ditambah ekspor CSV tabel DB (`study_programs.csv`, `universities.csv`, `schools.csv`, `accreditations.csv`, `program_groups.csv`) dan `raw/schools_pdss.csv` untuk hitungan normalisasi. `snbp.db` tidak diubah. Id prodi = `study_programs.id` (urutan ekspor CSV terbukti sejajar 1:1 dengan `raw/study_programs.csv`, 0 selisih university_id/code/name/degree).

## Ringkasan keputusan

- Prodi tak terpetakan: 108 baris, 37 nama berbeda. **14 baris dipetakan** (padanan pasti, berbasis kode PDDikti persis/keluarga kode + arti nama), **94 tetap NULL** beralasan per baris. Sesudah diterapkan: terpetakan 6.514/6.608 (98,58%), NULL 94.
- Akreditasi institusi: tambah kolom `accreditations.verification_status` — `terverifikasi_sk` 4, `peringkat_saja` 140, `kedaluwarsa_perlu_cek` 1 (Unila), `kosong` 14. Rekomendasi: 14 PTN kosong **dibuatkan baris kosong berpenanda** (grade/SK/kedaluwarsa NULL), bukan dibiarkan tanpa baris.
- PTN 2027: tambah kolom `universities.snpmb_2027_status` — `peserta_2026_asumsi_lanjut` 146 (id 1-146), `inferensi_ptkin_belum_terverifikasi` 13 (id 147-159). Keduanya belum terverifikasi untuk 2027, tingkat buktinya beda.
- Normalisasi aman: slug sekolah duplikat diberi sufiks NPSN (4.190 baris berubah), slug prodi digenerate uni+nama+jenjang (6.608, teruji unik), `is_portfolio=1` untuk 106 prodi kelompok Seni+Keolahragaan, bentuk asli 411 sekolah dipulihkan dari mentah via NPSN. Nama resmi (termasuk kapitalisasi sumber dan ejaan Trunojoyo di DB) **jangan diubah**; normalisasi hanya di kolom display/search/slug.

---

## 1. 108 prodi `program_group_id` NULL

Aturan: hanya padanan pasti yang diterapkan. Bukti terkuat yang tersedia di data mentah adalah kode PDDikti (`study_programs.code`, bukan kode SNPMB, lihat A-08): kode sama persis dengan prodi yang sudah terpetakan berarti prodi yang sama dengan varian nama. Condong-kuat tapi belum pasti ditandai `(condong …)` dan **tidak** diterapkan.

Komposisi 108: 92 studi keagamaan Islam (69 Quran/tafsir-hadis-dirasat-studi Islam-tasawuf, 13 Tasawuf dan Psikoterapi, 10 Bimbingan Penyuluhan Islam), 5 kecantikan/kosmetik, 2 Fisikawan Medik, 2 Teknika, dan 7 nama tunggal lain (Inovasi Digital, Laboratorium Sains, Perencanaan Sumber Daya Lahan, Rekayasa Multimedia Edukasi Digital, BroadBand Multimedia, Tarjamah, Ilmu Seni dan Arsitektur Islam). Yang diterapkan: 10 Bimbingan Penyuluhan Islam → 32, 2 Teknika → 51, 1 Tarjamah → 3, 1 Tata Rias dan Busana → 25.

| id prodi | PTN | Prodi (jenjang, kode) | Keputusan | Alasan |
|---:|---|---|---|---|
| 5298 | Universitas Islam Negeri Alauddin Makassar | Bimbingan dan Penyuluhan Islam (S1, 70232) | **TERAPKAN → 32 Pendidikan** | Kode PDDikti 70232 sama persis dengan Bimbingan (dan) Konseling Islam (23 baris, semuanya terpetakan 32 Pendidikan); "penyuluhan" varian nama prodi yang sama, bukan prodi berbeda. |
| 5356 | Universitas Islam Negeri Antasari Banjarmasin | Bimbingan dan Penyuluhan Islam (S1, 70232) | **TERAPKAN → 32 Pendidikan** | Kode PDDikti 70232 sama persis dengan Bimbingan (dan) Konseling Islam (23 baris, semuanya terpetakan 32 Pendidikan); "penyuluhan" varian nama prodi yang sama, bukan prodi berbeda. |
| 6233 | Universitas Islam Negeri Walisongo Semarang | Bimbingan dan Penyuluhan Islam (BPI) (S1, 70232) | **TERAPKAN → 32 Pendidikan** | Kode PDDikti 70232 sama persis dengan Bimbingan (dan) Konseling Islam (23 baris, semuanya terpetakan 32 Pendidikan); "penyuluhan" varian nama prodi yang sama, bukan prodi berbeda. |
| 5501 | Universitas Islam Negeri Syarif Hidayatullah Jakarta | Bimbingan Penyuluhan Islam (S1, 70232) | **TERAPKAN → 32 Pendidikan** | Kode PDDikti 70232 sama persis dengan Bimbingan (dan) Konseling Islam (23 baris, semuanya terpetakan 32 Pendidikan); "penyuluhan" varian nama prodi yang sama, bukan prodi berbeda. |
| 5558 | Universitas Islam Negeri K.H. Abdurrahman Wahid Pekalongan | Bimbingan Penyuluhan Islam (S1, 70232) | **TERAPKAN → 32 Pendidikan** | Kode PDDikti 70232 sama persis dengan Bimbingan (dan) Konseling Islam (23 baris, semuanya terpetakan 32 Pendidikan); "penyuluhan" varian nama prodi yang sama, bukan prodi berbeda. |
| 5708 | Universitas Islam Negeri Raden Fatah Palembang | Bimbingan Penyuluhan Islam (S1, 70232) | **TERAPKAN → 32 Pendidikan** | Kode PDDikti 70232 sama persis dengan Bimbingan (dan) Konseling Islam (23 baris, semuanya terpetakan 32 Pendidikan); "penyuluhan" varian nama prodi yang sama, bukan prodi berbeda. |
| 5973 | Universitas Islam Negeri Sulthan Thaha Saifuddin Jambi | Bimbingan Penyuluhan Islam (S1, 70232) | **TERAPKAN → 32 Pendidikan** | Kode PDDikti 70232 sama persis dengan Bimbingan (dan) Konseling Islam (23 baris, semuanya terpetakan 32 Pendidikan); "penyuluhan" varian nama prodi yang sama, bukan prodi berbeda. |
| 6017 | Universitas Islam Negeri Sumatera Utara | Bimbingan Penyuluhan Islam (S1, 70232) | **TERAPKAN → 32 Pendidikan** | Kode PDDikti 70232 sama persis dengan Bimbingan (dan) Konseling Islam (23 baris, semuanya terpetakan 32 Pendidikan); "penyuluhan" varian nama prodi yang sama, bukan prodi berbeda. |
| 6323 | Universitas Islam Negeri Jurai Siwo Lampung | Bimbingan Penyuluhan Islam (S1, 70232) | **TERAPKAN → 32 Pendidikan** | Kode PDDikti 70232 sama persis dengan Bimbingan (dan) Konseling Islam (23 baris, semuanya terpetakan 32 Pendidikan); "penyuluhan" varian nama prodi yang sama, bukan prodi berbeda. |
| 6520 | Universitas Islam Negeri Kiai Ageng Muhammad Besari Ponorogo | Bimbingan Penyuluhan Islam (S1, 70232) | **TERAPKAN → 32 Pendidikan** | Kode PDDikti 70232 sama persis dengan Bimbingan (dan) Konseling Islam (23 baris, semuanya terpetakan 32 Pendidikan); "penyuluhan" varian nama prodi yang sama, bukan prodi berbeda. |
| 4678 | Politeknik Negeri Jakarta | BroadBand Multimedia (D4, 90343) | **TETAP NULL** | Ambigu Komputer (17) / Teknik (33) / Komunikasi (31); kode 90343 yang sama dipakai prodi terpetakan 17, 32, dan 33, jadi kode tidak menentukan. |
| 5503 | Universitas Islam Negeri Syarif Hidayatullah Jakarta | Dirasat Islamiyah (S1, 70234) | **TETAP NULL** | Studi Islam umum/spesifik keagamaan; tidak ada kelompok agama/teologi di 59 kelompok Kepmen. Beda dengan Studi Agama-Agama (16 baris → 5 Filsafat) yang memang studi agama komparatif. |
| 961 | Universitas Diponegoro | Fisikawan Medik (profesi, 45901) | **TETAP NULL** | Profesi fisikawan medik ambigu Fisika (15, keluarga kode 45xxx) vs Kesehatan (44, praktik klinis radiologi); nama+kode tidak menentukan. Perlu keputusan manusia/kurikulum, jangan tebak. |
| 1343 | Universitas Indonesia | Fisikawan Medik (profesi, 45901) | **TETAP NULL** | Profesi fisikawan medik ambigu Fisika (15, keluarga kode 45xxx) vs Kesehatan (44, praktik klinis radiologi); nama+kode tidak menentukan. Perlu keputusan manusia/kurikulum, jangan tebak. |
| 5307 | Universitas Islam Negeri Alauddin Makassar | Ilmu al-Qur'an dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5362 | Universitas Islam Negeri Antasari Banjarmasin | Ilmu Al-Quran dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5398 | Universitas Islam Negeri Ar-Raniry Banda Aceh | Ilmu Al-Qur`an dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5441 | Universitas Islam Negeri Datokarama Palu | Ilmu Al-Quran dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5472 | Universitas Islam Negeri Imam Bonjol Padang | Ilmu Al-Quran dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5512 | Universitas Islam Negeri Syarif Hidayatullah Jakarta | Ilmu Al-Qur'an dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5566 | Universitas Islam Negeri K.H. Abdurrahman Wahid Pekalongan | Ilmu Al-Qur`an dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5591 | Universitas Islam Negeri Mahmud Yunus Batusangkar | Ilmu Al-Qur`an dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5623 | Universitas Islam Negeri Maulana Malik Ibrahim Malang | Ilmu Al-Qur`an dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5655 | Universitas Islam Negeri Mataram | Ilmu Al-Quran dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5684 | Universitas Islam Negeri Profesor Kiai Haji Saifuddin Zuhri Purwokerto | Ilmu Al-Qur`an dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5714 | Universitas Islam Negeri Raden Fatah Palembang | Ilmu Al-Qur'an dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5753 | Universitas Islam Negeri Raden Intan Lampung | Ilmu Alquran dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5791 | Universitas Islam Negeri Raden Mas Said Surakarta | Ilmu Al-Qur'an dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5826 | Universitas Islam Negeri Salatiga | Ilmu Al-Qur`an dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5855 | Universitas Islam Negeri Sjech M. Djamil Djambek Bukittinggi | Ilmu Al-Qur`an dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5878 | Universitas Islam Negeri Sultan Aji Muhammad Idris Samarinda | Ilmu Al-Quran dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5905 | Universitas Islam Negeri Sultan Maulana Hasanuddin Banten | Ilmu Al Quran dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5938 | Universitas Islam Negeri Sultan Syarif Kasim Riau | Ilmu Al Qur'an Dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5981 | Universitas Islam Negeri Sulthan Thaha Saifuddin Jambi | Ilmu Al-Quran dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6027 | Universitas Islam Negeri Sumatera Utara | Ilmu al-Quran dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6072 | Universitas Islam Negeri Sunan Ampel Surabaya | Ilmu Al Quran dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6121 | Universitas Islam Negeri Sunan Gunung Djati Bandung | Ilmu Alquran dan tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6169 | Universitas Islam Negeri Sunan Kalijaga Yogyakarta | Ilmu Al-Quran dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6212 | Universitas Islam Negeri Syekh Ali Hasan Ahmad Addary Padangsidimpuan | Ilmu Al-Qur`an dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6242 | Universitas Islam Negeri Walisongo Semarang | Ilmu Al-Qur'an dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6282 | Universitas Islam Negeri Sultanah Nahrasiyah Lhokseumawe | Ilmu Al-Qur`an dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6328 | Universitas Islam Negeri Jurai Siwo Lampung | Ilmu Al-Quran dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6351 | Universitas Islam Negeri Siber Syekh Nurjati Cirebon | Ilmu al-Qur'an dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6387 | Universitas Islam Negeri Sunan Kudus | Ilmu Al-Qur`an dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6415 | Universitas Islam Negeri Kiai Haji Achmad Siddiq Jember | Ilmu Al-Qur`an dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6441 | Universitas Islam Negeri Madura | Ilmu Al Quran dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6463 | Universitas Islam Negeri Syekh Wasil Kediri | Ilmu al-Quran dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6492 | Universitas Islam Negeri Sayyid Ali Rahmatullah Tulungagung | Ilmu Al-Qur`an dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6525 | Universitas Islam Negeri Kiai Ageng Muhammad Besari Ponorogo | Ilmu Al Quran dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6548 | Universitas Islam Negeri Palangka Raya | Ilmu Al Quran dan Tafsir (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6596 | Universitas Islam Negeri Palopo | Ilmu Alquran dan tafsir (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6303 | Universitas Islam Negeri Fatmawati Sukarno Bengkulu | Ilmu Al-Quran dan Tafsir (Tafsir Hadits) (S1, 76231) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu Al-Quran dan tafsir, varian ejaan apa adanya); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5310 | Universitas Islam Negeri Alauddin Makassar | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5363 | Universitas Islam Negeri Antasari Banjarmasin | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5400 | Universitas Islam Negeri Ar-Raniry Banda Aceh | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5473 | Universitas Islam Negeri Imam Bonjol Padang | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5513 | Universitas Islam Negeri Syarif Hidayatullah Jakarta | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5567 | Universitas Islam Negeri K.H. Abdurrahman Wahid Pekalongan | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5624 | Universitas Islam Negeri Maulana Malik Ibrahim Malang | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5715 | Universitas Islam Negeri Raden Fatah Palembang | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5754 | Universitas Islam Negeri Raden Intan Lampung | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5827 | Universitas Islam Negeri Salatiga | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5856 | Universitas Islam Negeri Sjech M. Djamil Djambek Bukittinggi | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5879 | Universitas Islam Negeri Sultan Aji Muhammad Idris Samarinda | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5906 | Universitas Islam Negeri Sultan Maulana Hasanuddin Banten | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5939 | Universitas Islam Negeri Sultan Syarif Kasim Riau | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 5982 | Universitas Islam Negeri Sulthan Thaha Saifuddin Jambi | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6028 | Universitas Islam Negeri Sumatera Utara | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6122 | Universitas Islam Negeri Sunan Gunung Djati Bandung | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6170 | Universitas Islam Negeri Sunan Kalijaga Yogyakarta | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6244 | Universitas Islam Negeri Walisongo Semarang | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6304 | Universitas Islam Negeri Fatmawati Sukarno Bengkulu | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6329 | Universitas Islam Negeri Jurai Siwo Lampung | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6353 | Universitas Islam Negeri Siber Syekh Nurjati Cirebon | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6388 | Universitas Islam Negeri Sunan Kudus | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6416 | Universitas Islam Negeri Kiai Haji Achmad Siddiq Jember | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6442 | Universitas Islam Negeri Madura | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6464 | Universitas Islam Negeri Syekh Wasil Kediri | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6493 | Universitas Islam Negeri Sayyid Ali Rahmatullah Tulungagung | Ilmu Hadis (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6075 | Universitas Islam Negeri Sunan Ampel Surabaya | Ilmu Hadist (S1, 76235) | **TETAP NULL** | Studi keagamaan Islam spesifik (ilmu hadis); tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan. |
| 6247 | Universitas Islam Negeri Walisongo Semarang | Ilmu Seni dan Arsitektur Islam (S1, 23201) | **TETAP NULL (condong 23)** | Nama menyebut Seni (1) dan Arsitektur (23) setara. Condong Arsitektur karena kode 23201: 53 dari 54 baris awalan 232 terpetakan 23. Belum pasti dari nama, perlu keputusan manusia. |
| 5519 | Universitas Islam Negeri Syarif Hidayatullah Jakarta | Ilmu Tasawuf (S1, 76236) | **TETAP NULL** | Studi keagamaan Islam spesifik; tidak ada kelompok agama/teologi di 59 kelompok Kepmen, terdekat Filsafat (5) tidak dipaksakan (konsisten dengan Aqidah dan Filsafat Islam yang masuk 5 hanya karena kata filsafat). |
| 295 | Institut Teknologi Sepuluh Nopember | Inovasi Digital (S1, 55282) | **TETAP NULL (condong 17)** | Nama terlalu umum (bisa Komputer 17 / Bisnis 30). Condong Komputer karena kode 55282: 78 dari 79 baris berkode awalan 552 terpetakan 17. Belum pasti, jangan terapkan sebelum cek fakultas/kurikulum ITS. |
| 2064 | Universitas Negeri Jakarta | Kosmetik dan Perawatan Kecantikan (D4, 94412) | **TETAP NULL** | Kecantikan/kosmetik tidak punya kelompok di 59 kelompok Kepmen; kata kepala Rekayasa/Teknologi tidak cukup untuk memaksa ke Teknik (33) atau Kimia (10) tanpa kurikulum. Terdekat Kesehatan (44)/Desain (25) tidak dipaksakan. |
| 642 | Universitas Bengkulu | Laboratorium Sains (D3, 45402) | **TETAP NULL (condong 15)** | Nama terlalu umum antar-ilmu alam. Keluarga kode 45xxx condong Fisika (61 dari 64 baris 45xxx terpetakan 15), tapi laboratorium sains generik belum pasti Fisika. |
| 1509 | Universitas Jenderal Soedirman | Perencanaan Sumber Daya Lahan (D3, 54415) | **TETAP NULL** | Ambigu Perencanaan Wilayah (24) / Pertanian (20, ilmu tanah) / Lingkungan (34); keluarga kode 544xx campuran pertanian-peternakan-perikanan. Nama tidak menentukan. |
| 350 | Institut Teknologi Sumatera | Rekayasa Kosmetik (S1, 23305) | **TETAP NULL** | Kecantikan/kosmetik tidak punya kelompok di 59 kelompok Kepmen; kata kepala Rekayasa/Teknologi tidak cukup untuk memaksa ke Teknik (33) atau Kimia (10) tanpa kurikulum. Terdekat Kesehatan (44)/Desain (25) tidak dipaksakan. |
| 2639 | Universitas Negeri Surabaya | Rekayasa Multimedia Edukasi Digital (D4, 90354) | **TETAP NULL** | Tiga arah sekaligus: Rekayasa (33) / multimedia-komputer (17) / edukasi (32); kode 90354 unik tanpa padanan. Jangan paksa dari kata kepala saja. |
| 6200 | Universitas Islam Negeri Sunan Kalijaga Yogyakarta | Studi Islam (S1, 70241) | **TETAP NULL** | Studi Islam umum/spesifik keagamaan; tidak ada kelompok agama/teologi di 59 kelompok Kepmen. Beda dengan Studi Agama-Agama (16 baris → 5 Filsafat) yang memang studi agama komparatif. |
| 5550 | Universitas Islam Negeri Syarif Hidayatullah Jakarta | Tarjamah (S1, 79220) | **TERAPKAN → 3 Linguistik** | Tarjamah = penerjemahan bahasa (linguistik terapan), bukan kajian susastra; kode 79220 keluarga bahasa. |
| 5495 | Universitas Islam Negeri Imam Bonjol Padang | Tasawuf Dan Psikoterapi (S1, 76244) | **TETAP NULL** | Studi keagamaan Islam (tasawuf) + psikoterapi: ambigu Filsafat (5) / Psikologi (9), dan 59 kelompok Kepmen tidak punya kelompok agama/teologi. Jangan paksa ke Psikologi hanya karena kata psikoterapi. |
| 5580 | Universitas Islam Negeri K.H. Abdurrahman Wahid Pekalongan | Tasawuf dan Psikoterapi (S1, 76236) | **TETAP NULL** | Studi keagamaan Islam (tasawuf) + psikoterapi: ambigu Filsafat (5) / Psikologi (9), dan 59 kelompok Kepmen tidak punya kelompok agama/teologi. Jangan paksa ke Psikologi hanya karena kata psikoterapi. |
| 5703 | Universitas Islam Negeri Profesor Kiai Haji Saifuddin Zuhri Purwokerto | Tasawuf dan Psikoterapi (S1, 76236) | **TETAP NULL** | Studi keagamaan Islam (tasawuf) + psikoterapi: ambigu Filsafat (5) / Psikologi (9), dan 59 kelompok Kepmen tidak punya kelompok agama/teologi. Jangan paksa ke Psikologi hanya karena kata psikoterapi. |
| 5742 | Universitas Islam Negeri Raden Fatah Palembang | Tasawuf dan Psikoterapi (S1, 76236) | **TETAP NULL** | Studi keagamaan Islam (tasawuf) + psikoterapi: ambigu Filsafat (5) / Psikologi (9), dan 59 kelompok Kepmen tidak punya kelompok agama/teologi. Jangan paksa ke Psikologi hanya karena kata psikoterapi. |
| 5778 | Universitas Islam Negeri Raden Intan Lampung | Tasawuf  dan Psikoterapi (S1, 76236) | **TETAP NULL** | Studi keagamaan Islam (tasawuf) + psikoterapi: ambigu Filsafat (5) / Psikologi (9), dan 59 kelompok Kepmen tidak punya kelompok agama/teologi. Jangan paksa ke Psikologi hanya karena kata psikoterapi. |
| 5814 | Universitas Islam Negeri Raden Mas Said Surakarta | Tasawuf dan Psikoterapi (S1, 76236) | **TETAP NULL** | Studi keagamaan Islam (tasawuf) + psikoterapi: ambigu Filsafat (5) / Psikologi (9), dan 59 kelompok Kepmen tidak punya kelompok agama/teologi. Jangan paksa ke Psikologi hanya karena kata psikoterapi. |
| 6103 | Universitas Islam Negeri Sunan Ampel Surabaya | Tasawuf dan Psikoterapi (S1, 76236) | **TETAP NULL** | Studi keagamaan Islam (tasawuf) + psikoterapi: ambigu Filsafat (5) / Psikologi (9), dan 59 kelompok Kepmen tidak punya kelompok agama/teologi. Jangan paksa ke Psikologi hanya karena kata psikoterapi. |
| 6153 | Universitas Islam Negeri Sunan Gunung Djati Bandung | Tasawuf dan Psikoterapi (S1, 76236) | **TETAP NULL** | Studi keagamaan Islam (tasawuf) + psikoterapi: ambigu Filsafat (5) / Psikologi (9), dan 59 kelompok Kepmen tidak punya kelompok agama/teologi. Jangan paksa ke Psikologi hanya karena kata psikoterapi. |
| 6270 | Universitas Islam Negeri Walisongo Semarang | Tasawuf dan Psikoterapi (S1, 76236) | **TETAP NULL** | Studi keagamaan Islam (tasawuf) + psikoterapi: ambigu Filsafat (5) / Psikologi (9), dan 59 kelompok Kepmen tidak punya kelompok agama/teologi. Jangan paksa ke Psikologi hanya karena kata psikoterapi. |
| 6378 | Universitas Islam Negeri Siber Syekh Nurjati Cirebon | Tasawuf dan Psikoterapi (S1, 76236) | **TETAP NULL** | Studi keagamaan Islam (tasawuf) + psikoterapi: ambigu Filsafat (5) / Psikologi (9), dan 59 kelompok Kepmen tidak punya kelompok agama/teologi. Jangan paksa ke Psikologi hanya karena kata psikoterapi. |
| 6405 | Universitas Islam Negeri Sunan Kudus | Tasawuf dan Psikoterapi (S1, 76236) | **TETAP NULL** | Studi keagamaan Islam (tasawuf) + psikoterapi: ambigu Filsafat (5) / Psikologi (9), dan 59 kelompok Kepmen tidak punya kelompok agama/teologi. Jangan paksa ke Psikologi hanya karena kata psikoterapi. |
| 6481 | Universitas Islam Negeri Syekh Wasil Kediri | Tasawuf dan Psikoterapi (S1, 76236) | **TETAP NULL** | Studi keagamaan Islam (tasawuf) + psikoterapi: ambigu Filsafat (5) / Psikologi (9), dan 59 kelompok Kepmen tidak punya kelompok agama/teologi. Jangan paksa ke Psikologi hanya karena kata psikoterapi. |
| 6517 | Universitas Islam Negeri Sayyid Ali Rahmatullah Tulungagung | Tasawuf Psikoterapi (S1, 76236) | **TETAP NULL** | Studi keagamaan Islam (tasawuf) + psikoterapi: ambigu Filsafat (5) / Psikologi (9), dan 59 kelompok Kepmen tidak punya kelompok agama/teologi. Jangan paksa ke Psikologi hanya karena kata psikoterapi. |
| 13 | Institut Seni Budaya Indonesia Bandung | Tata Rias dan Busana (D4, 94410) | **TERAPKAN → 25 Desain** | Kode 94410 sama persis dengan Tata Busana D4 (2 baris, keduanya 25 Desain). Catat di mapping_note: unsur tata riasnya tidak punya kelompok, keputusan berbasis kode persis. |
| 2766 | Universitas Negeri Yogyakarta | Tata Rias dan Kecantikan (D4, 94412) | **TETAP NULL** | Kecantikan/kosmetik tidak punya kelompok di 59 kelompok Kepmen; kata kepala Rekayasa/Teknologi tidak cukup untuk memaksa ke Teknik (33) atau Kimia (10) tanpa kurikulum. Terdekat Kesehatan (44)/Desain (25) tidak dipaksakan. |
| 4445 | Politeknik Maritim Negeri Indonesia | teknika (D3, 92402) | **TERAPKAN → 51 Transportasi** | Kode 92402 diapit 92401 Ketatalaksanaan Pelayaran Niaga dan 92403 Nautika (keduanya 51 Transportasi); Teknika = permesinan kapal, pasangan Nautika di pelayaran. Nama/ejaan apa adanya jangan diubah. |
| 5052 | Politeknik Negeri Samarinda | Teknika (D3, 92402) | **TERAPKAN → 51 Transportasi** | Kode 92402 diapit 92401 Ketatalaksanaan Pelayaran Niaga dan 92403 Nautika (keduanya 51 Transportasi); Teknika = permesinan kapal, pasangan Nautika di pelayaran. Nama/ejaan apa adanya jangan diubah. |
| 2465 | Universitas Negeri Padang | Teknologi Kosmetik (D4, 23307) | **TETAP NULL** | Kecantikan/kosmetik tidak punya kelompok di 59 kelompok Kepmen; kata kepala Rekayasa/Teknologi tidak cukup untuk memaksa ke Teknik (33) atau Kimia (10) tanpa kurikulum. Terdekat Kesehatan (44)/Desain (25) tidak dipaksakan. |

Catatan penerapan bagian 1:
- Perbarui `mapping_note` 14 baris yang diterapkan dengan alasan di tabel; 94 baris NULL pertahankan alasan eksplisitnya (jangan kosongkan note) supaya mapel pendukung kosongnya bisa dijelaskan ke pengguna sebagai "kelompok Kepmen tidak tersedia", bukan data hilang.
- 82 baris studi keagamaan Islam yang tetap NULL (92 dikurangi 10 Bimbingan Penyuluhan Islam) adalah keputusan kebijakan, bukan kekurangan data: memasukkannya ke Filsafat (5) akan mengarang mapel pendukung. Kalau nanti diputuskan masuk 5, itu keputusan manusia eksplisit, bukan pembersihan.
- 3 baris condong (Inovasi Digital, Laboratorium Sains, Ilmu Seni dan Arsitektur Islam) dan Fisikawan Medik bisa diputuskan dari fakultas/kurikulum resmi masing-masing PTN; jangan putuskan dari nama saja.

---

## 2. Akreditasi institusi 159 PTN

Usulan skema: `accreditations.verification_status TEXT` dengan nilai `terverifikasi_sk` / `peringkat_saja` / `kosong` / `kedaluwarsa_perlu_cek`, plus `verification_note TEXT` untuk provenance per baris. Nilai di bawah dari `raw/akreditasi-institusi.csv` (159 baris) apa adanya; tidak ada peringkat/SK yang dikarang. Distribusi peringkat existing: Unggul 79, Baik Sekali 36, Baik 13, B 13, A 4, kosong 14. Peringkat A/B jangan dikonversi jadi Unggul/Baik Sekali.

Definisi nilai:
- `terverifikasi_sk` (4): peringkat + no SK + tahun + kedaluwarsa ada dan belum lewat. Keempatnya sampel lama 21 Des 2026 (verifikasi silang SK BAN-PT, bukan baris direktori; belum dicek ulang ke direktori BAN-PT 27 Des karena koneksi VM ditutup). Label ini berarti SK-nya tercatat, bukan baru dicek hari ini.
- `peringkat_saja` (140): peringkat fallback Portal Data Kemdiktisaintek 2025 (data TA 2024), tanpa no SK/tahun/kedaluwarsa/status. Wajib cek ulang BAN-PT sebelum ditampilkan sebagai akreditasi berlaku. Termasuk 10 baris cocok via varian nama portal dan 1 baris atas nama lama (UIN Madura, peringkat B atas nama IAIN Madura, bisa mendahului alih status) — ketiganya ditandai di kolom catatan, statusnya tetap `peringkat_saja`.
- `kedaluwarsa_perlu_cek` (1): Universitas Lampung, Unggul SK 799/SK/BAN-PT/Ak.KP/PT/X/2023 kedaluwarsa 2026-12-21, sudah lewat per 27 Des 2026. Grade/SK dipertahankan sebagai riwayat, tapi UI jangan tampilkan "Unggul" sebagai berlaku. Indikasi SK baru s.d. 22 Des 2027 dari cuplikan direktori (C-02) belum terverifikasi langsung, **jangan masukkan** nilainya sebelum cek BAN-PT dari IP Indonesia.
- `kosong` (14): tidak ketemu di Portal Data, direktori BAN-PT tidak terjangkau. Jangan isi dari agregator.

**Rekomendasi 14 baris kosong: buat barisnya.** Tambah 14 baris `accreditations` (`entity_kind=university`, grade/decree_no/year/valid_until NULL, `verification_status=kosong`, `fetched_at` NULL — jangan isi waktu rakit, lihat A-08). Alasan: join jadi eksplisit 159/159, UI bisa bedakan "belum terverifikasi" dari "tidak ada data", dan antrean cek BAN-PT terdaftar di DB, bukan hanya di notes. Syaratnya: semua query/filter akreditasi wajib menyaring `verification_status`/`grade IS NOT NULL`, baris kosong tidak boleh ikut hitungan terakreditasi atau ranking.

| id PTN | PTN | Peringkat existing | SK / kedaluwarsa | verification_status | Catatan |
|---:|---|---|---|---|---|
| 1 | Institut Seni Budaya Indonesia Aceh | Baik | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 2 | Institut Seni Budaya Indonesia Bandung | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 3 | Institut Seni Budaya Indonesia Tanah Papua | Baik | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 4 | Institut Seni Indonesia Bali | — | — | `kosong` | Tidak ketemu di Portal Data 2025; buat baris kosong berpenanda |
| 5 | Institut Seni Indonesia Padang Panjang | B | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 6 | Institut Seni Indonesia Surakarta | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 7 | Institut Seni Indonesia Yogyakarta | A | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 8 | Institut Pertanian Bogor | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 9 | Institut Teknologi Bacharuddin Jusuf Habibie | Baik | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 10 | Institut Teknologi Bandung | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 11 | Institut Teknologi Kalimantan | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 12 | Institut Teknologi Sepuluh Nopember | Unggul | 885/SK/BAN-PT/Ak.Ppj/PT/XI/2023 / 2028-11-22 | `terverifikasi_sk` | Sampel lama 21 Des 2026, peringkat sama dengan Portal Data 2025 |
| 13 | Institut Teknologi Sumatera | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 14 | Universitas Pembangunan Nasional Veteran Jakarta | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 15 | Universitas Pembangunan Nasional Veteran Jawa Timur | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 16 | Universitas Pembangunan Nasional Veteran Yogyakarta | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 17 | Universitas Airlangga | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 18 | Universitas Andalas | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 19 | Universitas Bangka Belitung | B | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 20 | Universitas Bengkulu | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 21 | Universitas Borneo Tarakan | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 22 | Universitas Brawijaya | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 23 | Universitas Cenderawasih | B | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 24 | Universitas Diponegoro | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 25 | Universitas Gadjah Mada | Unggul | 2006/SK/BAN-PT/Ak.Ppj/PT/XII/2022 / 2027-12-28 | `terverifikasi_sk` | Sampel lama 21 Des 2026, peringkat sama dengan Portal Data 2025 |
| 26 | Universitas Haluoleo | B | — | `peringkat_saja` | Cocok via varian nama portal: Universitas Halu Oleo |
| 27 | Universitas Hasanuddin | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 28 | Universitas Indonesia | Unggul | 40/SK/BAN-PT/Ak.Ppj/PT/I/2023 / 2027-12-28 | `terverifikasi_sk` | Sampel lama 21 Des 2026, peringkat sama dengan Portal Data 2025 |
| 29 | Universitas Jambi | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 30 | Universitas Jember | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 31 | Universitas Jenderal Soedirman | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 32 | Universitas Khairun | B | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 33 | Universitas Lambung Mangkurat | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 34 | Universitas Lampung | Unggul | 799/SK/BAN-PT/Ak.KP/PT/X/2023 / 2026-12-21 | `kedaluwarsa_perlu_cek` | SK sampel lama, kedaluwarsa sudah lewat; prioritas cek BAN-PT |
| 35 | Universitas Malikussaleh | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 36 | Universitas Maritim Raja Ali Haji | Baik Sekali | — | `peringkat_saja` | Cocok via varian nama portal: Universitas Maritim Raja Ali Haji (UMRAH) |
| 37 | Universitas Mataram | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 38 | Universitas Mulawarman | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 39 | Universitas Musamus Merauke | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 40 | Universitas Negeri Gorontalo | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 41 | Universitas Negeri Jakarta | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 42 | Universitas Negeri Makassar | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 43 | Universitas Negeri Malang | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 44 | Universitas Negeri Manado | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 45 | Universitas Negeri Medan | A | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 46 | Universitas Negeri Padang | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 47 | Universitas Negeri Semarang | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 48 | Universitas Negeri Surabaya | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 49 | Universitas Negeri Yogyakarta | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 50 | Universitas Nusa Cendana | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 51 | Universitas Padjadjaran | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 52 | Universitas Palangka Raya | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 53 | Universitas Papua | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 54 | Universitas Pattimura | B | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 55 | Universitas Pendidikan Ganesha | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 56 | Universitas Pendidikan Indonesia | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 57 | Universitas Riau | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 58 | Universitas Sam Ratulangi | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 59 | Universitas Samudra | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 60 | Universitas Sebelas Maret | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 61 | Universitas Sembilan Belas November Kolaka | Baik Sekali | — | `peringkat_saja` | Cocok via varian nama portal: Universitas Sembilanbelas November Kolaka |
| 62 | Universitas Siliwangi | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 63 | Universitas Singaperbangsa Karawang | B | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 64 | Universitas Sriwijaya | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 65 | Universitas Sulawesi Barat | Baik | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 66 | Universitas Sultan Ageng Tirtayasa | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 67 | Universitas Sumatera Utara | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 68 | Universitas Syiah Kuala | — | — | `kosong` | Tidak ketemu di Portal Data 2025; buat baris kosong berpenanda |
| 69 | Universitas Tadulako | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 70 | Universitas Tanjungpura | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 71 | Universitas Terbuka | A | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 72 | Universitas Teuku Umar | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 73 | Universitas Tidar | B | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 74 | Universitas Timor | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 75 | Universitas Trunojoyo Madura | Unggul | — | `peringkat_saja` | Cocok via varian nama portal: Universitas Trunodjoyo Madura |
| 76 | Universitas Udayana | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 77 | Politeknik Elektronika Negeri Surabaya | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 78 | Politeknik Manufaktur Bandung | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 79 | Politeknik Manufaktur Negeri Bangka Belitung | Baik | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 80 | Politeknik Maritim Negeri Indonesia | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 81 | Politeknik Negeri Ambon | Baik | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 82 | Politeknik Negeri Bali | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 83 | Politeknik Negeri Balikpapan | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 84 | Politeknik Negeri Bandung | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 85 | Politeknik Negeri Banjarmasin | B | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 86 | Politeknik Negeri Banyuwangi | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 87 | Politeknik Negeri Batam | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 88 | Politeknik Negeri Bengkalis | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 89 | Politeknik Negeri Cilacap | Baik | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 90 | Politeknik Negeri Fakfak | Baik | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 91 | Politeknik Negeri Indramayu | Baik | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 92 | Politeknik Negeri Jakarta | Unggul | 1286/SK/BAN-PT/Ak/PT/VII/2024 / 2029-07-02 | `terverifikasi_sk` | Sampel lama 21 Des 2026, peringkat sama dengan Portal Data 2025 |
| 93 | Politeknik Negeri Jember | — | — | `kosong` | Tidak ketemu di Portal Data 2025; buat baris kosong berpenanda |
| 94 | Politeknik Negeri Ketapang | Baik | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 95 | Politeknik Negeri Kupang | Baik | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 96 | Politeknik Negeri Lampung | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 97 | Politeknik Negeri Lhokseumawe | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 98 | Politeknik Negeri Madiun | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 99 | Politeknik Negeri Madura | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 100 | Politeknik Negeri Malang | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 101 | Politeknik Negeri Manado | B | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 102 | Politeknik Negeri Medan | — | — | `kosong` | Tidak ketemu di Portal Data 2025; buat baris kosong berpenanda |
| 103 | Politeknik Negeri Media Kreatif | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 104 | Politeknik Negeri Nunukan | Baik | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 105 | Politeknik Negeri Nusa Utara | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 106 | Politeknik Negeri Padang | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 107 | Politeknik Negeri Pontianak | B | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 108 | Politeknik Negeri Samarinda | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 109 | Politeknik Negeri Sambas | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 110 | Politeknik Negeri Semarang | A | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 111 | Politeknik Negeri Sriwijaya | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 112 | Politeknik Negeri Subang | Baik | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 113 | Politeknik Negeri Tanah Laut | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 114 | Politeknik Negeri Ujung Pandang | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 115 | Politeknik Perikanan Negeri Tual | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 116 | Politeknik Perkapalan Negeri Surabaya | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 117 | Politeknik Pertanian Negeri Kupang | — | — | `kosong` | Tidak ketemu di Portal Data 2025; buat baris kosong berpenanda |
| 118 | Politeknik Pertanian Negeri Pangkajene Kepulauan | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 119 | Politeknik Pertanian Negeri Payakumbuh | B | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 120 | Politeknik Pertanian Negeri Samarinda | — | — | `kosong` | Tidak ketemu di Portal Data 2025; buat baris kosong berpenanda |
| 121 | Universitas Islam Negeri Alauddin Makassar | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 122 | Universitas Islam Negeri Antasari Banjarmasin | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 123 | Universitas Islam Negeri Ar-Raniry Banda Aceh | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 124 | Universitas Islam Negeri Datokarama Palu | Baik Sekali | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 125 | Universitas Islam Negeri Imam Bonjol Padang | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 126 | Universitas Islam Negeri Syarif Hidayatullah Jakarta | Unggul | — | `peringkat_saja` | Cocok via varian nama portal: Universitas Islam Negeri Syarif Hidayatullah |
| 127 | Universitas Islam Negeri K.H. Abdurrahman Wahid Pekalongan | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 128 | Universitas Islam Negeri Mahmud Yunus Batusangkar | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 129 | Universitas Islam Negeri Maulana Malik Ibrahim Malang | Unggul | — | `peringkat_saja` | Cocok via varian nama portal: Universitas Islam Negeri Maulana Malik Ibrahim |
| 130 | Universitas Islam Negeri Mataram | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 131 | Universitas Islam Negeri Profesor Kiai Haji Saifuddin Zuhri Purwokerto | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 132 | Universitas Islam Negeri Raden Fatah Palembang | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 133 | Universitas Islam Negeri Raden Intan Lampung | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 134 | Universitas Islam Negeri Raden Mas Said Surakarta | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 135 | Universitas Islam Negeri Salatiga | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 136 | Universitas Islam Negeri Sjech M. Djamil Djambek Bukittinggi | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 137 | Universitas Islam Negeri Sultan Aji Muhammad Idris Samarinda | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 138 | Universitas Islam Negeri Sultan Maulana Hasanuddin Banten | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 139 | Universitas Islam Negeri Sultan Syarif Kasim Riau | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 140 | Universitas Islam Negeri Sulthan Thaha Saifuddin Jambi | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 141 | Universitas Islam Negeri Sumatera Utara | Unggul | — | `peringkat_saja` | Cocok via varian nama portal: Universitas Islam Negeri Sumatera Utara Medan |
| 142 | Universitas Islam Negeri Sunan Ampel Surabaya | Unggul | — | `peringkat_saja` | Cocok via varian nama portal: Universitas Islam Negeri Sunan Ampel |
| 143 | Universitas Islam Negeri Sunan Gunung Djati Bandung | Unggul | — | `peringkat_saja` | Cocok via varian nama portal: Universitas Islam Negeri Sunan Gunung Djati |
| 144 | Universitas Islam Negeri Sunan Kalijaga Yogyakarta | Unggul | — | `peringkat_saja` | Cocok via varian nama portal: Universitas Islam Negeri Sunan Kalijaga |
| 145 | Universitas Islam Negeri Syekh Ali Hasan Ahmad Addary Padangsidimpuan | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 146 | Universitas Islam Negeri Walisongo Semarang | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 147 | Universitas Islam Negeri Sultanah Nahrasiyah Lhokseumawe | — | — | `kosong` | Tidak ketemu di Portal Data 2025; buat baris kosong berpenanda |
| 148 | Universitas Islam Negeri Fatmawati Sukarno Bengkulu | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 149 | Universitas Islam Negeri Jurai Siwo Lampung | — | — | `kosong` | Tidak ketemu di Portal Data 2025; buat baris kosong berpenanda |
| 150 | Universitas Islam Negeri Siber Syekh Nurjati Cirebon | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 151 | Universitas Islam Negeri Sunan Kudus | — | — | `kosong` | Tidak ketemu di Portal Data 2025; buat baris kosong berpenanda |
| 152 | Universitas Islam Negeri Kiai Haji Achmad Siddiq Jember | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 153 | Universitas Islam Negeri Madura | B | — | `peringkat_saja` | Atas nama lama IAIN Madura, bisa mendahului alih status ke UIN |
| 154 | Universitas Islam Negeri Syekh Wasil Kediri | — | — | `kosong` | Tidak ketemu di Portal Data 2025; buat baris kosong berpenanda |
| 155 | Universitas Islam Negeri Sayyid Ali Rahmatullah Tulungagung | Unggul | — | `peringkat_saja` | Fallback Portal Data 2025 (TA 2024), nama cocok persis |
| 156 | Universitas Islam Negeri Kiai Ageng Muhammad Besari Ponorogo | — | — | `kosong` | Tidak ketemu di Portal Data 2025; buat baris kosong berpenanda |
| 157 | Universitas Islam Negeri Palangka Raya | — | — | `kosong` | Tidak ketemu di Portal Data 2025; buat baris kosong berpenanda |
| 158 | Universitas Islam Negeri Abdul Muthalib Sangadji Ambon | — | — | `kosong` | Tidak ketemu di Portal Data 2025; buat baris kosong berpenanda |
| 159 | Universitas Islam Negeri Palopo | — | — | `kosong` | Tidak ketemu di Portal Data 2025; buat baris kosong berpenanda |

Hitungan: `terverifikasi_sk` 4 (id 12, 25, 28, 92), `kedaluwarsa_perlu_cek` 1 (id 34), `peringkat_saja` 140, `kosong` 14 (id 4, 68, 93, 102, 117, 120, 147, 149, 151, 154, 156, 157, 158, 159). DB sekarang 145 baris; sesudah rekomendasi 159 baris. Akreditasi prodi tetap 0 baris, di luar cakupan keputusan ini.

---

## 3. Status peserta SNPMB 2027 per PTN (13 PTKIN inferensi)

Usulan skema: `universities.snpmb_2027_status TEXT` + `snpmb_2027_status_note TEXT` (provenance) — jangan pakai boolean, karena tingkat buktinya tiga: terbukti 2026 tapi asumsi 2027, inferensi, dan nanti terverifikasi 2027. Nilai sekarang:
- `peserta_2026_asumsi_lanjut` — **146 PTN, id 1-146** (76 akademik + 44 vokasi + 26 PTKIN id 121-146). Bukti: peserta SNPMB 2026 dari data daya tampung SNPMB via cekdayatampung.my.id/ptn (diambil 14 Nov 2026, agregator, bukan daftar resmi langsung); diasumsikan lanjut 2027 karena rincian akademik/vokasi tetap 76/44. **Belum terverifikasi untuk 2027** — jangan tampilkan sebagai "peserta SNBP 2027" tanpa label asumsi.
- `inferensi_ptkin_belum_terverifikasi` — **13 PTN, id 147-159** (tabel di bawah). Bukan peserta 2026; nama ini melengkapi 39 UIN pada daftar UM-PTKIN 2026. Kampusnya nyata, ikut SNPMB 2027 belum terbukti (B-01). Sinyal negatif lemah: sosialisasi PMB UIN Fatmawati Sukarno Bengkulu (id 148) hanya menyebut SPAN/UM-PTKIN/Mandiri.

13 PTKIN inferensi persis dari `source_note` berawalan "INFERENSI" di `raw/ptn159.csv` (urutan file = id `universities`):

| id PTN | PTN | Singkatan | Provinsi / kota | snpmb_2027_status |
|---:|---|---|---|---|
| 147 | Universitas Islam Negeri Sultanah Nahrasiyah Lhokseumawe | UIN Sultanah Nahrasiyah | Aceh / Lhokseumawe | `inferensi_ptkin_belum_terverifikasi` |
| 148 | Universitas Islam Negeri Fatmawati Sukarno Bengkulu | UIN Fatmawati Sukarno | Bengkulu / Bengkulu | `inferensi_ptkin_belum_terverifikasi` |
| 149 | Universitas Islam Negeri Jurai Siwo Lampung | UIN Jurai Siwo | Lampung / Metro | `inferensi_ptkin_belum_terverifikasi` |
| 150 | Universitas Islam Negeri Siber Syekh Nurjati Cirebon | UIN Siber Syekh Nurjati | Jawa Barat / Cirebon | `inferensi_ptkin_belum_terverifikasi` |
| 151 | Universitas Islam Negeri Sunan Kudus | UIN Sunan Kudus | Jawa Tengah / Kudus | `inferensi_ptkin_belum_terverifikasi` |
| 152 | Universitas Islam Negeri Kiai Haji Achmad Siddiq Jember | UIN KHAS Jember | Jawa Timur / Jember | `inferensi_ptkin_belum_terverifikasi` |
| 153 | Universitas Islam Negeri Madura | UIN Madura | Jawa Timur / Pamekasan | `inferensi_ptkin_belum_terverifikasi` |
| 154 | Universitas Islam Negeri Syekh Wasil Kediri | UIN Syekh Wasil | Jawa Timur / Kediri | `inferensi_ptkin_belum_terverifikasi` |
| 155 | Universitas Islam Negeri Sayyid Ali Rahmatullah Tulungagung | UIN Sayyid Ali Rahmatullah | Jawa Timur / Tulungagung | `inferensi_ptkin_belum_terverifikasi` |
| 156 | Universitas Islam Negeri Kiai Ageng Muhammad Besari Ponorogo | UIN Kiai Ageng Muhammad Besari | Jawa Timur / Ponorogo | `inferensi_ptkin_belum_terverifikasi` |
| 157 | Universitas Islam Negeri Palangka Raya | UIN Palangka Raya | Kalimantan Tengah / Palangka Raya | `inferensi_ptkin_belum_terverifikasi` |
| 158 | Universitas Islam Negeri Abdul Muthalib Sangadji Ambon | UIN Abdul Muthalib Sangadji | Maluku / Ambon | `inferensi_ptkin_belum_terverifikasi` |
| 159 | Universitas Islam Negeri Palopo | UIN Palopo | Sulawesi Selatan / Palopo | `inferensi_ptkin_belum_terverifikasi` |

Aturan update saat daya tampung/daftar resmi 2027 terbit (Februari 2027): flip per nama ke `terverifikasi_peserta_2027` atau `bukan_peserta_2027`; PTN/prodi yang ternyata bukan peserta jangan dihapus, cukup statusnya, supaya riwayat dan tautan tidak rusak. Sampai itu terbit, UI yang menyebut 159 PTN wajib membawa label asumsi/inferensi ini. Irisan yang perlu perhatian: 8 dari 13 PTKIN inferensi juga `kosong` akreditasinya (id 147, 149, 151, 154, 156, 157, 158, 159).

---

## 4. Normalisasi umum

| # | Temuan | Usulan aman | Baris terdampak | Jangan diubah |
|---|---|---|---:|---|
| 4.1 Slug sekolah duplikat | 1.164 slug dipakai bersama oleh 4.190 dari 40.245 sekolah (terbanyak `mas-miftahul-ulum` 68 baris); pola slug sendiri bersih, 0 slug kosong. | Slug duplikat diberi sufiks `-<npsn huruf kecil>` (NPSN unik 40.245/40.245, termasuk 6 NPSN berawalan NP); slug yang sudah unik tidak disentuh. Hasil teruji 40.245 slug unik. Tambah unique index sesudahnya. | 4.190 berubah, 36.055 tetap | Jangan sufiks kab/kota: pemetaan kab/kota sedang salah 5.321 baris (A-01) dan nama daerah tidak menjamin unik. Jangan regenerasi semua slug, URL lama yang sudah unik harus stabil. |
| 4.2 Slug prodi NULL | `slug` kosong 6.608/6.608 prodi; nama prodi saja tidak unik (1.319 nama untuk 6.608 baris). | Generate `<slug PTN>-<slug nama prodi>-<jenjang huruf kecil>` dari slug PTN existing (159 unik) + nama + degree. Teruji 6.608/6.608 unik, panjang maks 121 karakter. | 6.608 terisi | Jangan pakai nama+jenjang saja (579 slug duplikat, 5.779 baris). Slug adalah kunci tampilan, bukan identitas resmi; jangan turunkan dari kode PDDikti seolah kode SNPMB (A-08). |
| 4.3 is_portfolio | `is_portfolio=0` untuk semua 6.608 prodi, padahal kelompok 1 Seni 81 baris + 49 Keolahragaan 25 baris = 106 (A-07). | Set `is_portfolio=1` untuk 106 baris kelompok 1 dan 49 (S1/D4/D3, tidak ada profesi di kedua kelompok). Tandai sebagai turunan kelompok, verifikasi ulang ke daftar portofolio resmi SNPMB saat terbit. | 106 jadi 1, 6.502 tetap 0 | Jangan diam-diam tambahkan 74 prodi Desain (25) dan 65 Pendidikan seni/olahraga (di kelompok 32): keduanya keputusan kebijakan terpisah, belum ada bukti di berkas mentah bahwa portofolio SNBP mencakupnya. |
| 4.4 Trunojoyo vs Trunodjoyo | DB dan `ptn159.csv` memakai Universitas Trunojoyo Madura (id 75, slug `universitas-trunojoyo-madura`); XLSX Portal Data (prodi dan akreditasi) memakai ejaan lama Trunodjoyo. | Pertahankan Trunojoyo sebagai nama kanonik DB; catat Trunodjoyo sebagai alias pencocokan sumber Portal Data (30 baris prodi `university_name` di raw + 1 match_note akreditasi) supaya impor berikutnya tidak gagal cocok atau membuat PTN ganda. | 0 nama DB berubah; 1 alias dicatat | Jangan ubah berkas raw (provenance), jangan ganti nama DB mengikuti XLSX. Pola sama untuk varian portal lain (Halu Oleo, UMRAH, Sembilanbelas November, UIN tanpa sufiks kota): alias, bukan rename. |
| 4.5 Bentuk asli 411 sekolah | DB `form=lainnya` 411 baris; mentah `raw/schools_pdss.csv` menyimpan bentuk aslinya: SMTK 154, SPK SMA 134, SMAK 75, SMAg.K 48. MAK 9 sudah benar di DB. | Pulihkan dari mentah join NPSN (terbukti 40.245/40.245 NPSN ketemu, 0 nama beda, satu-satunya selisih form adalah 411 baris ini). Perluas enum `form` dengan 4 nilai itu, atau tambah kolom `form_raw` bila enum tidak boleh berubah. | 411 baris form terisi asli | Jangan paksa petakan SMTK/SPK SMA/SMAK/SMAg.K ke SMA/MA: bentuk sekolah berkaitan kuota dan akreditasi, penggabungan mengarang kesetaraan. `lainnya` hanya untuk yang benar-benar tidak diketahui. |
| 4.6 Kapitalisasi dan spasi nama | Sekolah: 37.007 nama semua kapital apa adanya dari sumber, 326 nama berspasi ganda. Prodi: 21 nama berspasi ganda, 4 semua kapital (id 362, 3979, 3987, 4025), 1 awal huruf kecil (`teknika`, id 4445). 865 nama sekolah mengandung backtick (mis. ejaan Al-Qur`an), 6 NPSN berawalan NP. | Kolom `name` jangan disentuh. Tambah kolom tampilan/pencarian ternormalisasi (`display_name`/`search_key`): spasi ganda dirapikan (326 sekolah + 21 prodi), kapitalisasi tampilan diatur di lapisan UI dengan kamus akronim. Slugify dari bentuk ternormalisasi. | 347 baris terrapikan di kolom turunan; 0 nama asli berubah | Jangan title-case massal nama resmi: akronim (SMAN, MAS, SPK) dan ejaan khas akan rusak dan tidak bisa dibalik. Jangan seragamkan varian ejaan prodi di `name` (10 ejaan Ilmu Al-Quran dan Tafsir, Hadis/Hadist, syariah/mazhab): itu nama resmi per PTN, penyeragaman hanya untuk kunci pencarian. NPSN NPxxxx dan backtick apa adanya dari sumber (B-08). |
| 4.7 Provenance kode dan waktu (A-08) | `study_programs.code` adalah kode PDDikti (958 kode 5-6 digit) tapi komentar skema menyebut kode SNPMB; `accreditations.fetched_at` adalah waktu rakit, bukan waktu ambil. | Perbaiki komentar/dokumentasi skema: code = kode PDDikti. `fetched_at` baris fallback jangan ditampilkan sebagai waktu pengambilan; baris kosong baru (bagian 2) fetched_at NULL. | 0 data berubah; dokumentasi saja | Jangan tampilkan kode PDDikti sebagai kode pilihan SNPMB ke pengguna. |

Urutan penerapan yang aman: (1) kolom status akreditasi + 14 baris kosong, (2) kolom status PTN 2027, (3) 14 pemetaan prodi + note, (4) is_portfolio 106, (5) slug prodi, (6) slug sekolah duplikat + unique index, (7) bentuk asli 411 sekolah, (8) kolom display/search ternormalisasi. Semua bisa dari berkas mentah existing, tanpa scraping ulang; yang menunggu sumber resmi hanya verifikasi BAN-PT (C-01/C-02) dan daftar peserta 2027 (B-01).

Batas analisis: keputusan pemetaan berbasis nama+kode PDDikti di berkas mentah, bukan kurikulum resmi per prodi dan bukan daftar mapel pendukung resmi per prodi dari SNPMB; akreditasi tidak dicek ke direktori BAN-PT (tidak terjangkau dari VM); status PTN 2027 menunggu daya tampung Februari 2027.
