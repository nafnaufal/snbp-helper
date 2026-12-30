# Batch 10 UKT resmi vokasi — status per PTN

Diambil 2026-12-30. Hanya sumber resmi yang masuk angka CSV; agregator (Gradient/Codira/dll.) hanya petunjuk menemukan sumber resmi. Prioritas TA 2026/2027 lalu 2025/2026, prioritas seleksi nasional. IPI jalur mandiri dicatat pada kolom IPI baris UKT dengan status eksplisit, bukan sebagai tambahan UKT nasional. Tabel kelas internasional/kerja sama/RPL/WNA dicatat di status/note, tidak dibuatkan baris jalur nasional.

Hasil: `ukt.csv` 691 baris, `sisa.csv` 109 baris. Seluruh 176 prodi file pembanding terhitung (terpadan di ukt dan/atau sisa beralasan), ditambah prodi sumber yang tidak ada di file pembanding masuk sisa.

## 86 POLIWANGI — Politeknik Negeri Banyuwangi
- Sumber: https://akademik.poliwangi.ac.id/uang-kuliah-tunggal-ukt-dan-iuran-pengembangan-institusi-ipi/ dan petunjuk resmi Jalur Mandiri Konsorsium 2026 di poliwangi.ac.id.
- Tabel UKT umum mahasiswa baru D-III/D-IV, tidak membedakan jalur, tanpa label TA: kelompok 1–8 Rp500.000–Rp7.000.000, sama semua prodi.
- TA dicatat 2026/2027 sebagai inferensi: IPI kategori I/II/III Rp5.000.000/Rp7.500.000/Rp10.000.000 yang sama dipakai petunjuk Mandiri Konsorsium 2026 (pendaftaran 1 Apr–31 Mei 2026). Bukan label eksplisit tabel — lihat `year_basis`.
- 19 prodi × 8 kelompok = 152 baris ukt, pathway `TIDAK_DIBEDAKAN_SUMBER`, IPI khusus Mandiri Konsorsium. Sisa: 0.
- Batas: agregator melabeli tabel ini 2025/2026; tidak ada label TA resmi pada tabel itu sendiri.

## 87 POLIBATAM — Politeknik Negeri Batam
- Sumber: Peraturan Direktur Nomor 032 Tahun 2026 (ditetapkan 2 September 2026, mengubah Lampiran II Perdir 009/2026), intranet.polibatam.ac.id.
- Lampiran I eksplisit jalur SNBP, SNBT, dan Seleksi Mandiri → pathway `SNBP/SNBT`, `also_applies_to` Seleksi Mandiri. TA 2026/2027 inferensi dari tanggal penetapan (TA tidak tertulis eksplisit).
- 22 dari 23 prodi file terpadan × 8 kelompok = 176 baris. Pemadanan nama: Teknik Geomatika→Teknologi Geomatika, Keamanan Siber→Rekayasa Keamanan Siber, Teknik Robotika→Teknologi Rekayasa Robotika, Teknik Multimedia dan Jaringan→Teknologi Rekayasa Multimedia (perubahan nama terkonfirmasi laman resmi prodi if.polibatam.ac.id).
- IPI Lampiran III: Mandiri Rp3.000.000–Rp10.000.000 (8 kelompok), RPL Rp2.000.000–Rp6.000.000. Lampiran II: kelas internasional/kerja sama Rp15.000.000/semester, mahasiswa asing Rp20.000.000/semester (tidak dibuatkan baris nasional).
- Koreksi agregator: kelompok 8 Teknik Perawatan Pesawat Udara resmi Rp12.500.000, bukan Rp15.000.000.
- Sisa 17 baris: D2 Distribusi Barang dan D4 Teknologi Rekayasa Keselamatan (masing-masing 8 kelompok, ada di Perdir, tidak ada di file prodi) + Program Profesi Insinyur (tidak ada di tabel diploma).

## 88 POLBENG — Politeknik Negeri Bengkalis
- Sumber: https://pmb.polbeng.ac.id/biaya-kuliah (dibuka dan ditranskripsikan langsung).
- Tarif UKT sama semua prodi, kelompok 1–8 Rp500.000–Rp4.000.000; tabel tidak menyebut jalur → `TIDAK_DIBEDAKAN_SUMBER`. Tanpa label TA; dicatat 2026/2027 sebagai inferensi konteks PMB 2026. PDF SK UKT/IPI terkait di situs PMB tidak terbaca teks oleh tool (tidak diakali).
- IPI 3 kelompok Rp500.000/Rp1.500.000/Rp3.000.000 untuk Jalur Mandiri, Kelas Internasional, Kerjasama, RPL dan WNA — hanya 10 prodi D4 tercantum; D3 tidak tercantum pada tabel IPI.
- 18 prodi file × 8 = 144 baris ukt. Sisa 24 baris: 3 prodi D2 (Teknik Pengelasan dan Fabrikasi, Teknik Manufaktur Mesin, Administrasi Jaringan Komputer) ada di tabel resmi, tidak ada di file prodi. Biaya pakaian pada laman yang sama bukan UKT, tidak dicatat.

## 89 PNC — Politeknik Negeri Cilacap
- Sumber resmi dibuka: https://pmb.pnc.ac.id/ (PMB TA 2026/2027, SNBP/SNBT/Seleksi Mandiri, 13 prodi, tanpa nominal) dan Peraturan Akademik 2025 (besaran UKT/IPI diatur tersendiri dalam SK Direktur; IPI hanya jalur mandiri).
- Tabel per prodi/kelompok tidak ditemukan terbuka; kisaran level kampus dari agregator/media sosial tidak dipakai sebagai tarif per prodi.
- Ukt: 0. Sisa: 13 prodi beralasan.

## 90 POLINEF — Politeknik Negeri Fakfak
- Sumber resmi: pengumuman Mandiri TA 2025/2026 (hanya biaya administrasi pendaftaran Rp250.000) dan portal PMB siAkad (rincian biaya kuliah di brosur kampus, tanpa angka terbaca).
- Tabel UKT per prodi/kelompok 2026/2027 maupun 2025/2026 tidak ditemukan. Kisaran agregator tidak dipakai.
- Ukt: 0. Sisa: 8 prodi beralasan.

## 91 POLINDRA — Politeknik Negeri Indramayu
- Sumber resmi: https://pmb.polindra.ac.id/brosur/detail/12 (brosur TA 2026/2027 berupa JPG tanpa nominal terbaca) dan portal PMB (rincian biaya di brosur kampus).
- Nominal per prodi/kelompok tidak ditemukan pada sumber resmi tekstual. Klaim agregator (UKT sama semua jalur, IPI Rp0) tidak dicatat sebagai fakta tanpa verifikasi resmi.
- Ukt: 0. Sisa: 11 prodi beralasan.

## 92 PNJ — Politeknik Negeri Jakarta
- Tabel tarif SNBT resmi di https://penerimaan.pnj.ac.id/readmore/226/snbt/biaya-pendidikan hanya berupa gambar berlabel "Tahun 2025-2026" dan tidak terbaca teks oleh tool; tidak diakali lewat jalur lain.
- SK penetapan UKT SNBT 2026/2027 (Keputusan Direktur 642/2026, 11 Juni 2026) dan SK Mandiri 684/2026 hanya daftar per mahasiswa; kombinasi kelompok tidak lengkap (mis. D3 Administrasi Bisnis SNBT tanpa UKT 1 dan 5), sehingga tidak setara tabel tarif dan nama mahasiswa tidak ditranskripsikan.
- Yang terverifikasi tekstual: halaman Biaya Pendidikan PSDKU https://penerimaan.pnj.ac.id/readmore/112/psdku/biaya-pendidikan — 3 prodi kelompok VI–VIII saja, tanpa label TA/jalur (dicatat 2026/2027 inferensi konteks PMB, pathway `TIDAK_DIBEDAKAN_SUMBER`), IPI per bidang Teknik Rp12.500.000 / Tata Niaga Rp10.500.000.
- Ukt: 9 baris (3 prodi PSDKU × kelompok 6–8). Sisa: 36 baris (33 prodi tanpa tarif tekstual resmi + kelompok I–V untuk 3 prodi PSDKU). Angka agregator tidak dipakai; IPI agregator juga bertentangan dengan halaman resmi per bidang.

## 93 POLIJE — Politeknik Negeri Jember
- Sumber: https://polije.ac.id/biaya-pendidikan-2/ (juga /biaya-kuliah-ukt/), diarahkan dari laman PMB "PENERIMAAN MAHASISWA BARU POLIJE 2026".
- Tabel UKT 4 kelompok (1: Rp500.000, 2: Rp1.000.000, 3–4 per prodi), tidak membedakan jalur → `TIDAK_DIBEDAKAN_SUMBER`. Tanpa label TA eksplisit; 2026/2027 inferensi dari konteks PMB 2026 (agregator melabeli 2025/2026 — perbedaan dicatat).
- IPI Seleksi Mandiri/SM-KPN 3 kelompok per prodi, dicatat sebagai rentang minimum–maksimum (Rp0–Rp30.000.000 tergantung prodi). Kelas internasional Rp7.500.000–Rp12.000.000 tidak dibuatkan baris nasional.
- Inkonsistensi sumber: Teknologi Rekayasa Komputer kelompok 4 Rp6.500.000 pada tabel UKT vs Rp6.000.000 pada tabel Mandiri/IPI; dipakai tabel UKT dan dicatat di note.
- Pemadanan kampus: D4 Manajemen Agribisnis file = Kampus Bondowoso sumber; D4 Produksi Media file = Kampus Bondowoso sumber (satu-satunya sejenis non-PSDKU); PSDKU Nganjuk/Ngawi/Sidoarjo/Sabu Raijua dibedakan sesuai nama sumber.
- 39 prodi × 4 kelompok = 156 baris ukt. Sisa: 0.

## 94 POLITAP — Politeknik Negeri Ketapang
- Sumber: https://portal.politap.ac.id/akademik/pendaftaran/biaya, judul eksplisit "Biaya Pendidikan 2026/2027".
- UKT per semester kelompok 1–6 Rp500.000/Rp1.000.000/Rp1.750.000/Rp2.500.000/Rp3.000.000/Rp4.000.000, sama semua 9 prodi, tidak membedakan jalur → `TIDAK_DIBEDAKAN_SUMBER`. IPI jalur seleksi mandiri golongan 1 Rp1.000.000 / golongan 2 Rp1.500.000 (halaman prodi portal resmi yang sama).
- 9 prodi × 6 kelompok = 54 baris ukt. Sisa: 0.

## Verifikasi
- Kolom ukt.csv sesuai urutan wajib; sisa.csv sama + `alasan_sisa`. `pathway` hanya `SNBP/SNBT` (192 baris incl. sisa POLIBATAM) dan `TIDAK_DIBEDAKAN_SUMBER` (608 baris). `academic_year` semua `2026/2027` (inferensi tahun ditandai di `year_basis` bila label tidak eksplisit). `fetched_at` semua 2026-12-30.
- Tidak ada duplikasi kombinasi PTN–prodi–jalur–kelompok di ukt.csv; nominal dan nomor kelompok integer rupiah tanpa pemisah.
- Cakupan prodi file: 176/176 terhitung di ukt dan/atau sisa; tidak ada study_program_id di luar file pembanding; semua baris sisa beralasan.
- Satu pencarian web sempat 429 dan beberapa PDF/gambar resmi tidak terbaca teks; sumber tersebut tidak diakali dan keterbatasannya dicatat per PTN di atas.
