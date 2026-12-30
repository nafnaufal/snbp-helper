# Batch 01 — Pengumpulan UKT resmi PTN (fetched_at 2026-12-30)

Sumber hanya situs/dokumen resmi PTN. Agregator hanya dipakai sebagai petunjuk lokasi sumber resmi, angkanya tidak diambil.

## Ringkasan

| id | PTN | Status | Baris ukt.csv | Prodi terpadan | Sisa |
|---|---|---|---|---|---|
| 28 | Universitas Indonesia | berhasil | 758 | 80 | 0 |
| 8 | Institut Pertanian Bogor | gagal | 0 | 0 | 0 |
| 1 | ISBI Aceh | gagal | 0 | 0 | 0 |
| 2 | ISBI Bandung | berhasil | 104 | 13 | 0 |
| 3 | ISBI Tanah Papua | gagal | 0 | 0 | 0 |
| 4 | ISI Bali | gagal | 0 | 0 | 0 |
| 5 | ISI Padang Panjang | berhasil | 176 | 22 | 0 |
| 6 | ISI Surakarta | berhasil | 168 | 21 | 24 baris (3 prodi) |
| 7 | ISI Yogyakarta | berhasil | 192 | 24 | 0 |
| 9 | IT BJ Habibie | gagal | 0 | 0 | 0 |

Total ukt.csv 1.398 baris, sisa.csv 24 baris.

## Per PTN

### 28 — Universitas Indonesia — berhasil
- Sumber: https://feb.ui.ac.id/uploads/2026/07/Sarjana-Reguler-dan-Vokasi.pdf
- Dokumen: Keputusan Rektor Universitas Indonesia Nomor 297/SK/R/UI/2026 (16 Maret 2026), lampiran tarif UKT Program Sarjana (65 prodi, UKT 1–11) dan Program Pendidikan Vokasi (15 prodi D3/D4, UKT 1–9).
- Tahun/jalur: TA 2026/2027, SNBP/SNBT.
- Hasil: 758 baris, 80 prodi terpadan dari 89 prodi DB. Tanda "-" di sumber (golongan tidak tersedia) tidak ditranskripsi.
- Belum tercakup: 9 prodi profesi di DB (Fisikawan Medik, Pendidikan Profesi Insinyur, Pendidikan Profesi Psikologi, Profesi Akuntan, Profesi Apoteker, Profesi Arsitek, Profesi Dokter, Profesi Dokter Gigi, Profesi Ners) tidak ada di SK ini (SK hanya Sarjana + Vokasi).
- Padanan nama: Kedokteran Gigi→Pendidikan Dokter Gigi, Ilmu Ekonomi Islam→Ekonomi Islam, Kesejahteraan Sosial→Ilmu Kesejahteraan Sosial, Kecerdasan Artifisal (ejaan sumber)→Kecerdasan Artifisial, Sarjana Terapan X→X (D4).

### 8 — Institut Pertanian Bogor — gagal
- Sumber resmi yang dituju: https://admisi.ipb.ac.id/biaya-pendidikan-ipb/ (laman Biaya Pendidikan Admisi IPB; indeks pencarian menunjukkan tabel "Tarif UKT Program Sarjana/Sarjana Terapan Jalur SNBP, SNBT, dan Seleksi Mandiri Tahun 2026").
- Alasan gagal persis: laman tidak terjangkau dari VM ini — unduhan langsung gagal koneksi (curl http_code 000, 0 byte) dan pengambilan teks halaman juga gagal tanpa status HTTP sumber. Pencarian dokumen resmi alternatif (SK rektor/PDF di ipb.ac.id) tidak menemukan tabel tarif UKT sarjana/vokasi; yang ditemukan hanya SK biaya pascasarjana dan dokumen lama. Angka agregator tidak diambil.
- Tindak lanjut yang disarankan: ambil laman admisi tersebut dari jaringan/browser lain, lalu transkripsi tabel Tahun 2026 (jalur SNBP/SNBT/Mandiri; label tahun sumber "Tahun 2026" tanpa TA eksplisit).

### 1 — ISBI Aceh — gagal
- Alasan gagal persis: host resmi memblokir akses — https://isbiaceh.ac.id/ dan https://pmb.isbiaceh.ac.id/ sama-sama mengembalikan HTTP 403 untuk unduhan langsung, sehingga berhenti untuk host tersebut sesuai aturan. Petunjuk agregator menyebut ada laman "Biaya Pendidikan - Uang Kuliah Tunggal (UKT)" di isbiaceh.ac.id (diperbarui 9 Juli 2026) berisi tabel kelompok UKT, tetapi isinya tidak bisa diverifikasi dari sumber resmi, jadi angka tidak diambil.
- Tindak lanjut: buka laman UKT isbiaceh.ac.id dari browser/jaringan yang tidak terblokir.

### 2 — ISBI Bandung — berhasil
- Sumber: https://isbi.ac.id/ukt-isbi-bandung-tahun-akademik-2026-2027/ (tabel gambar ukt.1.jpeg, ukt.2.jpeg, ukt.3.jpeg per fakultas).
- Tahun/jalur: TA 2026/2027, jalur tidak dibedakan sumber (TIDAK_DIBEDAKAN_SUMBER), kelompok I–VIII.
- Hasil: 104 baris, 13/13 prodi DB terpadan. Kriya (Desain Produk Budaya) S1 dipadankan ke Kriya S1.

### 3 — ISBI Tanah Papua — gagal
- Sumber resmi dicek: https://isbi-tanahpapua.ac.id/?page=halaman&slug=biaya-pendidikan
- Alasan gagal persis: laman Biaya Pendidikan resmi hanya berisi judul "UKT" dan info KIP Kuliah 2026, tanpa tabel/nominal UKT. Pencarian situs resmi dan web tidak menemukan dokumen tarif UKT resmi yang bisa dibuka publik.

### 4 — ISI Bali — gagal
- Alasan gagal persis: tabel tarif per prodi tidak ditemukan di halaman terbuka resmi. Pengumuman resmi isibali.ac.id merujuk Peraturan Rektor Nomor 12 Tahun 2024 tentang Besaran Tarif dan Tata Cara Penetapan Kelompok UKT dan IPI, tetapi dokumen peraturan itu sendiri tidak ditemukan terpublikasi (pencarian site:isibali.ac.id dan judul peraturan hanya menghasilkan pengumuman/laporan yang merujuknya). Penetapan UKT mahasiswa baru dilakukan lewat aplikasi Nata Mahardika (login), tidak dibypass. Angka agregator tidak diambil.

### 5 — ISI Padang Panjang — berhasil
- Sumber: https://ppid.isi-padangpanjang.ac.id/wp-content/uploads/2025/03/Peraturan-Rektor-tentang-Biaya-Pendidikan-Program-Sarjana-Terapan-Sarjana-Magister-dan-Doktor-1.pdf (tautan dari https://ppid.isi-padangpanjang.ac.id/peraturan-rektor-isi-padangpanjang/)
- Dokumen: Peraturan Rektor Nomor 303/IT7/KPT/2025 tentang Biaya Pendidikan Program Sarjana Terapan, Sarjana, Magister dan Doktor (27 Februari 2025), Lampiran I UKT jalur SNBP dan SNBT, berlaku mulai TA 2025/2026.
- Tahun/jalur: TA 2025/2026, SNBP/SNBT, kelompok I–VIII (seragam Rp500.000–Rp7.000.000 untuk semua prodi).
- Hasil: 176 baris, 22/22 prodi DB terpadan. Jalur Mandiri (Lampiran II) kelompok III–VIII nominal sama + IPI sekali bayar per prodi; besaran IPI dicatat di kolom note, bukan baris terpisah.
- Catatan: PDF hasil scan; nomor peraturan terbaca 303/IT7/KPT/2025 di Lampiran III dan dirujuk SK-SK resmi lain dengan nomor yang sama.

### 6 — ISI Surakarta — berhasil
- Sumber: https://spmb.isi-ska.ac.id/biaya-pendidikan
- Tahun/jalur: tahun akademik tidak dinyatakan di laman (academic_year kosong, year_basis=tidak_terbukti); jalur SNBP, SNBT, dan Seleksi Mandiri (pathway SNBP/SNBT, also_applies_to Seleksi Mandiri), UKT 1–8.
- Hasil: 168 baris, 21/21 prodi DB terpadan.
- Sisa: 24 baris (3 prodi × 8 golongan) — Teater, Film dan Televisi, dan Desain Interior "ISBI Sulawesi Selatan" tercantum di tabel yang sama tetapi bukan prodi DB ISI Surakarta; UKT 4–8 tertulis 0 di sumber (ditranskripsi apa adanya di sisa.csv).

### 7 — ISI Yogyakarta — berhasil
- Sumber: https://pmb.isi.ac.id/ukt-mahasiswa/ (gambar tabel ukt-tt.jpg "Uang Kuliah Tunggal (UKT) ISI Yogyakarta Tahun Akademik 2024/2025", berdasarkan Peraturan Rektor No. 4 Tahun 2024).
- Tahun/jalur: TA 2024/2025, jalur tidak dibedakan sumber (TIDAK_DIBEDAKAN_SUMBER), kelompok I–VIII. Ini tabel resmi terbaru yang bisa diakses: Panduan PMB Jalur Mandiri 2025 resmi masih merujuk tarif TA 2024/2025 yang sama; pengumuman registrasi 2025/2026 dan 2026/2027 hanya mengarahkan ke sistem lihat UKT per mahasiswa (login), tanpa tabel publik lebih baru.
- Hasil: 192 baris, 24 prodi terpadan dari 26 prodi DB. Belum tercakup: Animasi D3 dan Batik dan Fashion D3 (tidak ada di tabel sumber).

### 9 — Institut Teknologi Bacharuddin Jusuf Habibie — gagal
- Sumber resmi dicek: https://spmb.ith.ac.id/faq/umum
- Alasan gagal persis: laman resmi hanya memberi kisaran per rentang kelompok (Kelompok 1–2 Rp500.000–Rp1.000.000; 3–4 Rp2.500.000–Rp5.000.000; 5–6 Rp6.000.000–Rp8.000.000; 7–8 Rp8.500.000–Rp12.000.000 per semester), tanpa nominal pasti per golongan dan tanpa rincian per prodi, sehingga tidak bisa ditranskripsi sebagai amount per golongan. Pencarian peraturan rektor/tabel tarif resmi di ith.ac.id tidak menemukan dokumen tarif.

## Verifikasi
- Duplikat (study_program_id, academic_year, pathway, group_no): 0.
- Nominal turun saat golongan naik: tidak ada di ukt.csv. Anomali hanya di sisa.csv ISI Surakarta (UKT 4–8 = 0 untuk 3 prodi ISBI Sulawesi Selatan, apa adanya dari sumber).
- Sampel 3 angka per PTN berhasil dicek ulang ke sumber dan cocok: UI Pendidikan Dokter gol.11 Rp20.000.000, Geografi gol.9 Rp14.600.000, Sastra Arab gol.8 Rp8.300.000; ISBI Bandung Tari Sunda gol.6 Rp3.500.000, DKV gol.8 Rp7.500.000, Antropologi Budaya gol.3 Rp1.500.000; ISI Padang Panjang Seni Tari gol.1 Rp500.000, Desain Mode gol.5 Rp4.000.000, Kewirausahaan gol.8 Rp7.000.000; ISI Surakarta Film dan Televisi gol.3 Rp2.750.000, Teater gol.8 Rp4.750.000, Animasi gol.8 Rp5.250.000; ISI Yogyakarta Konservasi Seni gol.4 Rp3.250.000, Seni Karawitan gol.3 Rp1.600.000, Desain Produk gol.3 Rp2.600.000.
- IPI: tidak ada kolom IPI terisi; satu-satunya besaran IPI per prodi yang ditemukan (ISI Padang Panjang jalur Mandiri) dicatat di note karena baris yang ditranskripsi adalah jalur SNBP/SNBT.
