# Batch 04 — Status pengumpulan UKT resmi (diambil 2026-12-30)

Ringkasan: 4 dari 8 PTN berhasil ditranskripsi dari sumber resmi (UMRAH, UNG, UNJ, UNM Makassar). 4 PTN gagal dengan alasan persis di bawah (UNRAM, UNMUL, UNMUS, UM Malang) dan tidak punya baris di `ukt.csv`/`sisa.csv`. Total `ukt.csv` 1.450 baris, `sisa.csv` 79 baris.

Keputusan pemodelan umum:
- `ipi_status` label bebas konsisten: `tidak_disebut_di_SK_ini`, `tidak_tercantum_untuk_prodi_ini_di_halaman`, `tercantum_...` (rentang IPI di `ipi_min_idr`/`ipi_max_idr`), `tanda_strip_di_tabel_sumber_tidak_dikenakan_IPI`. IPI tidak pernah dikarang; kolom BKT tidak ditranskripsi sebagai UKT/IPI.
- `group_kind=golongan` dengan `group_no` 1..n untuk tabel berkelompok; `tarif_tunggal` dengan `group_no` kosong untuk satu tarif per prodi.
- Padanan ke DB hanya yang yakin (termasuk varian ejaan jelas: Budidaya/Budi Daya Perairan, Prancis/Perancis, Humas/Hubungan Masyarakat, Teknik Perencanaan Wilayah dan Kota/Perencanaan Wilayah dan Kota, kualifikasi "(Sarjana)"/"(Sarjana Terapan)"/"- D3", PGSD Kampus Makassar = PGSD DB). Varian kampus/kelas bilingual/internasional yang tidak punya padanan DB tunggal masuk `sisa.csv`.

## 36 — Universitas Maritim Raja Ali Haji (UMRAH): BERHASIL, tahun tidak terbukti
- Sumber resmi: https://penerimaan.umrah.ac.id/ukt-dan-ipi/ (halaman admisi resmi, HTTP 200; data tertanam sebagai array JS `uktData`).
- Isi: 30 prodi, UKT kelompok 1–6. Kebanyakan prodi hanya sampai kelompok 5 (kolom 6 bertanda `-`, tidak dibuat baris); hanya Teknik Sipil dan Teknik Perencanaan Wilayah dan Kota punya kelompok 6 (Rp5.500.000). Kedokteran 500rb/7,5jt/12,5jt/17,5jt/22,5jt.
- IPI: hanya Kedokteran, tabel terpisah di halaman yang sama, IPI 1–7 = 2/5/10/20/30/45/150 juta → baris Kedokteran `ipi_min_idr=2000000`, `ipi_max_idr=150000000`. Prodi lain `ipi_status=tidak_tercantum_untuk_prodi_ini_di_halaman`.
- Tahun/jalur: halaman tidak mencantumkan tahun maupun jalur → `academic_year` dan `year_label_raw` kosong, `year_basis=tidak_terbukti`, `pathway=TIDAK_DIBEDAKAN_SUMBER`. Pengumuman SNBP TA 2026/2027 di situs yang sama menyebut lampiran daftar UKT tahun 2026, tetapi lampiran itu tidak tertaut di halaman pengumuman, jadi tidak dipakai untuk mengklaim tahun tabel ini.
- Hasil: 28 prodi terpadan ke DB (142 baris ukt.csv); 2 prodi sumber tidak ada di DB (Arsitektur, Pendidikan Fisika) masuk sisa.csv (10 baris). DB tanpa baris: 2 prodi profesi (tidak ada di tabel sumber).

## 37 — Universitas Mataram (UNRAM): GAGAL — host resmi tidak terjangkau
- Tabel resmi terindeks di http://pmb.unram.ac.id/biaya/ ("Biaya UKT dan IPI Reguler"), tetapi host `pmb.unram.ac.id` tidak terjangkau dari VM saat pengambilan 2026-12-30: koneksi HTTP dan HTTPS gagal/empty reply (curl 000), dan pengambilan teks halaman juga gagal. Halaman terkait di host yang sama (biaya UKT/IPI kemitraan/kelas internasional, mandiri) juga tidak terjangkau.
- Snippet mesin pencari hanya menampilkan sebagian tabel (kelompok 3–6) dan tidak cukup untuk transkripsi lengkap; merekonstruksi prodi lain dari pola snippet adalah mengarang, jadi tidak dilakukan.
- Tidak ditemukan SK rektor UKT UNRAM yang bisa diunduh dari host resmi lain. Berita/agregator 2024 bukan sumber transkripsi.
- Hasil: 0 baris. Perlu pengambilan ulang saat host pmb.unram.ac.id bisa dijangkau.

## 38 — Universitas Mulawarman (UNMUL): GAGAL — dokumen resmi lengkap tidak ketemu di host resmi
- Petunjuk (agregator + Instagram resmi @unmul 2026-05-26) menunjukkan Peraturan Rektor UNMUL Nomor 4 Tahun 2026 tentang BKT/UKT mahasiswa SNBP, SNBT, SMMPTN program diploma & sarjana TA 2026/2027 (8 kelompok), dan carousel IG resmi memuat gambar tabelnya, tetapi file dokumen resminya tidak ditemukan di host resmi UNMUL (unmul.ac.id, ukt.unmul.ac.id, fakultas, PPID) pada pencarian 2026-12-30; gambar carousel tidak terambil sebagai berkas yang bisa ditranskripsi lengkap dan login Instagram tidak dilakukan.
- Yang ketemu di unmul.ac.id adalah Peraturan Rektor Nomor 5 Tahun 2026, tetapi itu hanya tarif Profesi/Spesialis/Magister/Doktor TA 2026/2027, di luar cakupan prodi DB batch ini.
- Angka agregator (mis. contoh S1 Manajemen) tidak ditranskripsi.
- Hasil: 0 baris. Perlu file resmi Peraturan Rektor No. 4/2026 (atau No. 4/2025 TA 2025/2026) dari host resmi.

## 39 — Universitas Musamus Merauke (UNMUS): GAGAL — tidak ada tabel resmi terbaru yang ditemukan
- Pencarian di host resmi (unmus.ac.id, admisi.unmus.ac.id) tidak menemukan tabel UKT per prodi 2026/2027 maupun 2025/2026; brosur Mandiri 2026 hanya memuat biaya pendaftaran. Agregator juga menyatakan dokumen UKT resmi publik tidak ditemukan (hanya petunjuk, bukan data).
- Satu-satunya dokumen resmi yang ketemu: Keputusan Rektor UNMUS Nomor 319.1/UN52/KP/2017 tentang UKT tahun 2017 (TA 2017/2018), kelompok I–V + VI/Bidikmisi, dengan daftar prodi lama yang banyak tidak lagi sama dengan DB sekarang.
- Keputusan eksplisit: dokumen 2017 itu TIDAK dipakai. Alasan: selisih ±9 tahun dari TA berjalan dan daftar prodinya tidak lagi cocok, sehingga memakainya sebagai "tabel terbaru" akan menyesatkan untuk keperluan SNBP 2027. Ini menyimpang dari bunyi harfiah "lebih tua bila terbaru resmi" — dicatat di sini agar parent bisa mengoreksi bila tetap ingin 2017 ditranskripsi apa adanya.
- Hasil: 0 baris.

## 40 — Universitas Negeri Gorontalo (UNG): BERHASIL 2026/2027 SNBP/SNBT
- Sumber resmi: JDIH UNG, Keputusan Rektor Nomor 557/UN47/HK.02/2026 tanggal 15 April 2026, Lampiran I. Menimbang menyebut eksplisit Tahun Akademik 2026/2027; judul menyebut mahasiswa diterima SNBP dan SNBT angkatan 2026 → `academic_year=2026/2027`, `year_basis=eksplisit_sumber`, `pathway=SNBP/SNBT`. URL halaman JDIH dipakai sebagai `source_url` (PDF diunduh dari endpoint download halaman itu).
- Isi: 67 prodi, kelompok I–VIII. Pola umum Rp500rb/1jt/1,5jt/2jt/2,5jt/3jt/3,5jt/4jt; pola sains/teknik/kesehatan sampai Rp5jt; Psikologi sampai Rp7,5jt; Kedokteran 500rb/1jt/10jt/13jt/15jt/19jt/22jt/25jt.
- Anomali terverifikasi visual pada render PDF: Pendidikan Vokasional Desain Fashion dan Pendidikan Vokasional Rekayasa Elektro kelompok VIII = Rp4.500.000 (VII Rp3.500.000, melompati Rp4.000.000) — memang begitu tercetak, ditranskripsi apa adanya.
- IPI tidak disebut di SK ini → `ipi_status=tidak_disebut_di_SK_ini`, min/max kosong.
- Hasil: 65 prodi terpadan (520 baris); 2 prodi sumber tidak ada di DB (Pendidikan Vokasional Desain Fashion, Pendidikan Vokasional Rekayasa Elektro) masuk sisa.csv (16 baris). DB tanpa baris: 5 prodi profesi.

## 41 — Universitas Negeri Jakarta (UNJ): BERHASIL 2026/2027
- Sumber resmi: SK Rektor Nomor 430/UN39/HK.02/2026 tanggal 6 April 2026 (perubahan lampiran SK 140/UN39/HK.02/2026), PDF scan di penmaba.unj.ac.id, ditranskripsi visual per halaman lampiran. TA 2026/2027 eksplisit di judul/diktum → `academic_year=2026/2027`, `year_basis=eksplisit_sumber`.
- Lampiran I: 82 prodi, UKT kelompok 1–8 (kelompok 1 Rp500.000, kelompok 2 Rp1.000.000 untuk semua). SK tidak membedakan SNBP/SNBT/mandiri untuk tabel kelompok ini → `pathway=TIDAK_DIBEDAKAN_SUMBER`.
- Lampiran III: IPI 4 kelompok khusus jalur mandiri, kelas internasional, kerja sama, RPL, WNA (diktum KEEMPAT) → diringkas `ipi_min_idr`/`ipi_max_idr` per prodi dengan `ipi_status` yang menyebut kekhususannya; bukan tambahan untuk SNBP/SNBT.
- Lampiran II: tarif tunggal UKT Kelas Internasional ditranskripsi sebagai `pathway=KELAS_INTERNASIONAL`, `group_kind=tarif_tunggal` (Rp15.000.000; prodi FT Rp17.500.000). Tarif Jalur Kerja Sama dan WNA di lampiran yang sama tidak dimasukkan karena skema pathway batch tidak punya nilai untuk keduanya.
- Sampel silang: tabel FIP di halaman resmi penmaba.unj.ac.id/biaya-pendidikan-sarjana/ cocok dengan Lampiran I (mis. Teknologi Pendidikan 500rb/1jt/3jt/4jt/4,7jt/5,3jt/6jt/6,7jt).
- Hasil: 78 prodi terpadan (624 baris kelompok + 78 baris kelas internasional); 4 prodi sumber tidak ada di DB (Ilmu Ekonomi, Teknik Elektro S1, Teknik Sipil S1, Teknologi Pangan) masuk sisa.csv (32 baris kelompok + 4 kelas internasional). DB tanpa baris: Pendidikan Profesi Guru.

## 42 — Universitas Negeri Makassar (UNM): BERHASIL, hanya Mandiri 2026
- Sumber resmi: dokumen "Penerimaan Mahasiswa Baru Seleksi Mandiri UNM Tahun 2026" tanggal 26 Mei 2026 di host resmi unm.ac.id (promkes-fik.unm.ac.id), bagian H.
- Isi: 103 baris prodi, satu tarif UKT per prodi (`group_kind=tarif_tunggal`, `group_no` kosong), IPI tanda `-` untuk semua kecuali Kedokteran (UKT Rp22.500.000 + IPI Rp250.000.000). Tarif umum Rp4jt/5jt/5,5jt/6jt; Psikologi Rp7,5jt.
- Jalur: `pathway=MANDIRI`, detail Prestasi/Skor UTBK/Ujian Tulis (reguler & khusus Kedokteran). Tahun hanya "Tahun 2026" seleksi tanpa TA eksplisit → `academic_year` kosong, `year_label_raw=Tahun 2026`, `year_basis=tahun_seleksi_tanpa_TA_eksplisit`.
- Tabel UKT berkelompok SNBP/SNBT tidak ditemukan di sumber resmi yang terbuka (penetapan lewat SIMUKT saat registrasi) — yang ditranskripsi adalah Mandiri 2026 apa adanya, bukan pengganti tarif SNBP/SNBT.
- Hasil: 86 prodi terpadan (86 baris); 17 baris sumber masuk sisa.csv: 6 kelas internasional/bilingual, PGSD Kampus Bone/Pare-Pare/Bilingual, Bahasa Inggris Kelas GCS Singapura, dan prodi tanpa padanan DB (Etnomusikologi, Sains Data, Hubungan Masyarakat D4, Pendidikan Vokasional Desain Fashion, Pendidikan Vokasional Seni Kuliner, Pendidikan Masyarakat, Sastra Indonesia — dua terakhir mungkin nama baru prodi DB Pendidikan Luar Sekolah/Bahasa dan Sastra Indonesia, tetapi tidak cukup yakin untuk dipadankan). DB tanpa baris: Bahasa dan Sastra Indonesia, Pendidikan Bahasa dan Sastra Daerah, Pendidikan Luar Sekolah, 3 prodi profesi.

## 43 — Universitas Negeri Malang (UM): GAGAL — host resmi 403, berhenti sesuai aturan
- Tabel resmi "Rincian Biaya UKT dan IPI" ada di https://seleksi.um.ac.id/biaya/, tetapi host `seleksi.um.ac.id` mengembalikan HTTP 403 saat diakses 2026-12-30. Sesuai aturan batch (429/403 berhenti host itu, tanpa bypass), host itu tidak diakses lagi dengan cara apa pun untuk mengakali blokir.
- Snippet pencarian hanya parsial dan berita kliping bukan sumber tarif resmi, jadi tidak ditranskripsi. Dokumen resmi yang sama tidak ditemukan di host resmi lain (um.ac.id).
- Hasil: 0 baris. Perlu pengambilan dari jaringan/browser yang tidak kena 403.

## Verifikasi
- Duplikat: kunci (university_id, program_name_raw, degree_raw, pathway, group_no/group_kind) unik di ukt.csv dan sisa.csv — 0 duplikat (lihat laporan; dicek dengan skrip).
- Monoton: untuk setiap prodi berkelompok, nominal tidak turun saat kelompok naik — lolos untuk semua prodi UMRAH/UNG/UNJ (termasuk anomali UNG VIII Rp4,5jt yang tetap monoton).
- Sampel 3 prodi per PTN berhasil dicek ulang ke sumber: UMRAH (Teknik Sipil, Kedokteran, Akuntansi) dari array halaman resmi; UNG (Psikologi, Kedokteran, Pendidikan Vokasional Desain Fashion) dari render visual Lampiran I; UNJ (Teknologi Pendidikan, Ilmu Hukum, Administrasi Perkantoran Digital) dari render visual Lampiran I/III + tabel FIP halaman resmi; UNM (Kedokteran, Psikologi, Manajemen) dari teks PDF resmi.
- Batas: UNRAM/UNMUL/UNMUS/UM tidak punya baris apa pun; UMRAH tanpa label tahun/jalur; UNM hanya tarif Mandiri; UNJ tabel kelompok tidak dibedakan jalur oleh SK-nya.
