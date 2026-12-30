# Validasi pemadanan kode prodi riwayat SNBP yang belum terpadankan

Analisis saja, `snbp.db` tidak diubah (dibaca read-only). Detail per kode di
`validasi-pemadanan.csv` (568 baris kode unik).

## Cakupan dan koreksi angka laporan

- `prodi_tidak_terpadankan`: 2.749 baris, **564 kode unik** (bukan 567 seperti
  tertulis di `LAPORAN-riwayat-2021-2026.md`).
- `ambigu_dua_kode_satu_prodi_db`: 10 baris, 4 kode unik.
- Total yang dianalisis: **568 kode unik / 2.759 baris**. Dua dari empat kode
  ambigu juga punya baris terpadankan di tahun lain, jadi kode yang sama
  sekali belum pernah terpadankan = 566.

## Metode

Untuk tiap kode, kandidat dicari di `study_programs` pada PTN yang sama
(`university_id` hasil pemadanan PTN yang sudah ada), dengan:

1. Normalisasi nama: singkatan (PEND./PGSD/PGPAUD/PPKN/PLS/BHS/IL./TEK./ADM./
   P./B., dll), tanda baca, sufiks jenjang dalam nama (S1, NK, singkatan dalam
   kurung), typo ejaan (SISTIM, KONTRUKSI di DB, MANAGEMEN, PANCASLA, dll).
2. Sinonim nama resmi: Pendidikan Dokter = Kedokteran, Pendidikan Dokter Gigi
   = Kedokteran Gigi, Teknik Arsitektur = Arsitektur, Teknik Informatika =
   Informatika, Ilmu X = X (Ilmu Hukum/Hukum, Ilmu Keperawatan/Keperawatan,
   Ilmu Kesehatan Masyarakat/Kesehatan Masyarakat), Pendidikan Bahasa
   Indonesia = Pendidikan Bahasa dan Sastra Indonesia, Pendidikan Anak Usia
   Dini/PG PAUD = Pendidikan Guru PAUD, Pendidikan IPA/IPS = Pendidikan Ilmu
   Pengetahuan Alam/Sosial, Administrasi Niaga = Administrasi Bisnis,
   Administrasi Negara = Administrasi Publik, Pendidikan Luar Sekolah =
   Pendidikan Nonformal, Pendidikan Luar Biasa = Pendidikan Khusus, Agroeko-
   teknologi = Agroteknologi, PWK = Planologi, PENJASKESREK = PJKR, dll.
3. Lokasi kampus/PSDKU dipisah dari nama dasar dan dicocokkan tersendiri,
   termasuk format `PSDKU X KAB. Y`, `X K. Kab. Y`, `X (Kampus Y)`,
   `X PSDKU Y`, FIKKIA Banyuwangi, MBD = Maluku Barat Daya, TOUNA = Tojo
   Una-una, Kampus Bumi Siliwangi (kampus utama UPI).
4. Jenjang harus sama untuk padanan pasti; kandidat yang sudah terisi kode
   SNPMB lain (okupansi per tahun) tidak diusulkan, dan rebutan beberapa kode
   tak terpadankan ke satu entri DB ditandai ambigu, bukan dipaksakan.
5. Fuzzy match (sequence + token) untuk sisa nama, lalu ditinjau manual per
   kelompok; 24 kode diputuskan manual (rename kandidat tunggal, ambigu
   nama beda, koreksi Haluoleo).

## Hasil per klasifikasi

| Klasifikasi | Kode | Baris tahun |
|---|---:|---:|
| padanan_pasti | 437 | 2.402 |
| ambigu | 16 | 76 |
| tidak_ada_padanan | 115 | 281 |
| Total | 568 | 2.759 |

Padanan pasti tidak saling berebut `study_program_id` dan tidak bentrok tahun
dengan baris yang sudah terpadankan, jadi bisa diterapkan langsung (tetap
perlu keputusan penerapan, analisis ini tidak menulis DB).

### Padanan pasti per kelompok alasan (437)

| Kelompok | Kode | Contoh |
|---|---:|---|
| Nama sama setelah normalisasi singkatan/sinonim | 301 | PPKN → Pendidikan Pancasila dan Kewarganegaraan; Pendidikan Dokter → Kedokteran; PGSD/PGPAUD; Ilmu Adm. Negara → Administrasi Publik |
| PSDKU/kampus, entri DB ada dan lokasi sama | 93 | Agroteknologi (PSDKU Gayo Lues) → Agroteknologi K. Kab. Gayo Lues; Ilmu Hukum (PSDKU Kab. MBD) → Hukum (Kampus Kab. Maluku Barat Daya); Kedokteran (FIKKIA Banyuwangi) → Kedokteran Fakultas Ilmu Kesehatan… Banyuwangi |
| Kampus/PSDKU, entri DB tanpa sufiks kampus | 22 | Produksi Media Kampus Bondowoso → Produksi Media; PGSD Kampus Bumi Siliwangi → Pendidikan Guru Sekolah Dasar; Sistem Informasi Kelautan Kampus Serang → Sistem Informasi Kelautan |
| Kata tambahan/prefix beda, kandidat tunggal | 14 | Teknik Telekomunikasi Nirkabel D4 → Teknik Telekomunikasi D4; Metalurgi → Teknik Metalurgi; Sastra Daerah untuk Sastra Jawa → Sastra Daerah |
| Sinonim/ganti nama kandidat tunggal | 3 | Teknologi Pertanian (Khairun) → Teknologi Hasil Pertanian |
| Typo/singkatan berat | 2 | MAJEMEN SUMB.PERAIRAN → Manajemen Sumber Daya Perairan |
| Kampus utama/koreksi ambigu lama | 2 | PGSD Surakarta → PGSD; Teknik Arsitektur D3 Haluoleo (lihat bawah) |

Catatan kelompok "DB tanpa sufiks": entri DB adalah satu-satunya entri nama
itu di PTN dan belum terpakai kode lain, sedangkan kode SNPMB-nya berkampus.
Ini pola Portal Data yang tidak selalu menulis sufiks kampus (mis. prodi yang
hanya ada di kampus tersebut). Risiko salah pasang rendah tetapi kelompok ini
yang paling layak dicek ulang manual sebelum diterapkan.

### Ambigu per kelompok (16)

| Kelompok | Kode | Isi |
|---|---:|---|
| Banyak kode, satu entri DB | 12 | PGSD UNM 4 kode (Makassar/Bone/Pare-Pare/Bilingual) → 1 entri PGSD; Ilmu Komunikasi UIN SGD 2 konsentrasi (Humas/Jurnalistik) → 1 entri; Sendratasik UNNES 2 konsentrasi (Tari/Musik) → 1 entri; UT regional 4 kode (Sistem Informasi Bogor/Yogyakarta, Ilmu Komunikasi Bandung/Palembang) → 2 entri |
| Kandidat tunggal, nama beda substansial | 3 | Pendidikan Seni Drama, Tari, dan Musik (ISI Yogyakarta) → Pendidikan Seni Pertunjukan?; Pend. Seni Musik (UNIMA) → Pendidikan Seni Drama, Tari dan Musik?; Ilmu Ekonomi (Uncen) → Ekonomi Pembangunan? |
| Dua kandidat | 1 | Teknologi Rekayasa Kimia D4 (Poltek Ujung Pandang): Berkelanjutan (usulan) vs Industri Kampus Kolaka (terpakai kode PSDKU) |

Untuk kelompok banyak-kode-satu-entri, `study_program_id_usulan` di CSV diisi
entri bersama itu, tetapi **jangan diterapkan ke semua kode**: indeks unik
`(study_program_id, year, pathway)` akan bentrok dan riwayat kampus/konsentrasi
akan tercampur. Perlu keputusan: gabungkan riwayat, pilih satu kode, atau buat
entri DB baru per kampus/konsentrasi/regional.

### Tidak ada padanan per kelompok (115)

| Kelompok | Kode | Keterangan |
|---|---:|---|
| Prodi baru, belum di Portal Data TA2024 | 69 | Baru muncul di katalog SNPMB 2026 (mis. Bisnis Digital di beberapa PTN, Sains Data Terapan, Kedokteran Gigi/Kebidanan UNP, Teknik Biomedis/Transportasi Laut ITK) |
| Penerimaan per fakultas/sekolah ITB | 21 | FAKULTAS…/SEKOLAH… ITB, bukan satu prodi, memang tidak ada padanan satu-satu |
| PSDKU/kampus terpisah, DB hanya entri utama terisi | 11 | Kampus Sukabumi IPB (5), Kampus Bondowoso/Lumajang UNEJ (6) |
| Kelas internasional/bilingual terpisah | 8 | UNM 6, Untan 2; entri DB reguler terisi kode reguler |
| Jenjang baru belum di DB | 3 | D4 baru 2026, DB hanya D3 nama sama terisi kode D3 (lihat Kupang/Lampung di bawah) |
| Lama ada, tidak ada di Portal TA2024 | 2 | Pendidikan Kimia UIN Jakarta (DB hanya Kimia), Teknik Sistem Perkapalan gelar ganda ITS-Jerman (entri reguler terisi) |
| DB hanya entri PSDKU | 1 | Akuntansi Sektor Publik kampus utama Poltek Pontianak; DB hanya entri Kampus Kab. Sukamara yang terisi kode PSDKU-nya |

Jadi "prodi tutup" tidak terbukti untuk satu pun kode: yang tidak ada padanan
hampir semuanya prodi baru 2026, penerimaan fakultas, atau varian
kampus/kelas yang tidak dibuatkan entri tersendiri di Portal Data TA2024.
Dua kode lama tanpa entri (Pendidikan Kimia UIN Jakarta, gelar ganda ITS)
kemungkinan tidak terdaftar sebagai prodi tersendiri di Portal Data, bukan
bukti tutup, karena keduanya masih membuka SNBP sampai 2026.

## Sepuluh baris ambigu dua kode satu prodi DB

Keduanya **prodi berbeda, bukan duplikat kode**:

1. **Universitas Haluoleo, Teknik Arsitektur**: kode `17511016` jenjang S1
   (2021–2026) dan `17513082` jenjang D3 (2023–2026). DB punya dua entri:
   Arsitektur S1 (id 1087) dan Teknik Arsitektur D3 (id 1076). Pemadanan lama
   menempelkan kode S1 ke entri D3 pada 2021–2022 (`cocok_nama_jenjang_beda`),
   lalu keduanya dikosongkan sejak 2023. Usulan: S1 → 1087, D3 → 1076,
   termasuk mengoreksi baris 2021–2022 kode S1.
2. **Politeknik Pertanian Negeri Kupang, Teknologi Budidaya Perikanan**:
   kode `26423011` jenjang D3 (2023–2026) dan `26422015` jenjang D4 (baru
   2026). DB hanya punya entri D3 (id 5233). Usulan: D3 → 5233 (termasuk
   baris 2026 yang kini ambigu), D4 tidak ada padanan (prodi D4 baru belum
   di Portal Data TA2024).

## Konsistensi nama/jenjang/PTN per kode antar tahun

Di seluruh `program_offerings` (5.150 kode unik, 2021–2026):

| Pemeriksaan | Kode berubah |
|---|---:|
| `program_name_raw` berubah antar tahun | 0 |
| `degree_raw` berubah antar tahun | 0 |
| `university_name_raw` berubah antar tahun | 0 |
| `university_id` berubah antar tahun | 0 |
| `match_status` berubah antar tahun | 2 (kedua kode ambigu di atas) |

Nol perubahan ini konsisten dengan catatan laporan bahwa tahun lama adalah
subset katalog 2026: nama/jenjang/PTN per kode adalah label katalog 2026 yang
diterapkan retrospektif, jadi pemeriksaan ini tidak membuktikan nama prodi
tidak pernah berubah di dunia nyata, hanya bahwa data tersimpan konsisten.

## Batas analisis

- Padanan pasti adalah usulan berbasis nama+jenjang+lokasi+okupansi di PTN
  yang sama, bukan verifikasi kode PDDikti; 22 kode kelompok "DB tanpa
  sufiks kampus" dan 3 ganti nama kandidat tunggal paling layak dicek manual.
- Prodi baru 2026 disebut "belum di Portal Data TA2024" berdasarkan tahun
  pertama muncul di katalog SNPMB dan ketiadaan entri DB; tanggal izin prodi
  tidak diverifikasi ke sumber resmi.
- `snbp.db` tidak diubah; penerapan usulan (termasuk koreksi Haluoleo
  2021–2022) adalah langkah terpisah.
