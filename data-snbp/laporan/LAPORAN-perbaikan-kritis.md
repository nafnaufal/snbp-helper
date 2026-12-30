# Perbaikan 4 temuan kritis audit triple-check, 27 Desember 2026

Backup sebelum menulis: `backup-snbp-pra-perbaikan-2026-12-27.db`.
Skrip perbaikan: `fix_kritis.py` (idempoten, dari berkas mentah `data/raw/`,
tanpa scraping ulang). CSV `schools.csv`, `school_acceptance_reports.csv`,
`special_requirements.csv` diekspor ulang.

## 1. A-01 Pemetaan kab/kota sekolah — beres

Sebab: normalisasi lama membuang awalan kab./kota sehingga kunci
(provinsi, nama telanjang) ditimpa kota senama. Perbaikan: kunci pemetaan
memuat kind, (provinsi, kabupaten/kota, nama ternormalisasi), dicocokkan
ulang dari `raw/schools_pdss.csv` per NPSN.

- Sebelum: 5.321 sekolah kabupaten masuk kota senama; Kota Bogor 940,
  Kabupaten Bogor 0; 25 kabupaten berisi 0 sekolah.
- Sesudah: tepat 5.321 baris berubah terhadap backup; Kota Bogor 180,
  Kabupaten Bogor 760; kabupaten berisi 0 sekolah: 0.
- Terpetakan 40.232 dari 40.245; 13 sisanya sekolah luar negeri tanpa
  wilayah, sama seperti mentah.
- Bukti: hitungan sekolah per regency di DB sama persis dengan hitungan
  dari CSV mentah (perbandingan penuh 514 regency, asersi di skrip).

Catatan proses: jalan pertama skrip sempat membuat 3 sekolah Kab. Adm.
Kep. Seribu tidak terpetakan (kata "Administrasi" belum dinormalisasi);
diperbaiki di skrip dan dijalankan ulang, hasil akhir di atas.

## 2. A-02 search_index basi — beres

Indeks FTS5 dibangun ulang penuh dari entitas terkini.

- Sebelum: 40.463 baris (sekolah 40.245 + PTN 159 + kelompok 59), prodi 0.
- Sesudah: 47.071 baris, termasuk study_program 6.608 dari 6.608.
  Subtitle prodi: nama PTN + jenjang + kelompok prodi.
- Bukti: hitungan per entity_kind; query FTS `kedokteran` pada prodi
  mengembalikan 182 baris (sebelumnya mustahil, prodi tidak terindeks).

## 3. A-03 Persebaran dobel hitung — beres

Migrasi kecil: kolom baru `school_acceptance_reports.row_kind`
(`total`/`rincian_ptn`, CHECK, default `total`). 32 baris yang di mentah
ber-`university_name` terisi ditandai `rincian_ptn`; 400 sisanya `total`.
Enam rincian yang university_id-nya kosong (UIN Syarif Hidayatullah
Jakarta ×2, UIN Sunan Kalijaga, UIN Ar-Raniry, UPN Veteran Yogyakarta ×2)
diisi dari nama panjangnya di `universities`.

- Sebelum: jumlah semua baris 15.043, total dan rincian tak terbedakan;
  filter `university_id IS NULL` pun masih dobel 36.
- Sesudah: `row_kind='total'` 400 baris berjumlah **14.695**
  (2024: 1.297, 2025: 3.749, 2026: 9.649); `rincian_ptn` 32 baris
  berjumlah 348; rincian tanpa university_id: 0.
- Query total yang benar mulai sekarang:
  `SELECT sum(accepted_count) FROM school_acceptance_reports WHERE row_kind='total'`.
  Baris `partial`/`top_list_only` tetap wajib difilter downstream sesuai
  catatan audit (di luar perbaikan ini).

## 4. A-04 Syarat khusus kehilangan nama prodi + jalur — beres

Migrasi kecil: kolom baru `special_requirements.program_name_raw` dan
`special_requirements.pathway` (CHECK `SNBP`/`SNBT`/`MANDIRI`/`UMUM`).
Keduanya diisi dari `raw/special_requirements.csv`, dicocokkan per baris
(urutan + deskripsi + source_url identik 105/105).

- Sebelum: 55/105 tanpa study_program_id, 43 di antaranya nama prodinya
  hilang sama sekali; tidak ada label jalur (43 Mandiri + 8 SNBT tersaji
  tanpa label).
- Sesudah: program_name_raw terisi 105/105, termasuk 43 nama yang hilang
  dan 12 baris umum SNPMB. Pathway: SNBP 42, MANDIRI 43, SNBT 8,
  UMUM 12.
- `UMUM` berarti jalur tidak disebut eksplisit di sumber (10 baris diploma
  UB dari halaman SELMA, 1 IUP UGM, 1 afirmasi disabilitas Unhas); tidak
  ditebak jadi jalur tertentu. study_program_id yang ambigu jenjang
  (mis. Keperawatan D3 vs S1) tetap kosong sesuai audit, namanya kini
  tersimpan apa adanya untuk keputusan manusia.

## Verifikasi akhir

- `PRAGMA integrity_check` ok, `foreign_key_check` 0 pelanggaran.
- Duplikat NPSN 0; kunci regency (provinsi, kind, nama) unik.
- CSV tiga tabel berubah sama jumlah barisnya dengan DB dan memuat kolom baru.

## Masih terbuka (di luar tugas ini, tidak diubah)

Temuan audit lain tetap apa adanya: SMAN 101 Jakarta tercatat 10 vs
sumber 18 (A-05), 13 PTKIN inferensi, akreditasi tanpa SK/kedaluwarsa
termasuk Unila, UKT tahun/jalur campur dan 1.088 baris tak cocok,
statistik antar dokumen resmi selisih, slug/is_portfolio, dan seterusnya.
