# Pembersihan UKT SNBP — analisis read-only, 27 Desember 2026

`snbp.db` tidak diubah (dibaca `mode=ro`; sha256 sebelum dan sesudah sama:
`094fb8c1e21cdd67f6acb5ce8b013668398c578e87705dcdb1c5d3ddef3beadf`).
Bahan: `AUDIT-triple-check.md` B-06/C-04, `LAPORAN-data-lanjutan.md`,
`raw/ukt-notes.md`, `raw/tuition_fees.csv`, `audit-parts/lapis1-2-integritas.md`
bagian UKT (T-05 dan §4), daftar prodi DB, dan logika pencocokan
`assemble_lanjutan.py` yang direplikasi persis.

## Hasil ringkas

- Mentah 7.093 baris = 6.005 masuk DB + 1.088 tak cocok. Reproduksi pencocokan
  assemble menghasilkan angka yang sama persis.
- Dari 1.088 baris tak cocok (118 nama prodi/kelompok): **996 baris / 106 prodi
  bisa masuk** (`raw/clean-ukt-masuk.csv`), **92 baris / 12 nama tetap sisa**
  (`raw/clean-ukt-sisa.csv`).
- Tingkat padanan masuk: **A 765 baris / 83 prodi** (harfiah, ejaan, singkatan,
  terjemahan langsung, kualifier kampus) dan **B 231 baris / 23 prodi** (ganti
  nama dengan kata inti sama + satu-satunya prodi PTN+jenjang sama yang belum
  tercakup, tanpa pesaing). Alasan per baris ada di kolom `alasan_padanan`;
  kalau mau paling konservatif, tingkat B bisa ditahan tanpa membatalkan A.
- Sisa 92 = ITB per fakultas 21, prodi tidak ada di daftar DB TA 2024 sebanyak
  71 (UNS 40, UB 13, Unair 10, UNY 8).
- Duplikat logis baris baru: **nol**, baik terhadap DB maupun sesama baris baru,
  baik dengan nilai mentah maupun sesudah normalisasi usulan di bawah.
- Kalau 996 baris dimasukkan apa adanya: DB jadi 7.001 baris / 707 prodi /
  10 PTN (ITB tetap 0). Cakupan tetap 10 dari 159 PTN; ini pembersihan
  pencocokan, bukan penambahan cakupan.

## 1. Tahun ajaran dan jalur per baris DB saat ini

### Nilai yang ada

| academic_year | pathway | Baris DB |
|---|---|---:|
| 2024/2025 | MANDIRI | 496 |
| 2024/2025 | SNBP/SNBT | 496 |
| 2025/2026 | NULL | 544 |
| 2025/2026 | KELAS_INTERNASIONAL | 4 |
| 2025/2026 | MANDIRI | 40 |
| 2025/2026 | SNBP/SNBT | 1.279 |
| 2026 | MANDIRI | 1.098 |
| 2026 | SNBP/SNBT | 592 |
| 2026/2027 | MANDIRI | 558 |
| 2026/2027 | SNBP/SNBT | 898 |

Per PTN (DB sekarang; mentah dalam kurung):

| PTN | Tahun mentah | Jalur | Prodi DB (mentah) | Baris DB (mentah) |
|---|---|---|---:|---:|
| Universitas Gadjah Mada | 2026/2027 | SNBP/SNBT 558, MANDIRI 558 | 93 (93) | 1.116 (1.116) |
| Universitas Airlangga | 2026/2027 | SNBP/SNBT | 52 (60) | 340 (388) |
| Universitas Brawijaya | 2026 | SNBP/SNBT 592, MANDIRI 370 | 74 (86) | 962 (1.118) |
| Universitas Sebelas Maret | 2026 | MANDIRI saja | 91 (103) | 728 (824) |
| Universitas Diponegoro | 2025/2026 | SNBP/SNBT | 65 (68) | 509 (533) |
| Universitas Hasanuddin | 2025/2026 | SNBP/SNBT 240, MANDIRI 30, KELAS_INTERNASIONAL 4 | 30 (85) | 274 (781) |
| Universitas Padjadjaran | 2025/2026 | SNBP/SNBT | 65 (72) | 520 (576) |
| Universitas Negeri Yogyakarta | 2025/2026 | NULL (tidak dibedakan) | 68 (82) | 544 (656) |
| Universitas Indonesia | 2025/2026 | SNBP/SNBT 10, MANDIRI 10 | 1 (2) | 20 (40) |
| Universitas Sumatera Utara | 2024/2025 | SNBP/SNBT 496, MANDIRI 496 | 62 (65) | 992 (1.040) |
| Institut Teknologi Bandung | 2026 | SNBT | 0 (3 kelompok fakultas) | 0 (21) |

### Seberapa kuat bukti tahunnya

Format campur bukan sekadar kosmetik: `2026` dan `2026/2027` tidak terbukti
bermakna sama dari berkas yang ada.

| Kelompok | Baris DB / mentah | Bukti di berkas | Status |
|---|---:|---|---|
| USU 2024/2025 | 992 / 1.040 | Note eksplisit "tarif mulai TA 2024/2025", SK Rektor 2024 | Tahun ajaran eksplisit |
| Unhas, Unpad, UI 2025/2026 | 814 / 1.397 | SK Rektor 2025 + tabel `ukt-notes.md` menyatakan 2025/2026 | Tahun ajaran dinyatakan notes |
| Undip 2025/2026 | 509 / 533 | Hanya nama berkas PDF resmi `...2025-2026.pdf`; isi PDF tidak menulis tahun | Tahun dari nama berkas, lebih lemah |
| UGM, Unair 2026/2027 | 1.456 / 1.504 | Tabel notes menyatakan 2026/2027; note/URL baris hanya menyebut UKT tahun 2026 (UGM) dan halaman SNBP (Unair) | Dinyatakan notes, basis barisnya tahun seleksi 2026 |
| UB, UNS `2026` (+ITB mentah) | 1.690 / 1.963 | UB Peraturan Rektor 118/2025 ditetapkan 31 Des 2025, tahun ajaran tidak ditulis eksplisit; UNS Seleksi Mandiri 2026 + SK 2026; ITB panduan daftar ulang SNBT 2026 | **Tahun ajaran tidak dinyatakan sumber**; yang diketahui tahun seleksi/peraturan 2026 |
| UNY 2025/2026 | 544 / 656 | Note menyebut Keputusan Rektor UNY No. 1.14/UN34/VI/2024, URL D4 `ukt-2024`; tidak ada penjelasan di berkas kenapa labelnya 2025/2026 | **Tidak terbukti dari berkas**; bisa saja tarif SK 2024 yang masih dipakai, bisa juga labelnya keliru — jangan ditebak ke 2024/2025 maupun dipertahankan sebagai fakta |

### Jalur: yang gabungan, yang hilang, yang tidak diketahui

- `SNBP/SNBT` gabungan 3.265 baris DB. Ini bukan "tidak diketahui": tarifnya
  dinyatakan sama untuk kedua jalur, jadi sah ditampilkan untuk SNBP asal
  label gabungannya ikut. Rinciannya: Unair 340 (halaman SNBP dan SNBT identik,
  eksplisit), UB 592 (Lampiran I jalur Seleksi Nasional), Undip 509, UGM 558,
  Unhas 240, UI 10 (SK 681/2025), Unpad 520, USU 496.
- Dua kebocoran label gabungan: Undip note-nya "jalur SNBP/SNBT/UM SBUB"
  (432 baris DB) dan untuk vokasi "SNBP/SNBT/UM SBUB/UM JPSV" (77 baris), dan
  Unhas SNBP/SNBT note-nya "berlaku SNBP, SNBT, dan Mandiri Prestasi" (240
  baris DB). Keberlakuan ke jalur Mandiri itu hilang dari kolom `pathway`.
  Unpad sebaliknya: URL sumbernya halaman SNBP (`smup.unpad.ac.id/snbp/`),
  label gabungan SNBP/SNBT datang dari notes, bukan dari note baris.
- `MANDIRI` 2.192 baris DB, subjalurnya hanya di `note`: UGM 558 UM CBT/PBU,
  UNS 728 Jalur Ujian, UB 370 Lampiran II Seleksi Mandiri, USU 496, Unhas 30
  Mandiri non-subsidi (UTBK/non-UTBK), UI 10 SK 682/2025.
- `KELAS_INTERNASIONAL` 4 baris DB (Unhas, WNI), tarif tunggal.
- **Tidak diketahui: UNY 544 baris DB / 656 mentah, `pathway` NULL/kosong.**
  Sumber tidak membedakan jalur. Note-nya menyebut IPI jalur Mandiri sesuai
  kesanggupan tanpa nominal, jadi tabel UKT ini tidak bisa diklaim khusus
  SNBP, SNBT, maupun Mandiri. NULL juga rawan hilang diam-diam saat difilter
  `pathway='SNBP/SNBT'`.
- `SNBT` tunggal hanya ada di mentah ITB (21 baris, tidak masuk DB).

### Kasus khusus

- **UNS hanya Mandiri.** DB 728 baris / 91 prodi, mentah 824 / 103, semuanya
  Mandiri Jalur Ujian 2026. Tidak ada UKT SNBP/SNBT UNS sama sekali di berkas.
  Sesudah 56 baris masuk pun tetap 784 / 98, hanya Mandiri. Menampilkannya di
  halaman SNBP tanpa label Mandiri akan menyesatkan.
- **UB Mandiri hanya golongan 4–8.** DB Mandiri 370 = 74 prodi × golongan
  4,5,6,7,8; SNBP/SNBT 592 = 74 × 1–8. Mentah 430/688 untuk 86 prodi.
  Golongan 1–3 Mandiri tidak ada di sumber, bukan Rp0. Sesudah baris masuk:
  Mandiri 425 / 85 prodi, tetap golongan 4–8.
- **UI Mandiri memakai nominal yang sama dengan SNBP/SNBT.** Untuk kedua prodi
  mentah (Kriminologi yang sudah di DB dan Kesejahteraan Sosial yang baru bisa
  masuk), amount per golongan 1–10 identik antarjalur: Rp500 ribu, 1 jt, 2 jt,
  3 jt, 4 jt, 5 jt, 7,5 jt, 10 jt, 12,5 jt, 14 jt. Bedanya IPI Mandiri:
  Rp0 golongan 1–2, Rp10 jt golongan 3–4, Rp12,5 jt golongan 5–8, Rp15 jt
  golongan 9–10; SNBP/SNBT IPI NULL. SK-nya beda (681 untuk SNBP/SNBT,
  682 UKT + 688 IPI untuk Mandiri), jadi dari berkas ini bukan bukti salah
  salin; tapi jangan didedup antarjalur dan jangan digeneralisasi ke prodi UI
  lain (note mentah sendiri melarang). Anomali lama tetap: skema IPI menyebut
  UKT 9–11, tabel UKT hanya sampai golongan 10, golongan 11 tidak ada barisnya.
- **IPI rentang menyembunyikan dua makna berbeda.** DB: NULL 4.179, rentang
  (min<max) 1.286, min=max>0 476, 0=0 eksplisit 64.
  - UGM Mandiri 558 baris semuanya rentang Rp20–30 jt yang sama: itu dua nilai
    pasti menurut bidang (sosial/humaniora Rp20 jt, sains/teknologi/kesehatan
    Rp30 jt, hanya bagi yang tidak mendapat UKT bersubsidi), tetapi pemetaan
    bidang per prodi tidak dieksplisitkan sumber. Menampilkan "IPI Rp20–30 jt"
    untuk prodi tertentu tanpa label bidang menyembunyikan bahwa nilai
    sebenarnya salah satu ujungnya.
  - UNS Mandiri 728 baris DB (+56 masuk) rentang antar-kelompok kemampuan
    IPI 1–3 (`ipi_min`=kelompok 1, `ipi_max`=kelompok 3); nilai kelompok 2
    hilang, dan rentang yang sama menempel di semua golongan UKT prodi itu,
    jadi IPI tidak terikat golongan UKT.
  - USU dan UI IPI per golongan UKT: min=max, terikat `group_no`, dengan 0
    eksplisit di golongan rendah (USU 62 baris DB, UI 2). Unhas Mandiri/Kelas
    Internasional IPI tunggal per prodi (min=max).
  - NULL campur makna: 3.265 baris SNBP/SNBT memang tanpa IPI, UB Mandiri 370
    IPI-nya diatur peraturan tersendiri dan belum diambil, UNY 544 IPI Mandiri
    sesuai kesanggupan tanpa nominal. NULL bukan 0 dan bukan "tidak ada".
- **Tarif tunggal menyamar sebagai golongan 1.** Unhas Mandiri + Kelas
  Internasional `group_no=1` bukan golongan: DB 34 baris, baris masuk menambah
  67 (55 Mandiri + 12 Kelas Internasional), total 101. Note mentah sudah
  eksplisit, tapi kolomnya tidak membedakan dari golongan 1 sungguhan.

### Usulan normalisasi (jangan tebak)

Tambah kolom penanda, jangan menimpa nilai mentah diam-diam:

| Kolom usulan | Isi |
|---|---|
| `academic_year` | Hanya format `YYYY/YYYY`, hanya bila tahun ajaran dinyatakan sumber/notes. Selain itu NULL |
| `year_label_raw` | Label apa adanya: `2026`, `2025/2026`, dst |
| `year_basis` | `eksplisit_sumber` / `dinyatakan_notes` / `nama_berkas` / `tahun_seleksi_tanpa_TA_eksplisit` / `tidak_terbukti` |
| `pathway` | Token tanpa NULL: `SNBP/SNBT`, `MANDIRI`, `KELAS_INTERNASIONAL`, `SNBT`, `TIDAK_DIBEDAKAN_SUMBER` |
| `pathway_detail` | Subjalur dari note: `UM_CBT_PBU`, `JALUR_UJIAN`, `MANDIRI_NON_SUBSIDI`, `LAMPIRAN_II_SELEKSI_MANDIRI`, dst |
| `also_applies_to` | Keberlakuan tambahan dari note: Undip `UM_SBUB` (+`UM_JPSV` vokasi), Unhas `MANDIRI_PRESTASI` |
| `group_kind` | `golongan` / `tarif_tunggal` |
| `ipi_status` | `per_golongan` / `tunggal` / `rentang_bidang_belum_dipetakan` / `rentang_kemampuan_1_3` / `tidak_ada_jalur_ini` / `belum_diambil` / `sesuai_kesanggupan_tanpa_nominal` |

Penerapan per kelompok:

- USU, Unhas, Unpad, UI: `academic_year` tetap, basis eksplisit/dinyatakan notes.
- Undip: tetap 2025/2026, basis `nama_berkas`.
- UGM, Unair: tetap 2026/2027, basis `dinyatakan_notes` (basis baris tahun
  seleksi 2026 dicatat di note tampilan bila perlu).
- **UB, UNS, ITB: `academic_year=NULL`, `year_label_raw='2026'`, basis
  `tahun_seleksi_tanpa_TA_eksplisit`.** Tampil sebagai "Seleksi/peraturan 2026,
  tahun ajaran tidak dinyatakan sumber", bukan "2026/2027". Ini menyentuh
  1.690 baris DB + 199 baris masuk (UB 143, UNS 56). Kalau judul SK UNS /
  lampiran peraturan UB nanti terverifikasi menyebut tahun ajaran/angkatan,
  baru diisi.
- **UNY: `academic_year=NULL`, `year_label_raw='2025/2026'`, basis
  `tidak_terbukti`**, pathway `TIDAK_DIBEDAKAN_SUMBER`. Tampil sebagai "Tahun
  ajaran belum terverifikasi (label mentah 2025/2026, SK 2024); jalur tidak
  dibedakan sumber". Menyentuh 544 baris DB + 104 baris masuk. Verifikasi
  judul Keputusan Rektor 1.14/UN34/VI/2024 akan menyelesaikan ini sekali jalan.
- Tampilan selalu memasangkan nominal dengan tahun (atau label tidak
  diketahui) + jalur. Membandingkan antar-PTN tanpa itu menyesatkan, terutama
  USU 2024/2025 vs UGM/Unair 2026/2027 dan UNS Mandiri vs SNBP PTN lain.

CSV masuk mempertahankan nilai mentah apa adanya (termasuk `2026` dan pathway
kosong UNY) supaya konsisten dengan DB sekarang. Normalisasi di atas, kalau
disetujui, diterapkan serentak ke baris lama dan baru, bukan hanya baris baru.

## 2. 1.088 baris tak cocok: pengelompokan dan pencocokan ulang

Alasan awal tak cocok semuanya satu: nama prodi mentah tidak sama persis
(sesudah normalisasi assemble) dengan nama prodi DB di PTN yang sama. Rinciannya
per PTN: Unhas 507 (nama Inggris), UB 156, UNY 112, UNS 96, Unpad 56, Unair 48,
USU 48, Undip 24, ITB 21 (per fakultas), UI 20.

Kriteria pencocokan ulang, hanya dari berkas mentah + daftar prodi DB:

- **Tingkat A**: nama sama sesudah ejaan/spasi/tanda baca, singkatan yang
  kepanjangannya tunggal (Pend., PJKR, IPA, FIKKIA, PSDKU+kota, &/dan, K3),
  awalan Ilmu yang dibuang sumber, kualifier kampus, atau terjemahan
  Inggris→Indonesia langsung. Target ada di PTN dan jenjang yang sama.
- **Tingkat B**: ganti nama dengan kata inti sama (Teknologi/Teknik Bioproses,
  Pendidikan Teknik/Tata Boga, Keteknikan/Teknik Pertanian, nomenklatur
  Kedokteran Gigi/Pendidikan Dokter Gigi kode 12201 dan Pendidikan
  Dokter/Kedokteran kode 11201 yang kedua namanya terbukti ada antar-PTN di DB)
  **dan** target adalah satu-satunya prodi PTN+jenjang sama yang belum tercakup
  baris mentah lain, tanpa kandidat pesaing. Bukti eliminasi ini kuat di PTN
  yang daftar mentahnya nyaris lengkap: Unhas 55 nama tak cocok berpadanan
  satu-satu dengan 55 dari 59 prodi DB yang belum tercakup (sisa 4: D3
  Keperawatan, D4 Komunikasi Digital, Ilmu Perpustakaan dan Sains Informasi,
  Pemuliaan dan Bioteknologi Tanaman), UB 11 dari 12 (sisa Teknik Biomedik),
  UNY 13 dari 14, Unpad 7 dari 8.
- Tidak dipadankan bila prodi tidak ada di daftar DB, kandidat terdekat beda
  kata inti/jenjang, atau barisnya bukan prodi. Itu 92 baris sisa.

Hasil per PTN:

| PTN | Tak cocok | Masuk | Sisa | Prodi masuk / sisa |
|---|---:|---:|---:|---|
| Universitas Hasanuddin | 507 | 507 | 0 | 55 / 0 |
| Universitas Brawijaya | 156 | 143 | 13 | 11 / 1 |
| Universitas Negeri Yogyakarta | 112 | 104 | 8 | 13 / 1 |
| Universitas Sebelas Maret | 96 | 56 | 40 | 7 / 5 |
| Universitas Padjadjaran | 56 | 56 | 0 | 7 / 0 |
| Universitas Airlangga | 48 | 38 | 10 | 6 / 2 |
| Universitas Sumatera Utara | 48 | 48 | 0 | 3 / 0 |
| Universitas Diponegoro | 24 | 24 | 0 | 3 / 0 |
| Institut Teknologi Bandung | 21 | 0 | 21 | 0 / 3 kelompok |
| Universitas Indonesia | 20 | 20 | 0 | 1 / 0 |
| **Total** | **1.088** | **996** | **92** | **106 / 12** |

### UI tinggal 1 prodi: kenapa, dan apakah ada baris lain

Mentah UI hanya 2 prodi FISIP, 40 baris: Kriminologi dan Kesejahteraan Sosial,
masing-masing SNBP/SNBT 10 + Mandiri 10. Kriminologi sama persis dengan DB
(id 1313) jadi masuk; Kesejahteraan Sosial gagal karena nama DB-nya Ilmu
Kesejahteraan Sosial (id 1302). Itu satu-satunya sebab UI tinggal 1 prodi di
DB, dan 20 barisnya bisa dipadankan pasti (awalan Ilmu dibuang sumber fakultas,
satu-satunya prodi kesejahteraan sosial S1 UI; pola yang sama di Unpad).
Tidak ada baris UI lain di mentah: sesudah ini UI 2 prodi / 40 baris, tetap
parsial dan tidak boleh digeneralisasi ke prodi UI lain.

### ITB per fakultas: tetap di luar

21 baris ITB adalah 3 kelompok fakultas/sekolah × golongan 1–7, jalur SNBT,
tahun label 2026. Note mentah eksplisit "tarif per fakultas/sekolah, BUKAN per
prodi". Tanpa daftar resmi pemetaan fakultas→prodi (termasuk kampus Cirebon dan
prodi yang fakultasnya ambigu), memecahnya ke 53 prodi S1 DB akan mengarang
padanan. Tetap sisa; kalau mau ditampilkan, perlu tabel terpisah tingkat
fakultas, bukan `tuition_fees` per prodi.

### Kamus alias Unhas (Inggris → Indonesia) dan padanan PTN lain

Semua target terverifikasi ada di PTN dan jenjang yang sama dengan baris mentah,
satu-satu (tidak ada dua nama mentah menuju prodi DB yang sama), dan target
belum punya baris UKT di DB.

#### Universitas Hasanuddin (507 baris, 55 prodi)

| Nama mentah | Jenjang | Prodi DB tujuan | ID | Tingkat | Baris | Alasan |
|---|---|---|---:|---|---:|---|
| Animal Husbandry Agribusiness | D4 | Agribisnis Peternakan | 1166 | A | 9 | Animal Husbandry = Peternakan; urutan kata Inggris-Indonesia |
| Budidaya Laut dan Pantai | D4 | Budi Daya Laut dan Pantai | 1167 | A | 9 | Spasi Budi Daya/Budidaya saja (nama mentah sudah Indonesia) |
| Dental Therapist | D4 | Terapi Gigi | 1177 | A | 9 | Terjemahan langsung Dental Therapist = Terapi Gigi |
| Extractive Metallurgy Technology | D4 | Teknologi Metalurgi Ekstraksi | 1173 | A | 9 | Terjemahan langsung: Extractive Metallurgy = Metalurgi Ekstraksi |
| Food Agribusiness | D4 | Agribisnis Pangan | 1165 | A | 9 | Terjemahan langsung: Food = Pangan, urutan kata Inggris-Indonesia |
| Food Product Technology | D4 | Teknologi Produksi Tanaman Pangan | 1175 | B | 9 | Food = Pangan; sesudah padanan D4 lain, satu-satunya D4 Unhas yang belum tercakup selain Komunikasi Digital dan Teknologi Produksi Ternak (diambil Livestock Product Technology) |
| Livestock Product Technology | D4 | Teknologi Produksi Ternak | 1176 | B | 9 | Livestock = Ternak, Product = Produksi; satu-satunya prodi produksi ternak D4 Unhas |
| Remote Sensing and Geographic Information System (GIS) | D4 | Penginderaan Jauh Dan Sistem Informasi Geografis | 1171 | A | 9 | Terjemahan langsung Remote Sensing = Penginderaan Jauh, GIS = Sistem Informasi Geografis |
| Technology and Post Harvest Aquaculture | D4 | Teknologi Akuakultur Dan Pasca Panen Perikanan | 1172 | A | 9 | Terjemahan langsung: Post Harvest = Pasca Panen, Aquaculture = Akuakultur/Perikanan; urutan kata beda |
| Tourism Destinations | D4 | Destinasi Pariwisata | 1168 | A | 9 | Terjemahan langsung Tourism Destinations = Destinasi Pariwisata |
| Veterinary Paramedic | D4 | Paramedik Veteriner | 1170 | A | 9 | Terjemahan langsung Veterinary Paramedic = Paramedik Veteriner |
| Accounting | S1 | Akuntansi | 1183 | A | 10 | Terjemahan langsung Accounting = Akuntansi |
| Actuarial Science | S1 | Aktuaria | 1182 | A | 9 | Terjemahan langsung Actuarial Science = Aktuaria/Ilmu Aktuaria; nama DB Unhas Aktuaria |
| Agribusiness | S1 | Agribisnis | 1179 | A | 9 | Terjemahan langsung Agribusiness = Agribisnis |
| Agrotechnology | S1 | Agroteknologi | 1181 | A | 9 | Terjemahan langsung Agrotechnology = Agroteknologi |
| Animal Science | S1 | Peternakan | 1224 | B | 9 | Animal Science = ilmu peternakan; satu-satunya prodi peternakan S1 Unhas (Agribisnis Peternakan D4 beda jenjang) |
| Aquaculture | S1 | Budidaya Perairan | 1189 | B | 9 | Aquaculture = budidaya perairan; kode 54243 bernama Akuakultur di PTN lain DB dan Budidaya Perairan di Unhas |
| Aquatic Resources Management | S1 | Manajemen Sumber Daya Perairan | 1216 | A | 9 | Terjemahan langsung: Aquatic Resources = Sumber Daya Perairan, Management = Manajemen |
| Architecture Engineering | S1 | Arsitektur | 1186 | B | 10 | Architecture Engineering = teknik arsitektur; satu-satunya prodi arsitektur S1 Unhas |
| Biology | S1 | Biologi | 1188 | A | 9 | Terjemahan langsung Biology = Biologi |
| Chemistry | S1 | Kimia | 1213 | A | 9 | Terjemahan langsung Chemistry = Kimia |
| Civil Engineering | S1 | Teknik Sipil | 1249 | A | 10 | Terjemahan langsung Civil Engineering = Teknik Sipil |
| Dental Science | S1 | Pendidikan Dokter Gigi | 1222 | B | 10 | Dental Science = kedokteran gigi, nomenklatur S1 kode 12201 Pendidikan Dokter Gigi; satu-satunya prodi gigi S1 Unhas (Terapi Gigi D4 beda jenjang) |
| Electrical Engineering | S1 | Teknik Elektro | 1237 | A | 9 | Terjemahan langsung Electrical Engineering = Teknik Elektro |
| Environmental Engineering | S1 | Teknik Lingkungan | 1243 | A | 9 | Terjemahan langsung Environmental Engineering = Teknik Lingkungan |
| Fisheries Product Technology | S1 | Teknologi Hasil Perikanan | 1251 | A | 9 | Terjemahan langsung: Fisheries Product = Hasil Perikanan |
| Fisheries Resources Utilization | S1 | Pemanfaatan Sumber Daya Perikanan | 1219 | A | 9 | Terjemahan langsung: Utilization = Pemanfaatan, Fisheries Resources = Sumber Daya Perikanan |
| Food Science and Technology | S1 | Ilmu  dan Teknologi Pangan | 1197 | A | 9 | Terjemahan langsung: Food Science and Technology = Ilmu dan Teknologi Pangan (nama DB ber-spasi ganda) |
| Geological Engineering | S1 | Teknik Geologi | 1239 | A | 10 | Terjemahan langsung Geological Engineering = Teknik Geologi |
| Geophysics | S1 | Geofisika | 1195 | A | 9 | Terjemahan langsung Geophysics = Geofisika |
| Industrial Engineering | S1 | Teknik Industri | 1240 | A | 9 | Terjemahan langsung Industrial Engineering = Teknik Industri |
| Informatics Engineering | S1 | Teknik Informatika | 1241 | A | 10 | Terjemahan langsung Informatics Engineering = Teknik Informatika |
| Information Systems | S1 | Sistem Informasi | 1234 | A | 9 | Terjemahan langsung Information Systems = Sistem Informasi |
| Islamic Economics and Business | S1 | Ekonomi dan Bisnis Islam | 1190 | A | 9 | Terjemahan langsung Islamic Economics and Business = Ekonomi dan Bisnis Islam |
| Management | S1 | Manajemen | 1215 | A | 10 | Terjemahan langsung Management = Manajemen |
| Marine Science | S1 | Ilmu Kelautan | 1201 | A | 9 | Terjemahan langsung Marine Science = Ilmu Kelautan |
| Marine Systems Engineering | S1 | Teknik Sistem Perkapalan | 1250 | B | 9 | Marine Systems = Sistem Perkapalan; beda dari Naval Architecture Engineering = Teknik Perkapalan dan Ocean Engineering = Teknik Kelautan, ketiganya ada di mentah dan DB |
| Mathematics | S1 | Matematika | 1217 | A | 9 | Terjemahan langsung Mathematics = Matematika |
| Mechanical Engineering | S1 | Teknik Mesin | 1244 | A | 9 | Terjemahan langsung Mechanical Engineering = Teknik Mesin |
| Medicine | S1 | Kedokteran | 1209 | A | 10 | Terjemahan langsung Medicine = Kedokteran (S1) |
| Metallurgical and Materials Engineering | S1 | Teknik Metalurgi Dan Material | 1245 | A | 9 | Terjemahan langsung Metallurgical and Materials Engineering = Teknik Metalurgi dan Material |
| Mining Engineering | S1 | Teknik Pertambangan | 1247 | A | 9 | Terjemahan langsung Mining Engineering = Teknik Pertambangan |
| Naval Architecture Engineering | S1 | Teknik Perkapalan | 1246 | B | 9 | Naval Architecture = Teknik Perkapalan; beda dari Architecture Engineering = Arsitektur dan Marine Systems Engineering = Teknik Sistem Perkapalan |
| Nursing | S1 | Ilmu Keperawatan | 1202 | A | 10 | Nursing S1 = Ilmu Keperawatan; Keperawatan D3 beda jenjang dari mentah S1 |
| Nutrition | S1 | Ilmu Gizi | 1198 | A | 10 | Terjemahan langsung Nutrition = Ilmu Gizi |
| Ocean Engineering | S1 | Teknik Kelautan | 1242 | A | 9 | Terjemahan langsung Ocean Engineering = Teknik Kelautan |
| Pharmacy | S1 | Farmasi | 1192 | A | 10 | Terjemahan langsung Pharmacy = Farmasi |
| Physics | S1 | Fisika | 1193 | A | 9 | Terjemahan langsung Physics = Fisika |
| Physiotherapy | S1 | Fisioterapi | 1194 | A | 9 | Terjemahan langsung Physiotherapy = Fisioterapi (S1; profesi beda jenjang) |
| Plant Protection | S1 | Proteksi Tanaman | 1225 | A | 9 | Terjemahan langsung Plant Protection = Proteksi Tanaman |
| Public Health | S1 | Kesehatan Masyarakat | 1212 | A | 10 | Terjemahan langsung Public Health = Kesehatan Masyarakat |
| Sastra Prancis | S1 | Sastra Perancis | 1233 | A | 9 | Ejaan Prancis/Perancis; sisa nama sama persis (nama mentah sudah Indonesia) |
| Soil Science | S1 | Ilmu Tanah | 1208 | A | 9 | Terjemahan langsung Soil Science = Ilmu Tanah |
| Statistics | S1 | Statistika | 1236 | A | 9 | Terjemahan langsung Statistics = Statistika |
| Urban and Regional Planning Engineering | S1 | Perencanaan Wilayah Dan Kota | 1223 | B | 9 | Urban = Kota, Regional = Wilayah, Planning = Perencanaan; akhiran Engineering tidak ada di nama DB, satu-satunya prodi perencanaan wilayah/kota Unhas |

#### Universitas Brawijaya (143 baris, 11 prodi)

| Nama mentah | Jenjang | Prodi DB tujuan | ID | Tingkat | Baris | Alasan |
|---|---|---|---:|---|---:|---|
| Administrasi Bisnis (d.h Kesekretariatan) | D3 | Administrasi Bisnis | 724 | A | 13 | Nama utama sebelum "(d.h ...)" sama persis; satu-satunya D3 Administrasi Bisnis |
| Teknologi Informasi (d.h Teknik Komputer) | D3 | Teknologi Informasi | 726 | A | 13 | Nama utama sebelum "(d.h ...)" sama persis; satu-satunya D3 Teknologi Informasi (S1 Teknologi Informasi beda jenjang, sudah punya seri sendiri) |
| Agribisnis (PSDKU Kediri) | S1 | Agribisnis (Kampus Kota Kediri) | 733 | A | 13 | PSDKU Kediri = Kampus Kota Kediri; nama prodi sama, beda dari kampus utama yang sudah punya seri sendiri di mentah |
| Agroekoteknologi (PSDKU Kediri) | S1 | Agroekoteknologi (Kampus Kota Kediri) | 736 | A | 13 | PSDKU Kediri = Kampus Kota Kediri; nama prodi sama, beda dari kampus utama yang sudah punya seri sendiri di mentah |
| Akuakultur (PSDKU Kediri) | S1 | Akuakultur (Kampus Kota Kediri) | 737 | A | 13 | PSDKU Kediri = Kampus Kota Kediri; nama prodi sama, beda dari kampus utama yang sudah punya seri sendiri di mentah |
| Kedokteran Gigi | S1 | Pendidikan Dokter Gigi | 777 | B | 13 | Nomenklatur S1 kedokteran gigi: kode PDDikti 12201 bernama Kedokteran Gigi di sebagian PTN DB dan Pendidikan Dokter Gigi di PTN lain; satu-satunya prodi gigi S1 UB yang belum tercakup |
| Peternakan (PSDKU Kediri) | S1 | Peternakan (Kampus kota Kediri) | 783 | A | 13 | PSDKU Kediri = Kampus Kota Kediri; nama prodi sama, beda dari kampus utama yang sudah punya seri sendiri di mentah |
| Sosial Ekonomi Perikanan (PSDKU Kediri) | S1 | Sosial Ekonomi Perikanan (Kampus Kota Kediri) | 791 | A | 13 | PSDKU Kediri = Kampus Kota Kediri; nama prodi sama, beda dari kampus utama yang sudah punya seri sendiri di mentah |
| Teknik Pertanian dan Biosistem | S1 | Teknik Pertanian | 804 | B | 13 | Kata inti Teknik Pertanian sama, mentah menambah "dan Biosistem"; satu-satunya prodi teknik pertanian UB, belum tercakup |
| Teknologi Bioproses | S1 | Teknik Bioproses | 794 | B | 13 | Kata inti Bioproses sama, awalan Teknologi/Teknik berganti; satu-satunya prodi bioproses UB, belum tercakup |
| Teknologi Pangan | S1 | Ilmu dan Teknologi Pangan | 753 | B | 13 | Kata inti Teknologi Pangan sama, DB menambah awalan Ilmu dan; satu-satunya prodi pangan UB yang belum tercakup (Teknologi Hasil Perikanan/Industri Pertanian sudah punya seri sendiri) |

#### Universitas Negeri Yogyakarta (104 baris, 13 prodi)

| Nama mentah | Jenjang | Prodi DB tujuan | ID | Tingkat | Baris | Alasan |
|---|---|---|---:|---|---:|---|
| Pengelolaan Usaha Rekresasi | D4 | Pengelolaan Usaha Rekreasi | 2761 | A | 8 | Ejaan Rekresasi/Rekreasi; sisa nama sama persis |
| Pengobatan Traditional Indonesia | D4 | Pengobatan Tradisional Indonesia | 2762 | A | 8 | Ejaan Traditional/Tradisional; sisa nama sama persis |
| Tata Rias & Kecantikan | D4 | Tata Rias dan Kecantikan | 2766 | A | 8 | & = dan; sisa nama sama persis |
| Teknik Otomotif | D4 | Mesin Otomotif | 2760 | B | 8 | Kata inti Otomotif sama; sesudah tiga padanan D4 lain, satu-satunya D4 UNY yang belum tercakup |
| PJKR | S1 | Pendidikan Jasmani, Kesehatan Dan Rekreasi | 2806 | A | 8 | PJKR adalah singkatan Pendidikan Jasmani, Kesehatan dan Rekreasi; satu-satunya prodi itu di UNY |
| Pend. Jasmani Sekolah Dasar | S1 | Pendidikan Jasmani Sekolah Dasar | 2805 | A | 8 | Pend. = Pendidikan; sisa nama sama persis |
| Pend. Kepelatihan Olahraga | S1 | Pendidikan Kepelatihan Olahraga | 2807 | A | 8 | Pend. = Pendidikan; sisa nama sama persis |
| Pend. Seni Kerajinan (Pend. Kriya) | S1 | Pendidikan Kriya | 2809 | A | 8 | Nama dalam kurung mentah sendiri menyebut Pend. Kriya |
| Pend. Teknik Sipil & Perencanaan | S1 | Pendidikan Teknik Sipil dan Perencanaan | 2827 | A | 8 | Pend. = Pendidikan, & = dan; sisa nama sama persis |
| Pendidikan IPA | S1 | Pendidikan Ilmu Pengetahuan Alam | 2803 | A | 8 | IPA = Ilmu Pengetahuan Alam; satu-satunya prodi itu di UNY (Pendidikan IPS beda) |
| Pendidikan Luar Sekolah | S1 | Pendidikan Nonformal | 2812 | B | 8 | Nama lama Pendidikan Luar Sekolah = Pendidikan Nonformal; sesudah padanan lain, satu-satunya prodi pendidikan UNY yang belum tercakup selain PGSD Pendidikan Jasmani, tanpa pesaing kata inti |
| Pendidikan Teknik Boga | S1 | Pendidikan Tata Boga | 2819 | B | 8 | Kata inti Boga sama, Teknik/Tata berganti; satu-satunya prodi boga S1 UNY yang belum tercakup (D4 Tata Boga beda jenjang, sudah punya seri sendiri) |
| Pendidikan Teknik Busana | S1 | Pendidikan Tata Busana | 2820 | B | 8 | Kata inti Busana sama, Teknik/Tata berganti; satu-satunya prodi busana S1 UNY yang belum tercakup (D4 Tata Busana beda jenjang, sudah punya seri sendiri) |

#### Universitas Sebelas Maret (56 baris, 7 prodi)

| Nama mentah | Jenjang | Prodi DB tujuan | ID | Tingkat | Baris | Alasan |
|---|---|---|---:|---|---:|---|
| Budidaya Ternak | D3 | Budi Daya Ternak | 3495 | A | 8 | Spasi Budi Daya/Budidaya saja |
| PSDKU Akuntansi | D3 | Akuntansi (Kampus Kab. Madiun) | 3492 | B | 8 | Mentah juga memuat Akuntansi D3 kampus utama (sudah masuk DB); DB hanya punya dua Akuntansi D3, jadi PSDKU adalah varian Kampus Kab. Madiun |
| PSDKU Teknik Informatika | D3 | Teknik Informatika K. Kab. Madiun | 3510 | B | 8 | PSDKU = di luar kampus utama; DB hanya punya Teknik Informatika D3 polos (kampus utama) dan K. Kab. Madiun, jadi PSDKU adalah varian Madiun |
| Ilmu Administrasi Negara (Kampus Kabupaten Kebumen) | S1 | Ilmu Administrasi Negara PSDKU (Kampus Kabupaten Kebumen) | 3545 | A | 8 | Nama + kampus Kebumen sama, DB menambah PSDKU; beda dari kampus utama yang sudah punya seri sendiri |
| Informatika (Kampus Kabupaten Kebumen) | S1 | Informatika PSDKU (Kampus Kabupaten Kebumen) | 3553 | A | 8 | Nama + kampus Kebumen sama, DB menambah PSDKU; beda dari Informatika kampus utama yang sudah punya seri sendiri |
| Pendidikan Dokter | S1 | Kedokteran | 3555 | B | 8 | Nomenklatur S1 kedokteran kode 11201: bernama Pendidikan Dokter di USU/UI DB dan Kedokteran di UNS; satu-satunya prodi kedokteran S1 UNS |
| Pendidikan Teknik Informatika dan Komputer | S1 | Pendidikan Teknik Informatika & Komputer | 3583 | A | 8 | dan = &; sisa nama sama persis |

#### Universitas Padjadjaran (56 baris, 7 prodi)

| Nama mentah | Jenjang | Prodi DB tujuan | ID | Tingkat | Baris | Alasan |
|---|---|---|---:|---|---:|---|
| Agrotekno-preneur | D4 | Agroteknopreneur | 2896 | A | 8 | Tanda hubung/ejaan saja |
| Administrasi Bisnis | S1 | Ilmu Administrasi Bisnis | 2922 | A | 8 | Sumber membuang awalan Ilmu; varian K. Pangandaran sudah punya seri sendiri di mentah, jadi ini kampus utama |
| Kedokteran Gigi | S1 | Pendidikan Dokter Gigi | 2942 | B | 8 | Nomenklatur S1 kedokteran gigi kode 12201 (Kedokteran Gigi vs Pendidikan Dokter Gigi antar-PTN di DB); satu-satunya prodi gigi S1 Unpad yang belum tercakup |
| Keperawatan | S1 | Ilmu Keperawatan | 2927 | A | 8 | Sumber membuang awalan Ilmu; varian K. Pangandaran sudah punya seri sendiri di mentah, jadi ini kampus utama |
| Kesejahteraan Sosial | S1 | Ilmu Kesejahteraan Sosial | 2928 | A | 8 | Sumber membuang awalan Ilmu; satu-satunya prodi kesejahteraan sosial S1 Unpad |
| Perikanan Laut Tropis | S1 | Perikanan Laut Tropis K Pangandaran | 2945 | A | 8 | Nama inti sama persis; di DB prodi ini hanya ada sebagai K Pangandaran, kualifier kampus hilang di mentah |
| Peternakan PSDKU Pangandaran | S1 | Peternakan K. Pangandaran | 2948 | A | 8 | PSDKU Pangandaran = K. Pangandaran; beda dari Peternakan kampus utama yang sudah punya seri sendiri |

#### Universitas Airlangga (38 baris, 6 prodi)

| Nama mentah | Jenjang | Prodi DB tujuan | ID | Tingkat | Baris | Alasan |
|---|---|---|---:|---|---:|---|
| Kesehatan dan Keselamatan Kerja | D4 | Keselamatan dan Kesehatan Kerja | 474 | A | 5 | Urutan kata Kesehatan/Keselamatan tertukar; satu-satunya D4 dengan kata yang sama (varian D3 beda jenjang) |
| Teknologi Laboratorium Medis | D4 | Teknologi Laboratorium Medik | 481 | A | 5 | Medis/Medik sinonim; satu-satunya D4 laboratorium di Unair |
| Akuakultur (FIKKIA Banyuwangi) | S1 | Akuakultur Fakultas Ilmu Kesehatan, Kedokteran, dan Ilmu Alam Banyuwangi | 487 | A | 7 | Singkatan FIKKIA = Fakultas Ilmu Kesehatan, Kedokteran, dan Ilmu Alam; nama prodi + Banyuwangi sama, beda dari prodi kampus utama yang sudah punya seri sendiri di mentah |
| Kedokteran (FIKKIA Banyuwangi) | S1 | Kedokteran Fakultas Ilmu Kesehatan, Kedokteran, dan Ilmu Alam Banyuwangi | 508 | A | 7 | Singkatan FIKKIA = Fakultas Ilmu Kesehatan, Kedokteran, dan Ilmu Alam; nama prodi + Banyuwangi sama, beda dari prodi kampus utama yang sudah punya seri sendiri di mentah |
| Kedokteran Hewan (FIKKIA Banyuwangi) | S1 | Kedokteran Hewan Fakultas Ilmu Kesehatan, Kedokteran, dan Ilmu Alam Banyuwangi | 511 | A | 7 | Singkatan FIKKIA = Fakultas Ilmu Kesehatan, Kedokteran, dan Ilmu Alam; nama prodi + Banyuwangi sama, beda dari prodi kampus utama yang sudah punya seri sendiri di mentah |
| Kesehatan Masyarakat (FIKKIA Banyuwangi) | S1 | Kesehatan Masyarakat Fakultas Ilmu Kesehatan, Kedokteran, dan Ilmu Alam Banyuwangi | 514 | A | 7 | Singkatan FIKKIA = Fakultas Ilmu Kesehatan, Kedokteran, dan Ilmu Alam; nama prodi + Banyuwangi sama, beda dari prodi kampus utama yang sudah punya seri sendiri di mentah |

#### Universitas Sumatera Utara (48 baris, 3 prodi)

| Nama mentah | Jenjang | Prodi DB tujuan | ID | Tingkat | Baris | Alasan |
|---|---|---|---:|---|---:|---|
| Metrologi dan Instrumentasi | D3 | Metrologi Dan Instrumetasi | 3883 | A | 16 | Ejaan DB Instrumetasi kurang n; sisa nama sama persis |
| Ilmu dan Teknologi Pangan | S1 | Teknologi Pangan | 3950 | B | 16 | Kata inti Teknologi Pangan sama, mentah menambah awalan Ilmu dan; satu-satunya prodi pangan S1 USU yang belum tercakup |
| Keteknikan Pertanian | S1 | Teknik Pertanian dan Biosistem | 3947 | B | 16 | Keteknikan Pertanian = teknik pertanian; satu-satunya prodi teknik pertanian S1 USU yang belum tercakup (Teknik Pertambangan beda kata inti) |

#### Universitas Diponegoro (24 baris, 3 prodi)

| Nama mentah | Jenjang | Prodi DB tujuan | ID | Tingkat | Baris | Alasan |
|---|---|---|---:|---|---:|---|
| Administrasi Publik (Kampus Rembang) | S1 | Administrasi Publik (Kampus Kab Rembang) | 904 | A | 8 | Kualifier kampus Rembang sama (DB menambah Kab); beda dari kampus utama yang sudah punya seri sendiri |
| Keselamatan dan Kesehatan Kerja (K3) | S1 | Keselamatan dan Kesehatan Kerja | 932 | A | 8 | Sama persis selain singkatan (K3) dalam kurung |
| Teknologi Bisnis Perikanan Dan Kelautan (Kampus Jepara) | S1 | Teknologi dan Bisnis Perikanan dan Kelautan | 957 | A | 8 | Kata sama, urutan Teknologi Bisnis/Teknologi dan Bisnis; kualifier Kampus Jepara hanya di mentah, satu-satunya prodi ini di Undip |

#### Universitas Indonesia (20 baris, 1 prodi)

| Nama mentah | Jenjang | Prodi DB tujuan | ID | Tingkat | Baris | Alasan |
|---|---|---|---:|---|---:|---|
| Kesejahteraan Sosial | S1 | Ilmu Kesejahteraan Sosial | 1302 | A | 20 | Sumber fakultas membuang awalan Ilmu; satu-satunya prodi kesejahteraan sosial S1 UI (pola sama Unpad) |

### Sisa 92 baris

| PTN | Nama mentah | Jenjang | Baris | Alasan sisa |
|---|---|---|---:|---|
| Institut Teknologi Bandung | FITB, FTTM, FMIPA-IPA, FSRD, FTI, FTMD, FTSL, SAPPK, SITH, SF, STEI | S1 | 7 | Tarif per fakultas/sekolah, bukan per prodi (note mentah eksplisit); tidak dipecah ke prodi tanpa daftar resmi pemetaan fakultas-prodi |
| Institut Teknologi Bandung | FMIPA-M (Fakultas Matematika dan Ilmu Pengetahuan Alam - Matematika) | S1 | 7 | Tarif per fakultas/sekolah, bukan per prodi (note mentah eksplisit); tidak dipecah ke prodi tanpa daftar resmi pemetaan fakultas-prodi |
| Institut Teknologi Bandung | SBM (Sekolah Bisnis dan Manajemen) | S1 | 7 | Tarif per fakultas/sekolah, bukan per prodi (note mentah eksplisit); tidak dipecah ke prodi tanpa daftar resmi pemetaan fakultas-prodi |
| Universitas Airlangga | Akuntansi Bisnis Digital | D4 | 5 | Tidak ada prodi D4 ini di daftar DB Unair (TA 2024); kandidat terdekat Manajemen Perkantoran Digital beda kata inti, tidak dipaksakan |
| Universitas Airlangga | Manajemen Pemasaran Digital | D4 | 5 | Tidak ada prodi D4 ini di daftar DB Unair (TA 2024); Manajemen Perkantoran Digital beda kata inti (Perkantoran vs Pemasaran) dan Manajemen Pemasaran hanya D3, tidak dipaksakan |
| Universitas Brawijaya | Teknik Biomedik | S1 | 13 | Tidak ada prodi ini di daftar DB UB (TA 2024); 11 prodi UB lain yang belum tercakup sudah berpadanan satu-satu, ini prodi baru di luar daftar DB |
| Universitas Negeri Yogyakarta | Pendidikan Agama Islam | S1 | 8 | Tidak ada prodi ini di daftar DB UNY (TA 2024); tidak ada kandidat kata inti agama Islam di UNY DB |
| Universitas Sebelas Maret | Bahasa dan Kebudayaan Jepang | S1 | 8 | Tidak ada prodi ini di daftar DB UNS (TA 2024); Bahasa Mandarin dan Kebudayaan Tiongkok beda bahasa, sudah punya seri sendiri |
| Universitas Sebelas Maret | Ekonomi dan Keuangan Islam | S1 | 8 | Tidak ada prodi ini di daftar DB UNS (TA 2024); Ekonomi Pembangunan beda kata inti, sudah punya seri sendiri |
| Universitas Sebelas Maret | Perpustakaan dan Informasi | D4 | 8 | Tidak ada prodi D4 ini di daftar DB UNS (TA 2024); Perpustakaan hanya D3 dan beda nama, tidak dipaksakan lintas jenjang |
| Universitas Sebelas Maret | Teknologi Informasi dan Kecerdasan Artifisial | D4 | 8 | Tidak ada prodi D4 ini di daftar DB UNS (TA 2024); tidak ada kandidat kata inti yang sama |
| Universitas Sebelas Maret | Teknologi Rekayasa Pangan | D4 | 8 | Tidak ada prodi D4 ini di daftar DB UNS (TA 2024); Teknologi Rekayasa Manufaktur beda kata inti (Manufaktur vs Pangan), sudah punya seri sendiri |

Sisa selain ITB polanya sama: prodi di sumber 2025/2026 yang tidak ada di
daftar prodi DB (XLSX Portal Data TA 2024), kemungkinan prodi baru/ganti nama
total. Menyelesaikannya butuh daftar prodi yang lebih baru atau SK pendirian/
ganti nama, bukan alias paksa. Kandidat terdekat yang ditolak dicatat di
`alasan_sisa` per baris di CSV.

## 3. Duplikat logis bila baris baru dimasukkan

Kunci logis: `study_program_id + academic_year + pathway + group_no`
(pathway kosong UNY diperlakukan sebagai satu nilai, bukan NULL yang lolos
unique constraint SQL).

- Sesama 996 baris masuk: **0 duplikat kunci**.
- Terhadap 6.005 baris DB: **0 tabrakan kunci**. Lebih kuat lagi, ke-106 prodi
  target belum punya baris UKT sama sekali di DB, jadi tidak ada seri lama yang
  tertimpa.
- Sesudah normalisasi usulan (`2026`→label seleksi 2026 dengan
  `academic_year` NULL, UNY pathway→`TIDAK_DIBEDAKAN_SUMBER`, UNY tahun→NULL):
  tetap **0 tabrakan**, karena targetnya prodi yang belum tercakup.
- Alias tidak tabrakan: 106 nama mentah menuju 106 `study_program_id` berbeda.
- Yang tetap harus dijaga saat insert: `source_id`/`fetched_at` mengikuti
  provenance UKT yang ada, pathway kosong UNY jangan dibiarkan NULL kalau
  token `TIDAK_DIBEDAKAN_SUMBER` disetujui, dan normalisasi tahun/jalur
  diterapkan serentak ke baris lama + baru supaya satu PTN tidak punya dua
  format tahun.

## Berkas keluaran

- `raw/clean-ukt.md` — dokumen ini.
- `raw/clean-ukt-masuk.csv` — 996 baris siap masuk: kolom mentah
  `tuition_fees` apa adanya + `study_program_id`, `study_program_name_db`,
  `tingkat_padanan` (A/B), `alasan_padanan`, `baris_mentah` (nomor baris di
  `raw/tuition_fees.csv` termasuk header).
- `raw/clean-ukt-sisa.csv` — 92 baris sisa: kolom mentah + `alasan_sisa`,
  `baris_mentah`.

Batasan: analisis ini hanya dari berkas lokal di atas, tanpa membuka sumber
PTN lagi. Nominal tidak diverifikasi ulang (audit sampel UKT 10/10 persis);
yang dibersihkan di sini padanan prodi, tahun, dan jalur. Keputusan yang masih
butuh manusia/sumber: judul SK UNY 2024 dan peraturan UB 118/2025 untuk tahun
ajaran, pemetaan bidang IPI UGM, IPI Mandiri UB, UKT SNBP/SNBT UNS, dan daftar
prodi terbaru untuk 71 baris sisa prodi-baru.
