# Dataset 5 — UKT + Syarat Khusus Prodi (berkas mentah)

Diambil: 2026-12-27 sekitar 20:15–20:20 WIB, dari situs PTN resmi saja (publik, tanpa login).
Tidak menulis ke `snbp.db`. Nama PTN mengikuti `universities.csv`; nama prodi apa adanya dari sumber
(termasuk nama Inggris di halaman resmi Unhas) untuk dicocokkan belakangan.

## Cakupan

- PTN tercakup UKT: **11 dari 159** (PTN akademik terbesar/paling dicari lebih dulu).
- Prodi unik tercakup: **719** (termasuk 3 kelompok fakultas/sekolah ITB yang bukan prodi).
- Baris `tuition_fees.csv`: **7.093** (per prodi × jalur × golongan UKT per semester).
- Baris `special_requirements.csv`: **105**.

| PTN | Prodi | Baris UKT | Tahun ajaran (apa adanya) | Jalur |
|---|---:|---:|---|---|
| Universitas Gadjah Mada | 93 (71 S1 + 22 D4) | 1.116 | 2026/2027 | SNBP/SNBT, MANDIRI (UM CBT/PBU, +IPI) |
| Universitas Airlangga | 60 (44 S1 + 16 D4) | 388 | 2026/2027 | SNBP/SNBT |
| Universitas Brawijaya | 86 (81 S1 + 2 D4 + 3 D3) | 1.118 | 2026 | SNBP/SNBT, MANDIRI (kel. IV–VIII) |
| Universitas Diponegoro | 68 (57 S1 + 11 D4) | 533 | 2025/2026 | SNBP/SNBT (+UM SBUB/JPSV) |
| Universitas Hasanuddin | 85 | 781 | 2025/2026 | SNBP/SNBT (+Mandiri Prestasi), MANDIRI, KELAS_INTERNASIONAL |
| Universitas Indonesia | 2 (parsial) | 40 | 2025/2026 | SNBP/SNBT, MANDIRI (+IPI) |
| Universitas Negeri Yogyakarta | 82 (68 S1 + 14 D4) | 656 | 2025/2026 | tidak dibedakan sumber |
| Universitas Padjadjaran | 72 (58 S1 + 14 D4) | 576 | 2025/2026 | SNBP/SNBT |
| Universitas Sebelas Maret | 103 (77 S1 + 15 D4 + 11 D3) | 824 | 2026 | MANDIRI (Jalur Ujian, +IPI) |
| Universitas Sumatera Utara | 65 (51 S1 + 7 D4 + 7 D3) | 1.040 | 2024/2025 | SNBP/SNBT, MANDIRI (+IPI per golongan) |
| Institut Teknologi Bandung | 3 kelompok fakultas/sekolah | 21 | 2026 | SNBT |

Syarat khusus tercakup: UNS (tinggi badan, warna, portofolio/uji keterampilan, kesehatan),
Unair (buta warna per prodi SNBP 2026), UB (tes kesehatan SNBT 2026 + buta warna/disabilitas diploma),
SNPMB umum (portofolio 11 bidang seni/olahraga + prestasi SNBP 2026), Unpad (portofolio SNBP 2027),
Undip (tes psikometri), Unhas (afirmasi disabilitas), UGM (IUP klaster kesehatan tidak buta warna).

## Konvensi kolom

- `pathway`: `SNBP/SNBT` bila sumber menggabungkan/identik, `MANDIRI`, `KELAS_INTERNASIONAL`,
  kosong hanya bila sumber tidak membedakan jalur (UNY). Rincian subjalur ada di `note`.
- Tarif tunggal (Mandiri Unhas, Kelas Internasional): `group_no=1` dengan note eksplisit
  "tarif tunggal, bukan golongan" (skema DB mewajibkan group_no).
- IPI: `ipi_min_idr`/`ipi_max_idr` = rentang resmi; sama bila tunggal/per golongan.
  UGM Mandiri: rentang Rp20–30 juta menurut bidang (sains/teknologi/kesehatan vs sosial/humaniora),
  hanya bagi yang tidak mendapat UKT bersubsidi — pemetaan bidang per prodi tidak dieksplisitkan sumber.
  UNS: IPI kelompok 1–3 sesuai kemampuan. USU/UI: IPI per golongan UKT.
- `academic_year` apa adanya: `2026` untuk UNS/UB/ITB karena sumber tidak menulis format
  `2026/2027` eksplisit (UNS: Seleksi Mandiri 2026 + SK 2026; UB: Peraturan Rektor 118/2025
  ditetapkan 31 Des 2025; ITB: panduan SNBT 2026). Undip `2025/2026` dari nama berkas PDF resmi
  (isi PDF tidak menulis tahun eksplisit).

## Verifikasi

Contoh angka dicek ulang ke sumbernya saat transkripsi (halaman/PDF resmi dibuka ulang):
UGM Kedokteran kel. 6 Rp24.700.000; Unair Kedokteran kel. VII Rp25.000.000;
Unhas Medicine band VIII Rp25.000.000; Unpad Kedokteran kel. 8 Rp24.000.000;
Undip Kedokteran gol. 8 Rp22.000.000; UNS Pendidikan Dokter kel. VIII Rp21.815.000;
UNY Kedokteran kel. VIII Rp30.000.000; USU Pendidikan Dokter kel. VIII Rp30.000.000;
UB Kedokteran kel. VIII Rp24.000.000. Semua cocok.

Cek otomatis atas 1.066 seri (PTN×prodi×jenjang×tahun×jalur): tidak ada golongan duplikat,
tidak ada nominal turun saat golongan naik. Segmen datar hanya:
UGM kelompok 1 = kelompok 2 = Rp0 (subsidi 100%, sesuai kebijakan) dan
UNS Manajemen kelompok VII = VIII = Rp6.975.000 (apa adanya dari sumber).

Anomali yang ditandai, bukan diubah:
- Unair Kedokteran (FIKKIA Banyuwangi) kelompok III Rp10.000.000 (prodi lain Rp2.400.000).
- UNS Agribisnis kelompok VIII Rp9.935.500 dan beberapa tarif D4 berakhiran Rp500.
- UGM beberapa prodi kelompok 6 tidak persis 4× kelompok 3 (mis. Sastra Inggris Rp8.664.000).
- UB Kebidanan kelompok V Rp7.997.500; Kedokteran kelompok III Rp8.870.000 lalu IV Rp19.160.000.
- UI: tabel UKT prodi sampai kelompok 10, tetapi skema IPI menyebut UKT 9–11.

## PTN tertunda + alasan

- **Institut Pertanian Bogor**: tabel UKT per prodi di admisi.ipb.ac.id berupa gambar/tidak terbaca
  sebagai teks; yang terbaca hanya tarif tunggal D4 Kerjasama/RPL dan BPIF kelompok — tidak dimasukkan
  agar tidak setengah-setengah.
- **Institut Teknologi Sepuluh Nopember**: sumber resmi yang ditemukan hanya kisaran umum
  (kel. 1–9, Rp500 ribu–Rp12,5 juta), belum tabel per prodi/golongan.
- **Universitas Lampung**: SK Rektor 2661/UN26/KU/2025 disebut sumber sekunder, dokumen resmi
  publik yang terbaca belum ditemukan; angka sekunder tidak dimasukkan.
- **Universitas Pendidikan Indonesia**: PDF SK Mandiri 2026 di host-pmb.upi.edu tidak terbaca
  sebagai dokumen (mengembalikan portal PMB).
- **Universitas Indonesia (selain 2 prodi FISIP)**: tarif resmi per prodi tersebar di situs
  fakultas/prodi; belum ada tabel utuh resmi yang terambil. Jangan generalisasi tarif 2 prodi ini.
- **Institut Teknologi Bandung per prodi**: sumber resmi memberi tarif per fakultas/sekolah;
  tidak dipecah ke prodi tanpa daftar resmi. Baris ITB ditandai jelas bukan prodi.
- 148 PTN lain belum dikerjakan (prioritas PTN terbesar dulu); lanjutkan per PTN dari situs PMB resmi.
- Jalur yang belum ditranskripsikan walau sumbernya ada: Mandiri Unair, Mandiri Unpad,
  IUP UGM, IPI Mandiri UB (peraturan tersendiri), SNBP/SNBT UNS (yang terambil Mandiri).

## Hambatan format

- Tabel gambar (IPB), tarif per fakultas (ITB), kisaran umum (ITS), PDF portal (UPI).
- Nama prodi beda antarhalaman sumber yang sama (mis. Unpad Ilmu Hukum/Hukum di halaman lain;
  Unhas campuran Inggris/Indonesia; UNS "Pendidikan Jasmani Kesehatan" di daftar warna vs
  "Pendidikan Jasmani, Kesehatan dan Rekreasi" di tabel UKT) — dipertahankan apa adanya.
- Unhas: UKT Mandiri Ilmu Perpustakaan dan Sistem Informasi tercetak tidak terbaca di dokumen
  resmi (IPI Rp25.000.000); baris UKT-nya sengaja tidak dibuat.
- BKT (biaya kuliah tunggal penuh) tercantum di beberapa sumber (UGM, Unhas, USU) tetapi bukan
  UKT, jadi tidak dimasukkan ke `amount_idr`.
- Skrip transkripsi/build yang dapat diulang ada di `~/workspace/snbp/hidden_files/ukt_build/`.
