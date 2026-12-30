# Validasi dan pembersihan riwayat SNBP 2021–2026, 27 Desember 2026

Backup sebelum menulis: `backup-snbp-pra-validasi-riwayat-2026-12-27.db`.
Skrip pembersihan: `validate_riwayat.py` (idempoten, dijalankan dua kali).
Detail: `raw/validasi-sampel-manual.md`, `raw/validasi-pemadanan.md` +
`raw/validasi-pemadanan.csv`.

## Vonis keseluruhan

Angka riwayat **benar sebagai transkripsi sumber dan konsisten dengan
agregat resmi, tetapi cakupannya subset katalog 2026**: prodi yang tidak
ada lagi di katalog SNBP 2026 tidak punya riwayat di data ini, jadi total
per tahun selalu sedikit di bawah total resmi tahun itu. Tidak ditemukan
satu pun baris yang terbukti salah salin, jadi tidak ada angka
daya tampung/peminat/diterima yang diubah. Yang dibersihkan adalah
pemadanan prodi, alasan baris tak terpadankan, provenance per sel, dan
penanda anomali.

## 1. Validasi internal

- `integrity_check` ok, `foreign_key_check` 0 pelanggaran, duplikat
  (kode, tahun, jalur) 0.
- Nilai mustahil: diterima > peminat 0 baris; peminat 0 tapi diterima ada
  0; daya tampung ≤ 0 nol baris (8 baris 2026 kapasitas kosong = prodi
  tidak membuka SNBP, dari cekdayatampung); negatif 0.
- Diterima > daya tampung: 3.140 baris (280 di antaranya > 1,5×). Ini
  **bukan kesalahan**: paparan resmi SNBP 2026 sendiri memuat FTTM ITB
  diterima 95 dari daya tampung 80 dan Teknik Informatika Polban 26 dari
  13. PTN menerima di atas kuota awal yang diumumkan. Baris-baris ini
  kini berflag, bukan diubah.
- Peminat 0: 55 baris; diterima 0: 130 baris. Terkonfirmasi apa adanya di
  halaman sumber pada sampel manual (mis. Senjata Tradisional Keris ISI
  Surakarta 2023: 6/0/0), jadi nol asli, bukan kosong yang salah isi.
- Konsistensi per kode antar tahun: nama prodi, jenjang, nama PTN, dan
  `university_id` berubah pada 0 dari 5.150 kode. Ini label katalog 2026
  yang diterapkan retrospektif, jadi membuktikan konsistensi tersimpan,
  bukan bahwa nama prodi tidak pernah berubah di dunia nyata.
- Muncul-hilang: semua 5.150 kode ada di 2026 (subset katalog 2026);
  214 kode hanya 2026 (prodi baru); 39 kode punya lubang tahun di tengah
  (mis. D4 ITS absen 2022), kini berflag `lubang_tahun_riwayat`.
  D3 tidak punya baris 2021–2022 sama sekali di sumber (era SNMPTN hanya
  S1/D4), jadi tren D3 baru mulai 2023.
- Keketatan hitung ulang: rata-rata diterima/peminat per prodi
  24,5% (2021), 25,6% (2022), 30,1% (2023), 30,4% (2024), 28,9% (2025);
  tidak ada rasio > 100%.
- DB vs tiga CSV mentah penyalin: 0 baris hilang, 0 sel beda di ketiga
  sumber; konflik sel sofyan vs junio 0.

## 2. Rekonsiliasi ke agregat resmi dan selisih 602/360

| Tahun | Daya tampung DB | Resmi | Selisih | Diterima DB | Resmi | Selisih |
|---|---:|---:|---:|---:|---:|---:|
| 2021 SNMPTN | 112.132 | 113.203 | 1.071 | 109.422 | 110.459 | 1.037 |
| 2022 SNMPTN | 121.726 | 122.651 | 925 | 119.937 | 120.643 | 706 |
| 2023 | 150.274 | 152.120 | 1.846 | 142.544 | 143.805 | 1.261 |
| 2024 | 165.147 | 166.058 | 911 | 155.832 | 156.434 | **602** |
| 2025 | 180.474 | 181.425 | 951 | 172.668 | 173.028 | **360** |
| 2026 | 189.017 | 189.017 | 0 | 1.102 (20 prodi) | 178.981 | belum ada |

Total resmi: siaran pers LTMPT 2021, konferensi pers LTMPT 2022, paparan
SNPMB 2023, siaran pers SNPMB 2024 (132.450 + 33.608), siaran pers SNPMB
2025 (181.425), paparan 2026. Diterima resmi 2024/2025 dari
`aggregate_stats` kanonis.

**Selisih 602 dan 360 terjelaskan: prodi hilang dari katalog, bukan
PTKIN/vokasi dan bukan definisi.** Buktinya:

1. Selisih daya tampung searah dan lebih besar dari selisih diterima di
   semua tahun (2024: 911 kursi hilang, 602 diterima hilang; 2025: 951
   vs 360), dan selisihnya nol persis di 2026, tahun katalognya. Pola ini
   persis akibat riwayat yang hanya memuat prodi katalog 2026: prodi yang
   membuka SNBP 2024/2025 tetapi tutup, ganti kode, atau tidak membuka
   lagi di 2026 tidak muncul sama sekali.
2. Selisih tersebar di kedua kelompok, bukan eksklusi satu kelompok:
   2024 akademik+PTKIN kurang 571 dan vokasi kurang 31 dari agregat
   tren; 2025 kurang 326 dan 34. PTKIN sudah termasuk di kelompok
   akademik agregat (daya tampung akademik resmi 2026 162.116 =
   akademik 151.079 + PTKIN 11.009 + 28 selisih kecil paparan), jadi
   bukan PTKIN yang tertinggal.
3. Jumlah PTN di riwayat per tahun di bawah peserta resmi tahun itu
   (2021: 124 dari 126; 2022: 123 dari 125; 2023: 136 dari 137;
   2024: 144 dari 145; 2025: 146 dari 146 tetapi prodi per PTN tetap
   subset), konsisten dengan katalog yang menyusut ke belakang.

Konsekuensi pemakaian: total per tahun dari tabel ini **tidak boleh**
dibaca sebagai total nasional tahun itu; kurangnya 0,2–0,9% diterima.
Untuk tren per prodi dan keketatan, datanya utuh.

Catatan definisi 2024: siaran pers asli 2024 membagi akademik/vokasi
menurut jenjang prodi (126.421/29.608), paparan tren 2026 menurut jenis
institusi (136.464/19.970). Riwayat per prodi mengikuti jenis institusi
di DB, jadi cocoknya ke definisi tren.

## 3. Sampel manual

32 prodi berstrata (akademik besar/kecil, vokasi, PTKIN, ketat/longgar,
anomali diterima jauh di atas daya tampung, diterima/peminat nol,
cekdaya-only, junio-only UT), 149 baris prodi-tahun dicek balik ke
halaman publik penyalin: **149/149 baris dan 386/386 sel yang ditampilkan
cocok, nol ketidakcocokan**. 61 sel tidak ditampilkan sumber terpilih
ditandai parsial, tidak dihitung terverifikasi. Anomali terkonfirmasi apa
adanya di sumber (SI UIN Raden Intan 2023 12/119/109; Manajemen Unsulbar
2021 40/308/160).

20 prodi terlaris 2026 vs paparan resmi: **20/20 cocok**
peminat/diterima. Daya tampung tidak tercantum di paparan, jadi tidak
terverifikasi dari PDF itu; totalnya cocok agregat resmi persis.

Batas: ini verifikasi penyalin→DB dan paparan resmi, bukan verifikasi ke
portal SNPMB langsung (halamannya sudah 404).

## 4. Pembersihan yang diterapkan

Backup dibuat, lalu `validate_riwayat.py`:

1. **Pemadanan prodi: 437 kode / 2.407 baris** yang sebelumnya tak
   terpadankan kini terpadankan ke `study_programs`
   (`match_status='cocok_validasi_nama'`, alasan per kode di `note`):
   301 normalisasi singkatan/sinonim nama resmi (PPKN, Pendidikan Dokter
   = Kedokteran, PGSD, dst), 93 PSDKU/kampus berentri DB lokasi sama,
   22 kampus berentri DB tanpa sufiks, 21 kata tambahan/ganti nama/typo.
   Termasuk koreksi Haluoleo: kode S1 Teknik Arsitektur 2021–2022 yang
   menempel ke entri D3 kini ke Arsitektur S1, dan kode D3-nya ke entri
   D3; keduanya prodi berbeda, bukan duplikat. Hal yang sama untuk
   Teknologi Budidaya Perikanan Kupang D3 (D4 barunya tetap tak
   terpadankan).
   Terpadankan sekarang **26.255/26.612 baris (98,7%)**, dari 89,6%.
2. **Sisa tak terpadankan 357 baris / 131 kode** masing-masing beralasan
   eksplisit di `note`: 115 kode tidak ada padanan (69 prodi baru belum
   di Portal Data TA2024, 21 penerimaan per fakultas ITB, 11 PSDKU tanpa
   entri DB, 8 kelas internasional/bilingual, 6 lain-lain) dan 16 kode
   ambigu (12 banyak kode satu entri DB seperti PGSD UNM 4 kampus,
   3 nama beda substansial, 1 dua kandidat). Tidak dipaksakan; yang
   banyak-kode-satu-entri memang tidak boleh ditempel semua karena
   riwayat kampus akan tercampur.
   Koreksi angka laporan sebelumnya: kode tak terpadankan itu 564 unik,
   bukan 567.
3. **Provenance per sel**: 20 baris terlaris 2026 ditandai peminat/
   diterimanya dari paparan resmi via junio, bukan tiga penyalin.
4. **Kolom baru `caveat_flags`** (token dipisah `;`, bisa difilter):
   `diterima_melebihi_daya_tampung` 3.140 baris,
   `diterima_jauh_di_atas_daya_tampung` 280, `peminat_nol` 55,
   `diterima_nol` 130, `kapasitas_kosong_tidak_membuka_snbp` 8,
   `peminat_diterima_2026_paparan_resmi` 20, `prodi_belum_terpadankan`
   357, `lubang_tahun_riwayat` 173 baris (39 kode).
5. CSV `program_offerings.csv` diekspor ulang (26.612 baris).
   `search_index` tidak dibangun ulang: tidak ada nama yang berubah
   (47.071 baris tetap).

Verifikasi akhir: integrity ok, FK 0, duplikat kunci 0, skrip idempoten
(jalan kedua 0 baris berubah).

## Sengaja dibiarkan

- Angka anomali diterima > daya tampung dan nol peminat/diterima:
  terbukti apa adanya di sumber, hanya diflag.
- 131 kode tak terpadankan beralasan di atas; menyelesaikannya butuh
  entri prodi baru (Portal Data TA2025/2026) atau keputusan menggabung
  riwayat kampus/konsentrasi.
- Prodi yang hilang dari katalog 2026 (penyebab selisih total per
  tahun): tidak ada di sumber penyalin, hanya bisa dilengkapi dari
  arsip daya tampung tahun bersangkutan bila ketemu.
- Peminat/diterima 2026 selain 20 terlaris: menunggu halaman daya
  tampung 2027 Februari.
- 22 kode padanan kelompok "entri DB tanpa sufiks kampus" dan 3 ganti
  nama kandidat tunggal adalah padanan berbasis nama+jenjang+okupansi,
  bukan verifikasi kode PDDikti; paling layak dicek manual bila nanti
  ada sumber kode resmi.
