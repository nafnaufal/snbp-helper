# Audit triple-check database SNBP, 27 Desember 2026

Database diaudit read-only, tidak diubah. Tiga lapis: (1) integritas internal,
(2) rekonsiliasi ke berkas mentah dan provenance, (3) sampel manual ke sumber
asli (10 PTN, 20 prodi, 20 sekolah, 10 UKT, 10 persebaran, 10 mapel pendukung,
45/45 agregat, 15 akreditasi). Detail per lapis di `audit-parts/`.

## Vonis keseluruhan

Transkripsi angka dari sumber pada dasarnya bersih: sampel UKT 10/10 persis,
prodi 20/20 persis XLSX, agregat 45/45 cocok PDF resmi, mapel lampiran 8/8
persis PDF, FK bersih, duplikat kunci unik nol, 18 CSV tabel identik DB.
Yang salah adalah **perakitan dan penafsiran**, bukan penyalinan: 4 temuan
kritis salah-terbukti, semuanya bisa diperbaiki dari berkas mentah yang sudah
ada tanpa scraping ulang, kecuali yang menunggu sumber resmi terbit.

## Vonis per dataset

| Dataset | Vonis | Alasan singkat |
|---|---|---|
| Wilayah 38/514 | Terverifikasi | Lengkap; tapi pemetaan sekolah ke kab/kota salah 5.321 (A-01) |
| 159 PTN | Ambigu | 146 asumsi lanjut + 13 PTKIN inferensi, daftar resmi 2027 belum terbit |
| Prodi 6.608 | Terverifikasi sbg prodi aktif | Persis XLSX Portal Data; bukan penawaran SNBP, 334 profesi ikut |
| Kelompok + mapel 59/456 | Terverifikasi, 118 ambigu | Lampiran persis PDF; 118 baris SMK interpretasi Diktum KETIGA |
| Sekolah 40.245 | Salah sebagian | Nama/NPSN/status persis sumber; kab/kota 13,2% salah, bentuk asli 411 hilang di DB |
| Akreditasi 145 | Belum terverifikasi | Peringkat fallback Portal Data, XLSX mentahnya tidak disimpan, tanpa SK/kedaluwarsa, 14 kosong, Unila lewat |
| Agregat 45 | Terverifikasi, 9 ambigu | Cocok PDF pilihan; antar dokumen resmi selisih, dimensi tumpang tindih |
| Persebaran 432 | Salah sebagian | 1 dari 10 sampel salah angka; total/rincian dobel hitung; parsial bias |
| UKT 6.005 | Terverifikasi sampel | Nominal persis; cakupan 10 PTN, tahun/jalur campur, 1.088 tak masuk |
| Syarat khusus 105 | Salah sebagian | 43 nama prodi hilang saat rakit, jalur tidak tersimpan |
| Jadwal/dokumen 17/3 | Terverifikasi | Dicek ulang snpmb.id 27 Des, tanggal sama persis |
| search_index | Salah | Prodi 0 dari 6.608 tidak terindeks |

## Salah terbukti

| # | Keparahan | Temuan | Bukti |
|---|---|---|---|
| A-01 | Kritis | 5.321 sekolah (13,2%) masuk kota senama, bukan kabupatennya | 25 kabupaten berisi 0 sekolah di DB; Kota Bogor 940 vs mentah 180, Kab. Bogor 760 hilang. Sebab: normalisasi membuang awalan kab./kota di assemble.py |
| A-02 | Kritis | search_index basi, prodi tidak terindeks | FTS 40.463 baris, entity study_program 0 dari 6.608 |
| A-03 | Kritis | Persebaran dobel hitung | 32 baris rincian per PTN ber-coverage complete sama seperti total, 6 di antaranya university_id NULL; jumlah semua baris 15.043 vs total benar 14.695 |
| A-04 | Kritis | Syarat khusus kehilangan 43 nama prodi + jalur | 55/105 tanpa study_program_id, 43 di antaranya per prodi di mentah; 43 baris Mandiri + 8 SNBT tanpa label jalur |
| A-05 | Sedang | SMAN 101 Jakarta diterima tercatat 10, sumbernya 18 | Dihitung dari daftar di halaman sumber; 1 dari 10 sampel persebaran |
| A-06 | Sedang | Laporan persebaran 2026 menyebut 295 sekolah, DB 294 | 1 baris tanpa school_id dilewati saat rakit |
| A-07 | Ringan | Slug sekolah duplikat 1.164 slug/4.190 baris; slug prodi NULL semua; is_portfolio 0 semua padahal 106 prodi seni/olahraga | Hitungan DB |
| A-08 | Ringan | code prodi adalah kode PDDikti, komentar skema bilang kode SNPMB; fetched_at = waktu rakit, bukan waktu ambil | 958 kode 5-6 digit; provenance waktu menyesatkan |

## Ambigu

| # | Keparahan | Temuan |
|---|---|---|
| B-01 | Tinggi | 13 PTKIN inferensi: kampusnya nyata, ikut SNPMB 2027 belum terbukti. Sinyal negatif lemah: sosialisasi PMB UIN Fatmawati Sukarno Bengkulu hanya menyebut SPAN/UM-PTKIN/Mandiri |
| B-02 | Sedang | 118 baris mapel SMK adalah Diktum KETIGA umum diterapkan per kelompok, bukan lampiran. Note jujur, keputusan desain |
| B-03 | Sedang | 108 prodi tak terpetakan kelompok, alasannya konsisten: 92 studi keagamaan Islam (tidak ada kelompok agama di Kepmen), sisanya kecantikan/Fisikawan Medik/Teknika. Bukan salah, tapi mapel pendukungnya kosong |
| B-04 | Sedang | Pemetaan kelompok berbasis nama: Pendidikan menampung 1.419 prodi (21,5%) karena aturan Pendidikan X mengalahkan subjek; 4 kelompok kosong; kasus batas Teknik Geologi, Perbankan Keuangan Digital, profesi |
| B-05 | Sedang | Agregat antar dokumen resmi selisih: daya tampung akademik 2026 beda 28, pendaftar KIP akademik 2026 beda 11.524, KIP diterima 2025 beda 2.502, total diterima 2024 beda 405 (156.434 vs 156.029). Dimensi tumpang tindih, menjumlah sembarang dimensi dobel |
| B-06 | Sedang | UKT tahun ajaran campur 2024/2025 s.d. 2026/2027 dan format 2026; jalur SNBP/SNBT gabungan, UNS hanya Mandiri, UB Mandiri hanya golongan 4-8, UI tinggal 1 prodi, IPI rentang menyembunyikan angka per prodi, baris Mandiri UI memakai nominal tabel SNBP/SNBT |
| B-07 | Sedang | Persebaran partial 25 baris sebagian campuran SNBT/Poltekkes/golden ticket, top_list_only 190; tabel sumber top-40 Jakarta memuat SMAN 34 dua kali |
| B-08 | Ringan | Ejaan Trunojoyo vs Trunodjoyo antar sumber; kota Polban DB benar, XLSX Portal salah; 6 NPSN berawalan NP apa adanya dari sumber; 411 sekolah bentuk SMTK/SPK/SMAK/SMAg.K jadi lainnya di DB, bentuk asli hanya di mentah; 13 sekolah luar negeri tanpa wilayah, konsisten |

## Belum terverifikasi

| # | Keparahan | Temuan |
|---|---|---|
| C-01 | Tinggi | Akreditasi: 140/145 tanpa nomor SK dan kedaluwarsa, XLSX akreditasi Portal Data tidak disimpan di raw sehingga rantai audit putus, akreditasi prodi 0, celah LAM belum terukur. BAN-PT menolak koneksi VM, tidak di-bypass |
| C-02 | Tinggi | Unila di DB kedaluwarsa 21 Des 2026, sudah lewat. Cuplikan direktori BAN-PT menunjukkan SK baru Unggul s.d. 22 Des 2027, terindikasi kuat belum terverifikasi langsung; tanggal lama konflik 21 vs 26 Des antar situs resmi |
| C-03 | Sedang | 14 PTN akreditasi kosong, bukan hanya UIN baru: termasuk Universitas Syiah Kuala dan ISI Bali |
| C-04 | Sedang | Daftar 159 PTN dan prodi peserta SNBP 2027 menunggu daya tampung Februari; 1.088 baris UKT tak cocok nama prodi (Unhas alias Inggris 507, ITB per fakultas 21, dst) menunggu pencocokan alias |
| C-05 | Ringan | Nomor Kepmendagri wilayah persis, kelengkapan daftar unduhan SNPMB, raw_hash dokumen kosong, 5 scrape_runs rows NULL |

## Yang terbukti bersih

Integrity check ok, foreign key 0 pelanggaran, duplikat kunci unik nol semua
tabel, 18 CSV identik DB per baris, XLSX ke prodi persis (34.711 ke 6.608,
per PTN nol selisih), UKT mentah 7.093 = 6.005 DB + 1.088 tak cocok, agregat
dan mapel persis mentah, aritmetika agregat internal bersih, angka laporan
hampir semua cocok DB. Sampel manual 65 baris PTN/prodi/UKT/mapel/akreditasi
tanpa kesalahan transkripsi nominal atau nama.

## Rekomendasi perbaikan, urut dampak

1. Perbaiki pemetaan kab/kota sekolah dari CSV mentah, kunci memuat kind (A-01). Tanpa scraping ulang.
2. Indeks ulang search_index termasuk 6.608 prodi (A-02).
3. Beri penanda struktural total/rincian persebaran + isi university_id 6 rincian PTKIN; koreksi SMAN 101 Jakarta (A-03, A-05).
4. Pulihkan 43 nama prodi syarat khusus dari mentah + tambah kolom pathway (A-04).
5. Simpan XLSX akreditasi Portal Data ke raw; ambil SK/kedaluwarsa BAN-PT dari browser IP Indonesia, mulai Unila (C-01, C-02).
6. Saring 334 profesi dari daftar pilihan SNBP; isi is_portfolio dari kelompok seni/olahraga (A-07, B-04).
7. Rekonsiliasi 159 PTN + prodi peserta saat daya tampung terbit Februari (B-01, C-04).

Detail bukti per lapis: `audit-parts/lapis1-2-integritas.md`,
`audit-parts/lapis3a-sampel-ptn-prodi.md`,
`audit-parts/lapis3b-sampel-sekolah-agregat.md`.
