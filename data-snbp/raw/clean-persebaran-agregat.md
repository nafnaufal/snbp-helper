# Keputusan pembersihan persebaran + agregat SNBP — siap diterapkan koordinator

Tanggal analisis: 27 Desember 2026. **Read-only**: `snbp.db` tidak diubah oleh
analisis ini; dokumen ini adalah daftar keputusan untuk diterapkan koordinator
dalam satu migrasi terpisah. Bahan: `AUDIT-triple-check.md`,
`LAPORAN-perbaikan-kritis.md` (row_kind total/rincian_ptn sudah live: 400 total
= 14.695, 32 rincian = 348), `audit-parts/lapis3b-sampel-sekolah-agregat.md`,
`raw/persebaran-sekolah-notes.md`, `raw/aggregate-notes.md`,
`raw/school_acceptance_reports.csv` (433 baris mentah; DB 432, selisihnya
SMA Santa Maria 1 Bandung 2026 = 13 tanpa school_id/NPSN, tetap di luar DB,
jangan dimasukkan tanpa pencocokan sekolah), `raw/aggregate_stats.csv`
(45 baris, identik isi DB `aggregate_stats`).

Prinsip: **tidak ada baris dihapus**. Angka yang salah terhadap sumbernya
dikoreksi (1 baris), sisanya diberi penanda eksplisit supaya query downstream
tidak perlu membaca note bebas. `coverage` hanya diubah bila angka tersimpan
sudah terbukti total SNBP murni (7 baris partial→complete); rekap sementara,
angka pembanding, dan judul-vs-isi **tidak** diturunkan massal ke partial,
melainkan ditandai di `caveat_flags` (dua dimensi berbeda: kelengkapan total
vs provenance/ketepatan waktu).

## Ringkasan jumlah

| Hal | Jumlah |
|---|---:|
| Baris persebaran DB | 432 (400 total, 32 rincian_ptn) |
| Baris perlu penanda eksplisit (union semua kategori) | 84 |
| partial saat ini | 25 (23 total + 2 rincian_ptn) |
| — campuran tak terpisah, bukan SNBP murni (`mixed_unseparated`) | 4 (id 99, 363, 380, 422; jumlah 447) |
| — kemurnian tak jelas (`unknown`) | 2 (id 206 complete, 385 partial) |
| — sudah dimurnikan dari angka kotor (`pure_adjusted`) | 12 (9 partial + 3 complete) |
| — subset/bukan total sekolah | 5 (id 7, 204, 230, 406, 430) |
| — daftar terpotong/cuplikan | 6 (id 155, 166, 187, 361, 405, 430) |
| Rekap sementara berlabel complete (`provisional_recap`) | 30 (Lembata 9 = 108, Dairi/Cabdis IV 19 = 266, lain 2 = 82; total 456) |
| Angka pembanding tahun lalu (`prior_year_comparison`) | 8 (7 complete + 1 partial id 385) |
| Judul/caption vs isi beda (`title_body_mismatch`) | 8 |
| Rincian isi tidak menjumlah ke total (`breakdown_incomplete`) | 6 |
| Konflik antar-sumber belum tuntas (`cross_source_conflict`) | 4 (id 111, 206, 224, 240) |
| Nilai lama tergantikan nilai lebih baru (`superseded_value`) | 5 |
| Dobel di tabel sumber (`duplicate_in_source`) | 1 (id 240 SMAN 34 Jakarta) |
| Tahun ambigu (`year_label_ambiguous`) | 3 (id 328, 330, 429) |
| Koreksi angka | 1 (id 166 SMAN 101 Jakarta 10→18) |
| Reklasifikasi coverage partial→complete | 7 (id 139, 172, 221, 222, 224, 248, 413; jumlah 297) |
| Agregat: angka DB yang perlu diubah | 1 sel (id 32 accepted NULL→60.020, turunan kanonis) |
| Agregat: sisanya | cukup note/flag, angka kanonis sudah tersimpan |

Dampak jumlah: koreksi id 166 menaikkan jumlah `row_kind='total'` dari
14.695 menjadi **14.703** (2026: 9.649→9.657). Reklasifikasi 7 baris tidak
mengubah jumlah total, hanya memindahkan 297 dari ember partial ke complete.
Sesudah usulan ini, baris total complete murni tanpa caveat apa pun
(`row_kind='total'`, coverage complete, purity pure/pure_adjusted,
caveat kosong) = 139 baris berjumlah 5.365. Itu definisi
"complete bersih" yang disarankan untuk query ketat; `top_list_only` tetap
sah sebagai nilai per sekolah tetapi bias seleksi, jangan dipakai menaksir
populasi.

---

# A. Persebaran per sekolah

## A.1 Skema kolom yang diusulkan

Dua kolom, bukan satu: kemurnian jalur dan caveat provenance adalah dua hal
berbeda dan bisa bertumpuk (mis. id 248 pure_adjusted + title_body_mismatch;
id 190 provisional + superseded). Satu kolom `purity_flag` saja akan memaksa
nilai gabungan yang tidak bisa difilter bersih.

```sql
ALTER TABLE school_acceptance_reports
  ADD COLUMN purity_flag TEXT NOT NULL DEFAULT 'pure'
  CHECK (purity_flag IN ('pure','pure_adjusted','mixed_unseparated','unknown'));
ALTER TABLE school_acceptance_reports
  ADD COLUMN caveat_flags TEXT NOT NULL DEFAULT '';
-- caveat_flags: daftar token dipisah ';' dari kosakata terkendali di bawah.
-- flag_note tidak perlu kolom baru: alasan sudah ada di kolom note.
```

Kosakata `purity_flag` (dinilai dari **angka yang tersimpan**, bukan judul sumber):

- `pure` — angka tersimpan adalah SNBP murni (termasuk subset/terpotong:
  kemurnian bersih, kelengkapan yang kurang; itu urusan coverage/caveat).
  Default untuk 348 baris tanpa bukti campuran di note; ini asumsi berbasis
  ketiadaan bukti, bukan verifikasi per baris.
- `pure_adjusted` — sumber menyebut angka kotor campuran, angka tersimpan
  sudah dikurangi non-SNBP dan hasilnya SNBP murni. Layak dipakai sebagai
  total SNBP; provenance penyesuaiannya yang ditandai.
- `mixed_unseparated` — angka tersimpan masih gabungan SNBP+jalur lain,
  tidak bisa dipisah dari bahan yang ada. **Wajib dikecualikan** dari semua
  jumlah/rata-rata SNBP; jangan ditaksir proporsinya.
- `unknown` — tidak jelas apakah angka tersimpan termasuk non-SNBP.
  Kecualikan dari himpunan murni ketat sampai dicek ke sumber.

Kosakata `caveat_flags`: `subset_not_total`, `truncated_list`,
`snippet_undercount_corrected`, `title_body_mismatch`,
`breakdown_incomplete`, `cross_source_conflict`, `unresolved_large_gap`,
`superseded_value`, `provisional_recap`, `prior_year_comparison`,
`duplicate_in_source`, `year_label_ambiguous`, `outlier_needs_verification`,
`denominator_ambiguous`.

Query ketat yang disarankan sesudah migrasi:

```sql
-- total SNBP per sekolah yang bersih
SELECT * FROM school_acceptance_reports
WHERE row_kind='total' AND coverage='complete'
  AND purity_flag IN ('pure','pure_adjusted')
  AND caveat_flags NOT LIKE '%provisional_recap%'
  AND caveat_flags NOT LIKE '%prior_year_comparison%'
  AND caveat_flags NOT LIKE '%cross_source_conflict%';
-- jangan pernah: SUM semua baris, atau SUM coverage='partial' sebagai SNBP
-- (di dalamnya ada 447 campuran tak terpisah + subset/terpotong).
```

## A.2 Dua baris yang disebut khusus

### id 166 — SMAN 101 Jakarta 2026: 10 → 18 (koreksi angka, satu-satunya)

DB/mentah: 10, partial, note "hitung daftar nama di cuplikan:
ITB1 UB1 UPI1 UNTIRTA1 UNJ3 IPB1 UNS1 UNSIKA1=10, mungkin tidak lengkap".
Audit lapis 3b membuka halaman sumber penuh: daftar per PTN berisi
**ITB 1, UB 1, UPI 1, UNTIRTA 1, UNJ 9, IPB 3, UNS 1, UNSIKA 1 = 18**
(UNJ 9 bukan 3, IPB 3 bukan 1; selisih +8 persis pola hitung-dari-cuplikan).
Keputusan: `accepted_count` 10→**18**, `purity_flag='pure'`,
`caveat_flags='truncated_list;snippet_undercount_corrected'`, coverage
**tetap partial** — sumber tidak menyebut total sekolah, jadi 18 adalah
jumlah daftar yang terbit, belum terbukti total akhir sekolah. Note diganti
menyebut rincian 18 + riwayat koreksi dari 10. Pola yang sama mungkin ada di
baris cuplikan lain (id 155, 187, 361, 405): angkanya tidak dikoreksi tanpa
membuka sumber, cukup flag `truncated_list` dan perlakukan sebagai batas bawah.

### id 240 — SMAN 34 Jakarta 2026: tetap 21, alternatif 18, jangan dijumlah

Tabel top-40 Jakarta (jedadulu.com, per 6 Apr 2026) mencantumkan SMAN 34 dua
kali: 21 (peringkat 32) dan 18 (peringkat 40). DB mengambil 21 satu baris,
top_list_only; note mentah sudah mencatat dobelnya. Keputusan: **satu baris
tetap 21** (entri peringkat lebih tinggi/pertama), `purity_flag='pure'`,
`caveat_flags='duplicate_in_source;cross_source_conflict'`, alternatif 18
tetap di note. Jangan membuat baris kedua, jangan menjumlah 21+18=39, dan
jangan memakai baris ini untuk peringkat presisi tanpa rentang sensitivitas
18–21. Tidak ada bahan untuk memutuskan mana yang benar; verifikasi ke
sekolah/Dinas adalah satu-satunya jalan, di luar pembersihan ini.

## A.3 Semua 25 baris partial, diklasifikasikan

Inti temuan: `partial` saat ini mencampur empat keadaan berbeda. Hanya 4 yang
benar-benar bukan SNBP murni; 9 justru sudah murni sesudah penyesuaian dan
7 di antaranya layak naik ke complete; sisanya subset/terpotong/konflik.

| id | tahun | sekolah | diterima | coverage→ | purity_flag | caveat_flags | alasan (note DB/mentah) |
|---|---|---|---|---|---|---|---|
| 7 | 2026 | MAN 1 YOGYAKARTA | tetap 16 | tetap partial | pure | subset_not_total | 16 adalah yang lolos ke UGM saja, bukan total sekolah |
| 99 | 2026 | SMAN 1 BULULAWANG | tetap 121 | tetap partial | mixed_unseparated | - | 121 adalah SNBP+SNBT gabungan, BUKAN SNBP murni; jangan pakai sebagai SNBP |
| 111 | 2026 | SMA NEGERI 1 KAMAL BANGKALAN | tetap 107 | tetap partial | pure | cross_source_conflict;unresolved_large_gap | Media/Diknas Jatim menyebut 107; situs sekolah menyebut 307 lolos SNBP 2026, selisih besar belum terjelaskan, pakai 107 dan tandai partial |
| 139 | 2026 | SMA NEGERI 1 SEDAYU | tetap 42 | partial→complete | pure_adjusted | - | 45 termasuk 3 Poltekkes Kemenkes Yogyakarta (SPMB Prestasi); SNBP murni 42 |
| 155 | 2026 | SMAN 1 TENGA | tetap 16 | tetap partial | pure | truncated_list | Hitung 16 potret poster; daftar nama terindeks lebih banyak, tandai partial |
| 166 | 2026 | SMAN 101 JAKARTA | 10→18 | tetap partial | pure | truncated_list;snippet_undercount_corrected | Jumlah total tidak disebut; hitung daftar nama di cuplikan: ITB1 UB1 UPI1 UNTIRTA1 UNJ3 IPB1 UNS1 UNSIKA1=10, mungkin tidak lengkap |
| 172 | 2026 | SMA NEGERI 12 KENDARI | tetap 10 | partial→complete | pure_adjusted | - | 11 termasuk 1 Universitas Kristen Satya Wacana (swasta); SNBP murni 10 |
| 187 | 2026 | SMA NEGERI 19 PEKANBARU | tetap 4 | tetap partial | pure | truncated_list | Cuplikan daftar 4 nama, mungkin terpotong |
| 204 | 2026 | SMAN 2 PURUK CAHU | tetap 4 | tetap partial | pure | subset_not_total | Via Disdik Kalteng; hanya 4 nama disebut 'di antaranya', bukan total |
| 221 | 2026 | SMAN 3 AMBON | tetap 52 | partial→complete | pure_adjusted | - | 53 termasuk 1 Fakultas Kedokteran Rusia; SNBP murni 52. Kuota sekitar 120 |
| 222 | 2026 | SMAN 3 BANDAR LAMPUNG | tetap 89 | partial→complete | pure_adjusted | - | 91 termasuk 1 Universitas Pertamina dan 1 Institut Teknologi PLN (bukan PTN SNBP); SNBP murni 89. Beasiswa lain terpisah |
| 224 | 2026 | SMAN 3 BANJARBARU | tetap 48 | partial→complete | pure_adjusted | cross_source_conflict | 50 termasuk 2 Poltekkes Kemenkes Banjarmasin; SNBP murni 48. ULM disebut 43 di situs sekolah, 45 di media |
| 230 | 2026 | SMAN 3 KUPANG | tetap 81 | tetap partial | pure | subset_not_total | 81 hanya yang lolos ke Undana dari 130 peminat Undana, bukan total sekolah |
| 248 | 2026 | SMAN 4 SOLOK SELATAN | tetap 9 | partial→complete | pure_adjusted | title_body_mismatch | Judul/isi 11 termasuk 2 Poltekkes Kemenkes; SNBP murni 9 dari daftar. 24 siswa kelas akhir disebut |
| 361 | 2025 | SMAN 1 PANGKALAN BARU | tetap 14 | tetap partial | pure | truncated_list | Daftar cuplikan sampai nomor 14, mungkin terpotong |
| 363 | 2025 | SMAN 1 PAYAKUMBUH | tetap 76 | tetap partial | mixed_unseparated | title_body_mismatch | Judul: SNBP, PMDP, dan beasiswa gabungan, bukan SNBP murni |
| 367 | 2025 | SMAN 1 SINGOSARI | tetap 60 | tetap partial | pure_adjusted | breakdown_incomplete | 63 termasuk 2 Poltekkes dan 1 Universitas Surabaya swasta; SNBP murni 60, rincian jumlah 62 |
| 380 | 2025 | SMAN 16 PADANG | tetap 82 | tetap partial | mixed_unseparated | - | 82 adalah SNBP+SNBT gabungan, bukan SNBP murni |
| 385 | 2025 | SMAN 3 BANJARBARU | tetap 49 | tetap partial | unknown | prior_year_comparison | Tahun lalu 49 menurut kepsek; belum jelas termasuk Poltekkes atau tidak |
| 403 | 2024 | MAN 1 GUNUNGKIDUL | tetap 17 | tetap partial | pure_adjusted | breakdown_incomplete | Disebut 19 termasuk 1 Poltekkes; rincian hanya 18 (UNY16 UPI1 Poltekkes1), SNBP diketahui 17 |
| 405 | 2024 | MAN 2 Indramayu | tetap 5 | tetap partial | pure | truncated_list | Daftar cuplikan 5 nama, mungkin terpotong |
| 406 | 2024 | MAN 2 KULON PROGO | tetap 5 | tetap partial | pure | subset_not_total | Hanya 5 ketua organisasi yang diberitakan, bukan total sekolah |
| 413 | 2024 | SMAS KHADIJAH | tetap 47 | partial→complete | pure_adjusted | - | 50 dari 71 pendaftar termasuk 3 golden ticket Unair; SNBP murni 47 |
| 422 | 2024 | SMAN 1 PURI | tetap 168 | tetap partial | mixed_unseparated | - | 168 adalah SNBP+SNBT gabungan, bukan SNBP murni |
| 430 | 2024 | SMAN SIWALIMA AMBON | tetap 16 | tetap partial | pure | subset_not_total;truncated_list | Hanya rincian UI3 Unsrat3 UNNES1 Unpatti9=16 disebut, bukan total pasti |

Catatan per kelompok partial:

- **mixed_unseparated (99, 363, 380, 422)** — sesuai
  `persebaran-sekolah-notes.md`: SMAN 1 Bululawang 121 SNBP+SNBT, SMAN 16
  Padang 82 SNBP+SNBT, SMAN 1 Puri 168 SNBP+SNBT 2024, SMAN 1 Payakumbuh 76
  SNBP+PMDP+beasiswa. Tetap partial, kecualikan dari SNBP. Ini 447 dari
  1.051 jumlah partial-total; menjumlah partial sebagai SNBP melebihkan
  sebesar itu plus subset.
- **pure_adjusted naik complete (139, 172, 221, 222, 224, 248, 413)** —
  angka kotor dan pengurangnya eksplisit di note (Poltekkes/PTS/golden
  ticket/FK Rusia), sisa adalah total SNBP sekolah. Coverage partial selama
  ini menyembunyikan total yang sah dari query complete.
- **pure_adjusted tetap partial (367, 403)** — Singosari 63−3=60 tetapi
  rincian menjumlah 62; MAN 1 Gunungkidul disebut 19, rincian hanya 18,
  SNBP diketahui 17. Ada 1 siswa tak terjelaskan di masing-masing; naik
  complete hanya sesudah rekonsiliasi sumber.
- **subset_not_total (7, 204, 230, 406, 430)** — 7 dan 230 adalah
  `rincian_ptn` (UGM saja, Undana saja) sehingga sudah aman dari jumlah
  total sejak perbaikan A-03; 204 "di antaranya", 406 hanya ketua
  organisasi, 430 hanya rincian 4 PTN. Murni, tapi bukan total.
- **truncated_list (155, 166, 187, 361, 405)** — batas bawah, bukan total.
- **id 111 Kamal 107 vs 307** — konflik antar-sumber terbesar; 107
  (media/Diknas Jatim) dipertahankan, 307 (situs sekolah) di note, tetap
  partial + `cross_source_conflict;unresolved_large_gap`. Jangan dirata-rata.
- **id 385 Banjarbaru 2025 = 49** — sekaligus prior_year_comparison dan
  purity unknown (belum jelas termasuk Poltekkes); kecualikan dari murni ketat.

## A.4 Rekap sementara berlabel complete — 30 baris

Semuanya `coverage='complete'` padahal sumbernya menyatakan sementara
(Lembata via detiksatu.com, Dairi/Cabdis IV data 2 Apr 2026 via
dairi24jam.id). Audit lapis 3b sampel #2 (id 106) menyebut label complete
longgar. Keputusan: coverage tidak diubah, tambah
`caveat_flags='provisional_recap'`, purity `pure`. Angka adalah total
"yang telah melapor" per tanggal rekap dan bisa naik; query ketat
mengecualikannya, query longgar boleh memakainya dengan label sementara.
Id 143 bernilai 0 — pertahankan, itu data (belum ada yang lolos per rekap),
jangan dihapus sebagai kosong. Id 190 juga `superseded_value` (sementara
awal 27, media 5 Apr 28; yang tersimpan 28). Id 132 Parbuluan tidak masuk
tabel ini: rekap awal 31 sudah digantikan artikel 23 Apr 41, lihat A.5.
Id 414 Bangsal 2024 "data sementara 28 Mar 2024" ikut ditandai.

| id | tahun | sekolah | diterima | coverage→ | purity_flag | caveat_flags | alasan (note DB/mentah) |
|---|---|---|---|---|---|---|---|
| 55 | 2026 | SMAS FRATER DON BOSCO | tetap 26 | tetap complete | pure | provisional_recap | Rekapitulasi sementara Kab. Lembata via media lokal |
| 92 | 2026 | SMA Negeri  1 BALAURING | tetap 13 | tetap complete | pure | provisional_recap | Rekapitulasi sementara Kab. Lembata via media lokal |
| 106 | 2026 | SMA Negeri  1 ILE APE | tetap 4 | tetap complete | pure | provisional_recap | Rekapitulasi sementara Kab. Lembata via media lokal |
| 118 | 2026 | SMAN 1 LAE PARIRA | tetap 4 | tetap complete | pure | provisional_recap | Rekap Cabdis IV via Dinas Dairi, data sementara 2 Apr 2026 |
| 119 | 2026 | SMA NEGERI 1 LEBATUKAN | tetap 1 | tetap complete | pure | provisional_recap | Rekapitulasi sementara Kab. Lembata via media lokal |
| 127 | 2026 | SMAN 1 NUBATUKAN | tetap 37 | tetap complete | pure | provisional_recap | Rekapitulasi sementara Kab. Lembata via media lokal |
| 135 | 2026 | SMAN 1 PEGAGAN HILIR | tetap 9 | tetap complete | pure | provisional_recap | Rekap Cabdis IV via Dinas Dairi, data sementara 2 Apr 2026 |
| 141 | 2026 | SMAN 1 SIDIKALANG | tetap 49 | tetap complete | pure | provisional_recap | Rekap Cabdis IV via Dinas Dairi, data sementara 2 Apr 2026 |
| 142 | 2026 | SMA NEGERI 1 SIEMPATNEMPU | tetap 9 | tetap complete | pure | provisional_recap | Rekap Cabdis IV via Dinas Dairi, data sementara 2 Apr 2026 |
| 143 | 2026 | SMAN 1 SIEMPAT NEMPU HILIR | tetap 0 | tetap complete | pure | provisional_recap | Rekap Cabdis IV via Dinas Dairi, data sementara 2 Apr 2026 |
| 144 | 2026 | SMAN 1 SIEMPAT NEMPU HULU | tetap 13 | tetap complete | pure | provisional_recap | Rekap Cabdis IV via Dinas Dairi, data sementara 2 Apr 2026 |
| 145 | 2026 | SMAN 1 SILAHISABUNGAN | tetap 8 | tetap complete | pure | provisional_recap | Rekap Cabdis IV via Dinas Dairi, data sementara 2 Apr 2026 |
| 146 | 2026 | SMAN 1 SILIMA PUNGGA-PUNGGA | tetap 17 | tetap complete | pure | provisional_recap | Rekap Cabdis IV via Dinas Dairi, data sementara 2 Apr 2026 |
| 148 | 2026 | SMAN 1 SUMBUL | tetap 31 | tetap complete | pure | provisional_recap | Rekap Cabdis IV via Dinas Dairi, data sementara 2 Apr 2026 |
| 153 | 2026 | SMAN 1 TANAH PINEM | tetap 6 | tetap complete | pure | provisional_recap | Rekap Cabdis IV via Dinas Dairi, data sementara 2 Apr 2026 |
| 156 | 2026 | SMAN 1 TIGALINGGA | tetap 29 | tetap complete | pure | provisional_recap | Rekap Cabdis IV via Dinas Dairi, data sementara 2 Apr 2026 |
| 161 | 2026 | SMA NEGERI 1 WULANDONI | tetap 3 | tetap complete | pure | provisional_recap | Rekapitulasi sementara Kab. Lembata via media lokal |
| 190 | 2026 | SMA NEGERI 2 BENGKULU SELATAN | tetap 28 | tetap complete | pure | provisional_recap;superseded_value | Rekap sementara awal 27, media 5 Apr menyebut 28 |
| 201 | 2026 | SMAN 2 NUBATUKAN | tetap 7 | tetap complete | pure | provisional_recap | Rekapitulasi sementara Kab. Lembata via media lokal |
| 205 | 2026 | SMA NEGERI 2 SIDIKALANG | tetap 45 | tetap complete | pure | provisional_recap | Rekap Cabdis IV via Dinas Dairi, data sementara 2 Apr 2026 |
| 300 | 2026 | SMAS ADVENT SUMBUL | tetap 1 | tetap complete | pure | provisional_recap | Rekap Cabdis IV via Dinas Dairi, data sementara 2 Apr 2026 |
| 302 | 2026 | SMA SWASTA PERGURUAN KRISTEN METHODIST INDONESIA SIDIKALANG | tetap 1 | tetap complete | pure | provisional_recap | Rekap Cabdis IV via Dinas Dairi, data sementara 2 Apr 2026 |
| 303 | 2026 | SMAS NUSANTARA | tetap 4 | tetap complete | pure | provisional_recap | Rekap Cabdis IV via Dinas Dairi, data sementara 2 Apr 2026 |
| 304 | 2026 | SMAS RISMANDUMA | tetap 1 | tetap complete | pure | provisional_recap | Rekap Cabdis IV via Dinas Dairi, data sementara 2 Apr 2026 |
| 305 | 2026 | SMA SWASTA SANTO PETRUS SIDIKALANG | tetap 18 | tetap complete | pure | provisional_recap | Rekap Cabdis IV via Dinas Dairi, data sementara 2 Apr 2026 |
| 308 | 2026 | SMK SWASTA HKBP SIDIKALANG | tetap 5 | tetap complete | pure | provisional_recap | Rekap Cabdis IV via Dinas Dairi, data sementara 2 Apr 2026 |
| 311 | 2026 | SMKN 1 ILE APE | tetap 7 | tetap complete | pure | provisional_recap | Rekapitulasi sementara Kab. Lembata via media lokal |
| 312 | 2026 | SMKN 1 LEWOLEBA | tetap 10 | tetap complete | pure | provisional_recap | Rekapitulasi sementara Kab. Lembata via media lokal |
| 315 | 2026 | SMK NEGERI 1 SIDIKALANG | tetap 16 | tetap complete | pure | provisional_recap | Rekap Cabdis IV via Dinas Dairi, data sementara 2 Apr 2026 |
| 414 | 2024 | SMAN 1 BANGSAL | tetap 54 | tetap complete | pure | provisional_recap | Data sementara 28 Mar 2024 |

## A.5 Judul vs isi, konflik antar-sumber, rincian tak menjumlah, tahun ambigu, outlier

Baris non-partial yang perlu penanda (yang partial sudah di A.3; tumpang
tindih judul/isi di partial: id 248, 363; rincian tak menjumlah di partial:
id 367, 403; konflik di partial: id 111, 224).

| id | tahun | sekolah | diterima | coverage→ | purity_flag | caveat_flags | alasan (note DB/mentah) |
|---|---|---|---|---|---|---|---|
| 16 | 2026 | MAN 2 TULUNGAGUNG | tetap 56 | tetap complete | pure | breakdown_incomplete | Via Kemenag Tulungagung; rincian PTN sebagian jumlah 50 dari 56 |
| 95 | 2026 | SMAN 1 BANJARMASIN | tetap 105 | tetap top_list_only | pure | outlier_needs_verification | Infografis Masuk PTN via Info Banjar; SMAN12 belum terbit. Angka SMAN1/2/7 jauh di atas lainnya, perlu verifikasi sekolah |
| 111 | 2026 | SMA NEGERI 1 KAMAL BANGKALAN | tetap 107 | tetap partial | pure | cross_source_conflict;unresolved_large_gap | Media/Diknas Jatim menyebut 107; situs sekolah menyebut 307 lolos SNBP 2026, selisih besar belum terjelaskan, pakai 107 dan tandai partial |
| 125 | 2026 | SMAN 1 MENGGALA | tetap 12 | tetap complete | pure | title_body_mismatch | Daftar cuplikan jumlah 10, judul 12 |
| 129 | 2026 | SMAN 1 PADANG SAGO | tetap 15 | tetap complete | pure | title_body_mismatch | Poster sekolah; caption 15, foto 16 potret |
| 132 | 2026 | SMAN 1 PARBULUAN | tetap 41 | tetap complete | pure | superseded_value | Rekap Cabdis IV awal Apr menyebut 31; artikel 23 Apr menyebut 41, pakai yang lebih baru |
| 152 | 2026 | SMAN 1 TAMAN | tetap 45 | tetap complete | pure_adjusted | title_body_mismatch | Judul 47 jalur prestasi termasuk 2 Poltekkes; SNBP 45 |
| 189 | 2026 | SMAN 2 BANJARMASIN | tetap 106 | tetap top_list_only | pure | outlier_needs_verification | Infografis Masuk PTN via Info Banjar; SMAN12 belum terbit. Angka SMAN1/2/7 jauh di atas lainnya, perlu verifikasi sekolah |
| 206 | 2026 | SMAN 2 SIDOARJO | tetap 99 | tetap complete | unknown | cross_source_conflict | Infografis Diknas Jatim via media menyebut 102; pakai situs sekolah 99. Artikel juga menyebut Poltekkes di media lain, perlu cek bila termasuk |
| 240 | 2026 | SMAN 34 JAKARTA | tetap 21 | tetap top_list_only | pure | cross_source_conflict;duplicate_in_source | Sumber mencantumkan SMAN 34 dua kali: 21 (peringkat32) dan 18 (peringkat40); pakai 21, selisih ditandai |
| 252 | 2026 | SMAN 5 BANDAR LAMPUNG | tetap 90 | tetap complete | pure | title_body_mismatch;superseded_value | Rincian PTN di isi jumlah 88 (IPB 2), poster sekolah IPB 3 sehingga total 90; pakai total 90 |
| 256 | 2026 | SMAN 5 JAKARTA | tetap 47 | tetap top_list_only | pure | superseded_value | Angka Kemenag DKI 11 Apr (63:50, 5:47) lebih baru dari daftar 6 Apr (49 dan 45) |
| 268 | 2026 | SMAN 63 JAKARTA | tetap 50 | tetap top_list_only | pure | superseded_value | Angka Kemenag DKI 11 Apr (63:50, 5:47) lebih baru dari daftar 6 Apr (49 dan 45) |
| 273 | 2026 | SMAN 7 BANJARMASIN | tetap 103 | tetap top_list_only | pure | outlier_needs_verification | Infografis Masuk PTN via Info Banjar; SMAN12 belum terbit. Angka SMAN1/2/7 jauh di atas lainnya, perlu verifikasi sekolah |
| 277 | 2026 | SMAN 75 JAKARTA | tetap 24 | tetap complete | pure | breakdown_incomplete | Rincian PTN jumlah 23 dari 24 di cuplikan |
| 317 | 2026 | SMKN NGADIROJO | tetap 5 | tetap complete | pure_adjusted | title_body_mismatch | SPAN-PTKIN 1 terpisah; judul menyebut lima gabungan padahal daftar SNBP 5 + SPAN 1 |
| 325 | 2025 | MAN 13 JAKARTA | tetap 66 | tetap complete | pure | breakdown_incomplete | Rincian PTN cuplikan jumlah 50 dari 66 |
| 327 | 2025 | MAN 2 KEBUMEN | tetap 43 | tetap complete | pure | breakdown_incomplete | Rincian PTN jumlah 38 dari 43 di cuplikan, Universitas Surabaya mungkin maksud UNESA |
| 328 | 2025 | MAN 2 KOTA MALANG | tetap 68 | tetap complete | pure | year_label_ambiguous | Artikel Kemenag 25 Mar 2025 menulis SNBP 2024, konteks pengumuman beberapa hari lalu = 2025; tahun ditandai ambigu |
| 330 | 2025 | MAN 3 CIREBON | tetap 19 | tetap complete | pure | year_label_ambiguous | Berita 21 Mar 2025 menulis SNBP 2024, konteks = 2025; URL halaman daftar Kemenag Jabar |
| 369 | 2025 | SMAN 1 SURABAYA | tetap 43 | tetap complete | pure | denominator_ambiguous | 43 dari 113 siswa/i disebut; penyebut ambigu eligible/pendaftar |
| 408 | 2024 | MAN 4 Pandeglang | tetap 56 | tetap complete | pure_adjusted | title_body_mismatch | 61 PMDP+SNBP dan 83 total PTN di judul lain; SNBP 56 |
| 429 | 2024 | SMA NEGERI 6 KOTA MALANG | tetap 39 | tetap complete | pure | year_label_ambiguous | Naik dari 24; tahun 24 ambigu |

Keputusan per pola:

- **Judul/caption lebih besar dari isi, angka tersimpan sudah yang murni**
  (152: judul 47 termasuk 2 Poltekkes → 45; 317: judul "lima gabungan"
  padahal SNBP 5 + SPAN 1 → 5; 408: judul lain 61 PMDP+SNBP / 83 total PTN
  → SNBP 56): `pure_adjusted;title_body_mismatch`, tetap complete, layak pakai.
- **Judul vs daftar belum tuntas** (125: judul 12, daftar cuplikan 10,
  tersimpan 12; 129: caption 15, foto 16 potret, tersimpan 15; 252: isi
  rincian 88, poster 90, tersimpan 90): angka tersimpan dipertahankan
  (mengikuti judul/poster resmi), flag `title_body_mismatch` (+
  `superseded_value` untuk 252), perlakukan selisih 1–2 sebagai ketidakpastian,
  jangan dikoreksi tanpa membuka sumber.
- **Rincian cuplikan kurang dari total** (16: 50/56, 277: 23/24, 325: 50/66,
  327: 38/43): totalnya yang dipakai, rinciannya yang terpotong; flag
  `breakdown_incomplete`, tetap complete. Jangan menurunkan total ke jumlah rincian.
- **Tergantikan nilai lebih baru** (132: 31→41, 256: 45→47, 268: 49→50,
  190: 27→28): nilai tersimpan sudah yang terbaru, flag `superseded_value`
  supaya tidak ada yang mengutip nilai lama dari sumber yang sama.
- **id 206 SMAN 2 Sidoarjo 99** — infografis Diknas menyebut 102, situs
  sekolah 99 (tersimpan), dan belum jelas apakah termasuk Poltekkes:
  satu-satunya baris complete dengan `purity_flag='unknown'` +
  `cross_source_conflict`. Kecualikan dari murni ketat sampai dicek.
- **Tahun ambigu** (328 MAN 2 Kota Malang 68, 330 MAN 3 Cirebon 19: artikel
  Mar 2025 menulis "SNBP 2024", konteksnya pengumuman 2025, dicatat 2025;
  429 SMAN 6 Kota Malang 39 "naik dari 24; tahun 24 ambigu"): tahun
  tersimpan dipertahankan, flag `year_label_ambiguous`. Jangan dipindah
  tahun tanpa bukti baru; jangan dipakai untuk tren tahunan presisi.
- **Outlier Banjarmasin** (95: 105, 189: 106, 273: 103): infografis
  unverified, jauh di atas sekolah lain di daftar yang sama, notes meminta
  verifikasi sekolah. Flag `outlier_needs_verification` hanya pada 3 ini;
  10 baris Banjarmasin lain dari infografis yang sama cukup ditandai oleh
  `confidence='unverified'` + `top_list_only` yang sudah ada.
- **id 369** penyebut 113 ambigu eligible/pendaftar: `denominator_ambiguous`,
  angka diterima 43 sendiri tidak dipersoalkan; jangan hitung tingkat
  diterima dari baris ini. (Serupa tapi tidak diflag: eligible turunan
  persen id 185 dan penyebut tak seragam lain sudah diperingatkan di notes;
  baca note sebelum memakai eligible/applicants.)

## A.6 Angka pembanding tahun lalu berlabel complete — 8 baris

Nilai tersimpan bukan dari pengumuman tahun itu, melainkan disebut sebagai
pembanding di artikel tahun berikutnya (audit lapis 3b sampel #9 id 418).
Bisa saja benar sebagai total, tetapi provenancenya satu kalimat pembanding,
bukan pengumuman. Keputusan: tetap complete (kecuali 385 yang memang
partial), tambah `prior_year_comparison`, query ketat mengecualikan.
Tidak termasuk: id 411 MAN Fakfak 17 dan id 429 SMAN 6 Kota Malang 39 —
note "naik dari … tahun sebelumnya" berarti nilai tersimpan adalah tahun
berjalan, pembandingnya yang lama; 429 hanya kena flag tahun ambigu.

| id | tahun | sekolah | diterima | coverage→ | purity_flag | caveat_flags | alasan (note DB/mentah) |
|---|---|---|---|---|---|---|---|
| 356 | 2025 | SMA NEGERI 1 KLIRONG | tetap 17 | tetap complete | pure | prior_year_comparison | Pembanding 2025 |
| 357 | 2025 | SMAN 1 KUALA PEMBUANG | tetap 24 | tetap complete | pure | prior_year_comparison | Pembanding 2025 di artikel 2026 |
| 385 | 2025 | SMAN 3 BANJARBARU | tetap 49 | tetap partial | unknown | prior_year_comparison | Tahun lalu 49 menurut kepsek; belum jelas termasuk Poltekkes atau tidak |
| 386 | 2025 | SMAN 3 BOJONEGORO | tetap 40 | tetap complete | pure | prior_year_comparison | Disebut sebagai pembanding tahun 2025 di artikel 2026 |
| 402 | 2024 | MAN 1 Ciamis | tetap 19 | tetap complete | pure | prior_year_comparison | Pembanding 2024 |
| 409 | 2024 | MAN 6 JOMBANG | tetap 6 | tetap complete | pure | prior_year_comparison | Pembanding tahun sebelumnya |
| 416 | 2024 | SMAN 1 Cidahu | tetap 38 | tetap complete | pure | prior_year_comparison | Pembanding tahun sebelumnya |
| 418 | 2024 | SMAN 1 DAWARBLANDONG | tetap 9 | tetap complete | pure | prior_year_comparison | Pembanding tahun sebelumnya |

## A.7 Lampiran mesin: semua 84 baris terflag

Baris di luar daftar ini: `purity_flag='pure'`, `caveat_flags=''`, coverage
dan angka tetap. Terapkan persis per id:

```csv
id,purity_flag,caveat_flags,coverage_action,accepted_action
7,pure,subset_not_total,tetap partial,tetap 16
16,pure,breakdown_incomplete,tetap complete,tetap 56
55,pure,provisional_recap,tetap complete,tetap 26
92,pure,provisional_recap,tetap complete,tetap 13
95,pure,outlier_needs_verification,tetap top_list_only,tetap 105
99,mixed_unseparated,,tetap partial,tetap 121
106,pure,provisional_recap,tetap complete,tetap 4
111,pure,cross_source_conflict;unresolved_large_gap,tetap partial,tetap 107
118,pure,provisional_recap,tetap complete,tetap 4
119,pure,provisional_recap,tetap complete,tetap 1
125,pure,title_body_mismatch,tetap complete,tetap 12
127,pure,provisional_recap,tetap complete,tetap 37
129,pure,title_body_mismatch,tetap complete,tetap 15
132,pure,superseded_value,tetap complete,tetap 41
135,pure,provisional_recap,tetap complete,tetap 9
139,pure_adjusted,,partial→complete,tetap 42
141,pure,provisional_recap,tetap complete,tetap 49
142,pure,provisional_recap,tetap complete,tetap 9
143,pure,provisional_recap,tetap complete,tetap 0
144,pure,provisional_recap,tetap complete,tetap 13
145,pure,provisional_recap,tetap complete,tetap 8
146,pure,provisional_recap,tetap complete,tetap 17
148,pure,provisional_recap,tetap complete,tetap 31
152,pure_adjusted,title_body_mismatch,tetap complete,tetap 45
153,pure,provisional_recap,tetap complete,tetap 6
155,pure,truncated_list,tetap partial,tetap 16
156,pure,provisional_recap,tetap complete,tetap 29
161,pure,provisional_recap,tetap complete,tetap 3
166,pure,truncated_list;snippet_undercount_corrected,tetap partial,10→18
172,pure_adjusted,,partial→complete,tetap 10
187,pure,truncated_list,tetap partial,tetap 4
189,pure,outlier_needs_verification,tetap top_list_only,tetap 106
190,pure,provisional_recap;superseded_value,tetap complete,tetap 28
201,pure,provisional_recap,tetap complete,tetap 7
204,pure,subset_not_total,tetap partial,tetap 4
205,pure,provisional_recap,tetap complete,tetap 45
206,unknown,cross_source_conflict,tetap complete,tetap 99
221,pure_adjusted,,partial→complete,tetap 52
222,pure_adjusted,,partial→complete,tetap 89
224,pure_adjusted,cross_source_conflict,partial→complete,tetap 48
230,pure,subset_not_total,tetap partial,tetap 81
240,pure,cross_source_conflict;duplicate_in_source,tetap top_list_only,tetap 21
248,pure_adjusted,title_body_mismatch,partial→complete,tetap 9
252,pure,title_body_mismatch;superseded_value,tetap complete,tetap 90
256,pure,superseded_value,tetap top_list_only,tetap 47
268,pure,superseded_value,tetap top_list_only,tetap 50
273,pure,outlier_needs_verification,tetap top_list_only,tetap 103
277,pure,breakdown_incomplete,tetap complete,tetap 24
300,pure,provisional_recap,tetap complete,tetap 1
302,pure,provisional_recap,tetap complete,tetap 1
303,pure,provisional_recap,tetap complete,tetap 4
304,pure,provisional_recap,tetap complete,tetap 1
305,pure,provisional_recap,tetap complete,tetap 18
308,pure,provisional_recap,tetap complete,tetap 5
311,pure,provisional_recap,tetap complete,tetap 7
312,pure,provisional_recap,tetap complete,tetap 10
315,pure,provisional_recap,tetap complete,tetap 16
317,pure_adjusted,title_body_mismatch,tetap complete,tetap 5
325,pure,breakdown_incomplete,tetap complete,tetap 66
327,pure,breakdown_incomplete,tetap complete,tetap 43
328,pure,year_label_ambiguous,tetap complete,tetap 68
330,pure,year_label_ambiguous,tetap complete,tetap 19
356,pure,prior_year_comparison,tetap complete,tetap 17
357,pure,prior_year_comparison,tetap complete,tetap 24
361,pure,truncated_list,tetap partial,tetap 14
363,mixed_unseparated,title_body_mismatch,tetap partial,tetap 76
367,pure_adjusted,breakdown_incomplete,tetap partial,tetap 60
369,pure,denominator_ambiguous,tetap complete,tetap 43
380,mixed_unseparated,,tetap partial,tetap 82
385,unknown,prior_year_comparison,tetap partial,tetap 49
386,pure,prior_year_comparison,tetap complete,tetap 40
402,pure,prior_year_comparison,tetap complete,tetap 19
403,pure_adjusted,breakdown_incomplete,tetap partial,tetap 17
405,pure,truncated_list,tetap partial,tetap 5
406,pure,subset_not_total,tetap partial,tetap 5
408,pure_adjusted,title_body_mismatch,tetap complete,tetap 56
409,pure,prior_year_comparison,tetap complete,tetap 6
413,pure_adjusted,,partial→complete,tetap 47
414,pure,provisional_recap,tetap complete,tetap 54
416,pure,prior_year_comparison,tetap complete,tetap 38
418,pure,prior_year_comparison,tetap complete,tetap 9
422,mixed_unseparated,,tetap partial,tetap 168
429,pure,year_label_ambiguous,tetap complete,tetap 39
430,pure,subset_not_total;truncated_list,tetap partial,tetap 16
```

---

# B. Agregat SNBP (`aggregate_stats`, 45 baris)

Isi DB saat ini identik `raw/aggregate_stats.csv` dan 45/45 cocok ke dokumen
resmi pilihannya (audit lapis 3b). Yang perlu diputuskan adalah selisih
**antar** dokumen resmi. Kaidah kanonis yang dipakai di sini, berurutan:
(1) dokumen resmi tahun bersangkutan untuk angka tahun itu, kecuali
(2) untuk deret waktu antar-tahun dipakai definisi dokumen resmi paling
akhir (Paparan Hasil SNBP 2026, 31 Mar 2026) supaya klasifikasinya konsisten,
dan (3) angka yang membuat aritmetika internal menjumlah persis mengalahkan
angka yang merusaknya. Angka alternatif tidak dibuang: disimpan di note.
Kutipan media/situs PTN atas dokumen yang PDF resminya belum ketemu tidak
pernah jadi kanonis.

Skema yang diusulkan (DB sekarang tidak punya kolom note sama sekali,
sehingga pilihan kanonis hanya hidup di `aggregate-notes.md`):

```sql
ALTER TABLE aggregate_stats ADD COLUMN note TEXT NOT NULL DEFAULT '';
ALTER TABLE aggregate_stats ADD COLUMN value_kind TEXT NOT NULL DEFAULT 'printed'
  CHECK (value_kind IN ('printed','derived_sum'));
-- value_kind='derived_sum': accepted adalah penjumlahan dua angka tercetak,
-- bukan tercetak sebagai satu angka (id 1, 13, 17, 32, 35, 43).
```

## B.1 Tabel keputusan per metrik yang berselisih

| # | Metrik (id DB, field) | Tersimpan di DB sekarang | Kanonis | Alternatif → simpan di note | Alasan | Aksi |
|---|---|---:|---:|---|---|---|
| B-1 | Daya tampung PTN Akademik 2026 (tidak ada baris/kolom daya tampung) | — | **162.088** (=151.079 PTN Akademik + 11.009 PTKIN, slide 3) | 162.116 (slide 9 + siaran pers 2026) | Total resmi 189.017 dan rincian per jenjang (15.758+24.061+149.198) menjumlah persis; 162.116+26.929=189.045 merusak total sebesar 28. Kaidah (3). | Tidak ada perubahan DB. Note downstream: jangan pakai 162.116 bersama total 189.017. Bila kolom daya tampung kelak ditambah, isi 162.088/26.929/189.017. |
| B-2 | Pendaftar KIP akademik 2026 (id 14 applicants) | 273.980 | **273.980** (slide 9 hasil) | 285.504 (tren slide 7), selisih 11.524 | Persen tercetak 19,67% = 53.897/273.980 memakai penyebut slide 9; definisi tren tampaknya lebih luas (±seorde KIP PTKIN) tanpa penjelasan. | Angka tetap; tambah note alternatif + peringatan definisi tren ≠ definisi hasil. |
| B-3 | Pendaftar KIP akademik 2025 (id 33 applicants) | NULL | **tetap NULL** (belum ada angka definisi-hasil dari dokumen resmi yang terunduh) | 253.351 (tren slide 7 paparan 2026); ±242.827 kutipan media atas paparan 2025, konsisten dengan persen siaran 20,82% | Mengisi 242.827 berarti mengimpor kutipan non-resmi; mengisi 253.351 mencampur definisi tren ke baris definisi hasil. Pengosongan saat ini keputusan hati-hati yang benar. | Angka tetap NULL; note wajib menyebut kedua alternatif + syarat pengisian: PDF paparan 2025 resmi ketemu. |
| B-4 | KIP diterima akademik 2025 (id 33 accepted) | 50.553 | **50.553** (siaran pers hasil 2025, dokumen tahun bersangkutan) | 48.051 (tren slide 11 paparan 2026), selisih 2.502 | Kaidah (1). Vokasi konsisten 9.467 di kedua dokumen. | Angka tetap; note alternatif. |
| B-5 | Total KIP diterima 2025 (id 32 accepted) | NULL | **60.020** (=50.553+9.467, turunan versi siaran) | 57.518 (versi tren 48.051+9.467) | Tahun lain total KIP diterima terisi sebagai turunan (2026: 64.471, 2024: 47.092); NULL di 2025 tidak konsisten dan downstream yang menjumlah id 33+34 tetap mendapat 60.020 tanpa peringatan. Lebih jujur diisi + ditandai turunan + alternatifnya. | **Ubah satu sel ini**: accepted NULL→60.020, `value_kind='derived_sum'`, note alternatif 57.518. |
| B-6 | Total diterima 2024 (id 35 accepted) | 156.434 | **156.434** (tren paparan 2026: 136.464+19.970) | 156.029 (kutipan siaran pers 2024 via situs PTN), selisih 405 | Kaidah (2)+(3): hanya tren yang dokumen resminya terunduh dan klasifikasinya konsisten dengan 2025/2026. Bukan klaim siaran 2024 salah secara historis. | Angka tetap; note alternatif. **Samakan rujukan lain**: `persebaran-sekolah-notes.md` memakai 156.029 sebagai total nasional 2024 — beri label "versi siaran 2024" atau ganti 156.434 supaya satu repo tidak punya dua angka nasional tanpa label. Persentase cakupan persebaran 2024 (0,8%) tidak berubah berarti. |
| B-7 | Pendaftar akademik/vokasi 2024 (id 41/42 applicants) | 677.490 / 61.289 | **677.490 / 61.289** (tren) | 659.217 / 112.599 (kutipan siaran 2024); selisih +18.273 / −51.310 | Klasifikasi akademik/vokasi 2024 tampaknya dihitung ulang dengan definisi tahun berikutnya; deret tren konsisten antar-tahun. Total pendaftar 702.312 sama di kedua versi. | Angka tetap; note alternatif + label definisi tren-2026 pada semua baris 2024. |
| B-8 | Diterima akademik/vokasi 2024 (id 41/42 accepted) | 136.464 / 19.970 | **136.464 / 19.970** (tren) | 126.421 / 29.608 (kutipan siaran 2024); selisih +10.043 / −9.638 | Sama B-7. | Angka tetap; note alternatif. |
| B-9 | KIP diterima akademik/vokasi/total 2024 (id 44/45/43 accepted) | 39.489 / 7.603 / 47.092 | **39.489 / 7.603 / 47.092** (tren; total turunan) | 39.056 / 10.315 / 49.371 (kutipan siaran 2024); selisih +433 / −2.712 / −2.279 | Sama B-7. | Angka tetap; note alternatif; id 43 `value_kind='derived_sum'`. |
| B-10 | Pendaftar KIP akademik 2024 (id 44 applicants) | 202.740 | **202.740** (tren slide 7) | tidak ada alternatif siaran; tetapi definisinya definisi tren yang lebih luas (lihat B-2: tren 202.740/253.351/285.504 vs hasil ?/±242.827/273.980) | Satu-satunya angka resmi yang ada. | Angka tetap; note peringatan jangan membuat tren KIP akademik mencampur definisi tren dan hasil. |
| B-11 | Daya tampung 2024 & 2025 | tidak tersimpan | 2025: **181.425** (155.179+26.246, konsisten per jenjang); 2024: **tidak ada kanonis** | 2024 kutipan siaran: akademik 132.450, vokasi 33.608, total turunan 166.058, belum terverifikasi PDF resmi | 2025 dua rincian menjumlah sama; 2024 hanya kutipan. | Tidak ada perubahan DB; 2024 jangan diimpor. |
| B-12 | Persentase KIP di siaran pers | tidak tersimpan (DB tidak menyimpan persen) | Penyebut kanonis = **pendaftar KIP** per jenis PTN: 2026 akademik 53.897/273.980=19,67%, vokasi 10.574/33.071=31,97%; 2025 akademik 20,82%, vokasi 32,87% | Bacaan keliru dari redaksi siaran: seolah dari total lulus (2026 akademik sebenarnya 53.897/155.543=34,65%). Kutipan siaran 2024 justru memakai penyebut total diterima (39.056/126.421=30,89%). | Redaksi sumber menyesatkan (temuan T7), angkanya sendiri benar. | Tidak ada perubahan DB; note di id 14/15/33/34: hitung persen sendiri, sebut penyebutnya. |
| B-13 | Sekolah finalisasi PDSS 2026 | tidak ada di aggregate_stats; hitungan DB schools finalized = 25.637 | **25.679** untuk konteks agregat resmi (slide 5 paparan 2026) | 25.637 hitungan snapshot DB, selisih 42 | Metrik/waktu pengambilan beda, sudah dicatat di notes jadwal; bukan salah salin. | Jangan menimpa satu sama lain; labeli sumbernya bila dikutip. |

Yang konsisten lintas dokumen dan tidak perlu keputusan: total pendaftar,
rincian jenis sekolah, eligible, diterima akademik/vokasi 2025–2026, daya
tampung total, KIP diterima 2026 (53.897+10.574=64.471, sama dengan paparan
KIPK; eligible KIP 33.045 + non-eligible 31.426 = 64.471).

## B.2 Baris turunan, dimensi tak boleh dijumlah, dan provenance

- **Turunan (`value_kind='derived_sum'`)**: id 1 (178.981), 13 (64.471),
  17 (173.028), 32 (60.020 sesudah B-5), 35 (156.434), 43 (47.092).
  Accepted total tidak tercetak sebagai satu angka di dokumen mana pun.
  Id 13 dikonfirmasi paparan KIPK slide 6 tetapi `source_url`-nya menunjuk
  paparan hasil; sebut konfirmasi KIPK di note id 13 (URL tidak perlu diganti).
- **Id 16 `kip_kuliah_eligible`**: eligible 33.045 adalah status bantuan
  DTSEN desil 1–4 di antara yang lulus KIP, **bukan** eligible SNBP.
  Note wajib; jangan dicampur dengan eligible id 1/17/35.
- **Dimensi tumpang tindih, bukan selisih**: applicants jenis PTN menjumlah
  melebihi total peserta (kelebihan 45.277 pada 2026, 42.856 pada 2025,
  36.467 pada 2024) karena satu peserta bisa memilih akademik+vokasi;
  applicants KIP akademik+vokasi melebihi total pendaftar KIP (kelebihan
  19.220 pada 2026, 18.560 pada 2024); pilihan 2 adalah subset peserta.
  Note "tidak aditif" pada baris jenis_ptn/pilihan/kip per jenis PTN.
  Accepted jenis PTN dan pilihan menjumlah persis ke total, itu yang aditif.
- **Jenjang 2025 (id 29–31)** applicants = pilihan pertama saja
  (24.520+61.665+690.330=776.515); pilihan kedua per jenjang tidak dimasukkan.
  Note supaya tidak dibaca sebagai semua pilihan.
- **Celah cakupan bukan kesalahan**: tidak ada provinsi asal, accepted per
  jenis sekolah/jenjang, applicants pilihan 2025, rincian pilihan/jenjang
  2024. Angka provinsi/pilihan dari kutipan media di lampiran
  `aggregate-notes.md` (termasuk rilis Pemprov Jatim 2026 yang internalnya
  tidak konsisten) tetap **jangan diimpor** sampai PDF resmi paparan
  2025/2024 ketemu.

## B.3 Kesimpulan agregat untuk koordinator

Dari 45 baris, **44 tidak berubah angkanya** — angka kanonis sudah yang
tersimpan. Satu-satunya perubahan angka yang diusulkan: id 32 accepted
NULL→60.020 (B-5). Selebihnya pekerjaan note/flag: tambah kolom `note` +
`value_kind`, isi note alternatif persis seperti kolom "Alternatif" tabel
B.1 untuk id 14, 32, 33, 35, 41, 42, 43, 44, 45, note turunan untuk
id 1, 13, 17, note definisi untuk id 16 dan 29–31, note tidak-aditif untuk
dimensi jenis_ptn/pilihan/kip. Daya tampung tetap di luar DB; bila kelak
ditambah, pakai kanonis B-1/B-11, bukan 162.116.

---

# C. Urutan penerapan yang disarankan (koordinator)

1. Backup DB, lalu satu migrasi: tambah `purity_flag` + `caveat_flags`
   (persebaran) dan `note` + `value_kind` (agregat).
2. Koreksi id 166 (10→18 + note rincian), reklasifikasi 7 baris
   partial→complete, isi flag 84 baris dari lampiran A.7.
3. Agregat id 32 accepted=60.020; isi note-note B.1/B.2.
4. Labeli 156.029 di `persebaran-sekolah-notes.md` sebagai versi siaran 2024
   (atau samakan ke 156.434) — perubahan dokumen, bukan DB.
5. Ekspor ulang CSV kedua tabel; verifikasi: jumlah total persebaran
   14.703, partial tersisa 18 baris (25−7), mixed_unseparated 4 baris
   berjumlah 447 terpisah dari jumlah SNBP mana pun.
6. Di luar pembersihan ini (perlu sumber/verifikasi baru, jangan ditebak):
   Kamal 107 vs 307, SMAN 34 21 vs 18, Sidoarjo 99/102 + Poltekkes,
   Banjarbaru 2025 kemurnian, Singosari/Gunungkidul selisih 1, outlier
   Banjarmasin, paparan resmi 2025/2024 untuk B-3 dan klasifikasi 2024.
