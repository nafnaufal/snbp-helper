# Batch 13 UKT resmi vokasi — status

Tanggal ambil semua baris: 2026-12-30. Hanya sumber resmi PTN; agregator hanya petunjuk, nominalnya tidak ditranskripsi.
Rentang yang dicari: TA 2026/2027, lalu TA 2025/2026. Satu tabel resmi tanpa tahun (POLITALA) tetap dicatat dengan `academic_year` kosong dan `year_basis=tidak_terbukti`, tidak diklaim sebagai TA tertentu.
HTTP 403 ditemui pada wp-json polipangkep.ac.id; pencarian di situs itu dihentikan, tanpa bypass. Tidak ada 429.

## Ringkasan cakupan

- Total prodi sumber (113–120): 142.
- Terpetakan ke `ukt.csv`: 24 prodi, 174 baris tarif.
- Masuk `sisa.csv`: 118 prodi.
- 24 + 118 = 142, tanpa tumpang tindih, hilang, atau asing (terverifikasi terhadap `prodi/113.csv`–`120.csv`).

| PTN | Prodi | Terpetakan | Baris ukt.csv | Sisa | Jalur/tahun |
|---|---:|---:|---:|---:|---|
| 113 Politeknik Negeri Tanah Laut (POLITALA) | 10 | 10 | 62 | 0 | TIDAK_DIBEDAKAN_SUMBER, tahun tidak dinyatakan, D3 golongan 1–5 / D4 golongan 1–7 |
| 114 Politeknik Negeri Ujung Pandang (PNUP) | 40 | 0 | 0 | 40 | — |
| 115 Politeknik Perikanan Negeri Tual (POLIKANT) | 10 | 0 | 0 | 10 | — |
| 116 Politeknik Perkapalan Negeri Surabaya (PPNS) | 16 | 0 | 0 | 16 | — |
| 117 Politeknik Pertanian Negeri Kupang (POLITANI Kupang) | 15 | 0 | 0 | 15 | — |
| 118 Politeknik Pertanian Negeri Pangkajene Kepulauan (POLITANI Pangkep) | 20 | 0 | 0 | 20 | — |
| 119 Politeknik Pertanian Negeri Payakumbuh (POLITANI Payakumbuh) | 17 | 14 | 112 | 3 | TIDAK_DIBEDAKAN_SUMBER, TA 2026/2027, UKT 1–8 |
| 120 Politeknik Pertanian Negeri Samarinda (POLITANI Samarinda) | 14 | 0 | 0 | 14 | — |

## Sumber dan catatan padanan per PTN

### 113 POLITALA — lengkap, tabel resmi tanpa tahun/jalur
- Sumber: https://politala.ac.id/biaya-pendidikan/ (laman Biaya Pendidikan resmi).
- Tabel per jenjang, bukan per prodi: D3 Rp500.000 / 1.000.000 / 1.250.000 / 1.500.000 / 1.750.000 (5 baris); D4 Rp500.000 / 1.000.000 / 1.500.000 / 2.000.000 / 2.500.000 / 3.000.000 / 3.500.000 (7 baris). Nomor golongan mengikuti urutan baris karena tabel tidak berlabel nomor.
- Laman tidak menyatakan tahun akademik maupun jalur, jadi `academic_year` kosong, `year_basis=tidak_terbukti`, `pathway=TIDAK_DIBEDAKAN_SUMBER`. Pengumuman SNBP/SNBT/Mandiri 2026 mengarahkan nominal per peserta ke akun SINEMA, jadi tabel ini tidak diklaim TA 2026/2027.
- Laman menyatakan tidak ada pungutan tambahan di luar UKT; IPI tidak disebut (`ipi_status=TIDAK_DISEBUT_SUMBER`).

### 114 PNUP — sisa 40
- Pengumuman resmi Seleksi Mandiri TA 2026/2027 (pmb.poliupg.ac.id) hanya menyatakan UKT berkisar Rp5.000.000–Rp7.500.000 per semester sesuai kemampuan ekonomi dan IPI Rp7.500.000 sekali bayar (maksimal 3 kali angsuran); tidak ada rincian golongan/prodi, jadi kisaran tidak dipecah menjadi golongan.
- SNBT TA 2026/2027: besaran UKT dilihat lewat akun peserta (Pengumuman No. 1440/DST/PL10.10.1/DV.01.17/2026 dirujuk laman resmi). SNBP/SNBT TA 2025/2026 juga diarahkan ke akun SIAKAD. Tabel tarif per golongan resmi tidak ditemukan.

### 115 POLIKANT — sisa 10
- Laman resmi Informasi PMB TA 2026/2027 (polikant.ac.id) dan pengumuman hasil/registrasi ulang SNBT 2026 hanya memuat jalur, jadwal, dan pendaftaran ulang daring; tabel nominal UKT per prodi/golongan TA 2026/2027 maupun 2025/2026 tidak ditemukan.

### 116 PPNS — sisa 16
- Pengumuman SNBP 2026 (No. 527/DST/PL19/DT.00.00/2026) dan SNBT 2026 (No. 1093/DST/PL19/DT.00.00/2026) mengarahkan besaran UKT ke akun camaba di pmb.ppns.ac.id.
- Laman SM-PPNS 2026 menyatakan UKT tiap semester dikenakan tarif kelompok 5 dan IPI wajib lunas saat daftar ulang, tanpa nominal kelompok 5/IPI per prodi. Laman SR-PPNS menyatakan UKT sesuai golongan yang ditetapkan dan tanpa IPI, juga tanpa nominal.
- Tabel biaya resmi yang terindeks adalah TA 2024/2025, di luar rentang yang diminta, jadi tidak dimasukkan.

### 117 POLITANI Kupang — sisa 15
- Pengumuman SNBP TA 2026/2027 (politanikoe.ac.id, 31 Maret 2026) memuat jadwal pendaftaran ulang dan pembayaran UKT tanpa tabel nominal; pengumuman SNBT TA 2025/2026 mengarahkan nilai UKT ke aplikasi PMB dengan akun peserta.
- Tabel tarif per prodi/golongan resmi TA 2026/2027 maupun 2025/2026 tidak ditemukan sebagai teks/gambar resmi yang dapat ditranskripsi.

### 118 POLITANI Pangkep — sisa 20 (403)
- Pengumuman resmi daftar ulang SNBP TA 2026/2027 (No. 002/DST/PL22.1/DT.01.02/2026, polipangkep.ac.id) menyatakan pembayaran UKT per kode BRIVA masing-masing peserta (terlampir per peserta), tanpa tabel tarif per golongan.
- Laman PMB resmi per prodi menyatakan rincian biaya kuliah tersedia di brosur kampus; brosur/tabel resmi itu tidak berhasil diperoleh dari situs resmi. Akses wp-json polipangkep.ac.id mengembalikan HTTP 403, pencarian di situs itu dihentikan tanpa bypass. Nominal dari agregator tidak ditranskripsi.

### 119 POLITANI Payakumbuh — 14 terpetakan, 3 sisa
- Sumber: https://infopmb.ppnp.ac.id/2026/04/27/daftar-uang-kuliah-tunggal-ukt-politeknik-pertanian-negeri-payakumbuh/
  (Daftar UKT berdasarkan SK Direktur No. 0634/PL25/KPT/2026 tanggal 13 April 2026, acuan registrasi mahasiswa baru TA 2026/2027; tabel gambar resmi UKT 1–8 dibaca langsung).
- Jalur tidak dibedakan pada tabel, jadi `pathway=TIDAK_DIBEDAKAN_SUMBER`. IPI tidak disebut.
- Pola tarif: D3 standar (Agribisnis, Budi Daya Tanaman Hortikultura, Tata Air Pertanian, Teknologi Mekanisasi Pertanian, Teknologi Pangan) Rp500.000–3.500.000; Paramedik Veteriner Rp500.000–4.000.000; D4 Pengelolaan Agribisnis/Pengelolaan Perkebunan Rp500.000–3.750.000 (golongan 6 Rp3.000.000); D4 lain terpetakan Rp500.000–4.000.000 (golongan 5 Rp2.250.000, golongan 6 Rp3.500.000).
- Sisa 3 prodi tidak tercantum pada tabel: Budi Daya Ternak (D3), Budidaya Tanaman Pangan (D3), Budidaya Tanaman Perkebunan (D3). Tabel juga memuat D2 Operasionalisasi Kafe dan Patiseri, D4 Sains Data Terapan, dan S2 Ketahanan Pangan yang tidak ada di `prodi/119.csv`, tidak dimasukkan.

### 120 POLITANI Samarinda — sisa 14
- Pengumuman daftar ulang 2026 mengarahkan penetapan UKT ke akun pendaftar; tabel nominal per prodi/golongan resmi TA 2026/2027 maupun 2025/2026 tidak ditemukan. Biaya perlengkapan/asuransi mahasiswa baru bukan UKT/IPI, tidak dimasukkan.

## Verifikasi

- Header `ukt.csv` persis kolom yang diminta; `sisa.csv` sama + `alasan_sisa` di akhir.
- Cakupan: 24 prodi unik di `ukt.csv` + 118 di `sisa.csv` = 142 prodi sumber; tumpang tindih 0, hilang 0, asing 0.
- Duplikat baris persis 0; duplikat kunci (study_program_id, academic_year, pathway, group_no) 0.
- `group_kind` semua `golongan`; golongan lengkap berurutan mulai 1 dan nominal naik monoton ketat untuk semua 24 prodi terpetakan.
- `fetched_at` semua `2026-12-30`; `pathway` semua `TIDAK_DIBEDAKAN_SUMBER`; `academic_year` hanya `2026/2027` (Payakumbuh) atau kosong (POLITALA, tahun tidak dinyatakan sumber).
- Sampel cek ulang ke sumber resmi (3): POLITALA Teknologi Informasi D3 golongan 1–5 = 500.000/1.000.000/1.250.000/1.500.000/1.750.000; POLITALA Teknologi Pakan Ternak D4 golongan 1–7 = 500.000 s.d. 3.500.000; Payakumbuh Paramedik Veteriner UKT 1–8 = 500.000/1.000.000/1.500.000/2.000.000/2.500.000/3.000.000/3.500.000/4.000.000.
- Keterbatasan utama: PNUP hanya kisaran mandiri tanpa golongan; PPNS kelompok 5 mandiri tanpa nominal; POLIKANT/Kupang/Samarinda nominal per akun peserta; Pangkep brosur resmi tidak terperoleh dan situsnya 403 pada wp-json; POLITALA tabel resmi tanpa tahun/jalur.
