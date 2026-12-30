# Status batch 06 — UKT resmi PTN (fetched_at 2026-12-30)

Ringkasan: `ukt.csv` 1.769 baris, `sisa.csv` 41 baris. Sumber hanya resmi PTN; agregator hanya petunjuk pencarian, tidak ada angka agregator yang ditranskripsi. Prodi DB yang tidak muncul di sumber resmi tidak dibuatkan baris tarif kosong; kekurangan cakupan dilaporkan per PTN di bawah.

Konvensi: `year_basis` = `TA_eksplisit_sumber` / `tahun_seleksi_tanpa_TA_eksplisit` / `tidak_dinyatakan_sumber`. `ipi_status` = `ada_jalur_mandiri` / `tidak_disebut_sumber`. `group_kind` mengikuti istilah sumber (kelompok/kategori).

## UNPATTI (54) — Universitas Pattimura
- Sumber: https://unpatti.ac.id/biaya-pendidikan-program-sarjana/ (tabel UKT/SPP + IPI). Tautan "SK Tarif" ke Google Drive dari laman itu dibuka, isinya PDF tanpa teks terbaca, tidak ditranskripsi.
- Tahun/jalur: tidak dinyatakan di laman; `academic_year` kosong, `pathway=TIDAK_DIBEDAKAN_SUMBER`.
- Hasil: 0 baris ukt.csv, 16 baris sisa.csv. Tarif hanya level rumpun (Ilmu-ilmu Sosial, Ilmu-ilmu Exacta, Fakultas Pertanian 2015-2021, masing-masing kategori 1-5) + tarif tunggal Kedokteran; IPI kategori sama (Non Kedokteran) dan rentang IPI Kedokteran kategori 1-6 dicatat di kolom IPI.
- Cakupan DB: 0/86 prodi terpadan (tarif bukan per prodi). Laman SIDUMABA resmi menyatakan nominal per peserta hanya terlihat setelah biodata diverifikasi.

## UPN Veteran Jakarta (14)
- Sumber: berita resmi upnvj.ac.id S1 Teknik Logistik 2026 dan RPL S1 Sistem Informasi. Host penmaru.upnvj.ac.id mengembalikan 403 saat diakses 2026-12-30; akses ke host itu dihentikan, tanpa bypass. Tabel tarif lengkap SNBP/SNBT per prodi tidak ditemukan di domain resmi lain.
- Tahun/jalur: TA 2026/2027 eksplisit pada kedua berita. Teknik Logistik: UKT 8 kelompok, IPI Seleksi Mandiri Khusus Rp25-35 juta. RPL: UKT 5 kelompok semester genap, IPI Rp20-35 juta.
- Hasil: 0 baris ukt.csv, 13 baris sisa.csv (Teknik Logistik belum ada di DB; RPL bukan jalur reguler).
- Cakupan DB: 0/33 prodi terpadan.

## UPN Veteran Jawa Timur (15)
- Sumber diketahui: laman resmi https://ppmb.upnjatim.ac.id/dokumen-legal/ menautkan SK Rektor No. 57/UN63/U/2026 tentang BKT, UKT, dan IPI Sarjana/Diploma TA 2026/2027. PDF SK itu tidak berhasil diunduh (koneksi ditutup server) dan fetch teksnya tidak menghasilkan teks (kemungkinan pindaian); request yang sama tidak diulang. Sumber resmi independen lain untuk tabel 2026/2027 tidak ditemukan; dokumen resmi 2024 yang ditemukan tidak dipakai karena di luar prioritas tahun dan SK 2026/2027 diketahui ada.
- Hasil: 0 baris ukt.csv, 0 baris sisa.csv.
- Cakupan DB: 0/30 prodi. Perlu pengambilan ulang SK 57/UN63/U/2026 (mis. lewat browser) untuk melengkapi.

## UPN Veteran Yogyakarta (16)
- Sumber: https://pmb.upnyk.ac.id/infoukt (tabel gambar UKT resmi, nominal dalam ribu rupiah). Tabel gambar IPI resmi tidak terbaca teks, nominal IPI tidak ditranskripsi.
- Tahun/jalur: tahun akademik tidak dinyatakan di laman/gambar (`academic_year` kosong). UKT Diploma/Sarjana untuk SNBP, SNBT, dan Seleksi Mandiri (`pathway=SNBP/SNBT`, `also_applies_to=MANDIRI`); IPI hanya Seleksi Mandiri. Kolom Mahasiswa Asing tidak ditranskripsi.
- Hasil: 176 baris ukt.csv (22 prodi x 8 kelompok), 0 sisa.
- Cakupan DB: 22/22 prodi terpadan.

## UNDIKSHA (55) — Universitas Pendidikan Ganesha
- Sumber: SK Rektor 974/UN48/KU/2026 (UKT, 30 Maret 2026) dan SK Rektor 962/UN48/KU/2026 (IPI, 27 Maret 2026), PDF resmi cdn.undiksha.ac.id, ditautkan dari laman biaya PMB 2026.
- Tahun/jalur: SK UKT menyebut Angkatan 2026 tanpa TA eksplisit (`academic_year` kosong, `year_basis=tahun_seleksi_tanpa_TA_eksplisit`), jalur tidak dibedakan. IPI satu nominal per prodi, hanya jalur mandiri SMBJM.
- Hasil: 385 baris ukt.csv (55 prodi x 7 kelompok), 0 sisa. Padanan nama: Pendidikan Ilmu Pengetahuan Alam = Pendidikan IPA; Pendidikan Profesi Keperawatan = Pendidikan Profesi Ners.
- Cakupan DB: 55/56; tidak ada di sumber: Pendidikan Profesi Guru.

## UPI (56) — Universitas Pendidikan Indonesia
- Sumber: API publik resmi PMB UPI (api/public/biaya-pendidikan) di balik https://pmb.upi.edu/biaya-pendidikan; tahun aktif 2026/2027 (entri 2027/2028 tidak aktif, tidak dipakai).
- Tahun/jalur: TA 2026/2027 eksplisit. Jenis biaya resmi "UKT SNBP, SNBT & Seleksi Mandiri" (`pathway=SNBP/SNBT`, `also_applies_to=MANDIRI`); IPI Seleksi Mandiri kelompok 1-8 dicatat min-maks.
- Hasil: 848 baris ukt.csv (106 prodi x 8 kelompok), 0 sisa. Varian kampus daerah dipadankan ke prodi DB berkampus sama; Pendidikan Kewarganegaraan = Pendidikan Pancasila dan Kewarganegaraan, Pendidikan Ilmu Pengetahuan Sosial = Pendidikan IPS, Pendidikan Ilmu Pengetahuan Alam = Pendidikan IPA.
- Cakupan DB: 106/113; tidak ada di sumber: Keperawatan D3, Keperawatan Kampus Sumedang D3, dan 5 prodi profesi (Ners, Pendidikan Profesi Dokter, Pendidikan Profesi Guru, Profesi Ners Kampus Sumedang, Program Profesi Insinyur).

## UNRI (57) — Universitas Riau
- Sumber: https://pmb.unri.ac.id/informasi/biaya (tabel kelompok UKT 1-6 per prodi). SK tarif terbaru tidak ditemukan di domain resmi; tautan "Download SK Tarif UKT" di laman tidak terekspos URL-nya.
- Tahun/jalur: tahun akademik tidak dinyatakan di laman (`academic_year` kosong). Laman registrasi ulang resmi UNRI menyatakan tarif berlaku jalur SNBP, SNBT, dan MANDIRI (`pathway=SNBP/SNBT`, `also_applies_to=MANDIRI`). IPI tidak disebut di laman PMB.
- Hasil: 360 baris ukt.csv (60 prodi x 6 kelompok), 12 baris sisa.csv (Pendidikan Luar Sekolah tanpa padanan yakin di DB; Keperawatan Program B DII-S1 program khusus). Typo sumber dipertahankan di `program_name_raw` (Penddikan Fisika, Agroteknoloi).
- Cakupan DB: 60/70; tidak ada di sumber: Ilmu Tanah, Kedokteran Hewan, Pendidikan Masyarakat, Penyuluhan Pertanian, Proteksi Tanaman, dan 5 prodi profesi.

## UNSRAT (58) — Universitas Sam Ratulangi
- Sumber: pengumuman resmi 2026 (mis. FISIP UNSRAT, pendaftaran kembali SNBT 2026) menyatakan nominal UKT tiap calon mahasiswa hanya dilihat setelah login di regmaba.unsrat.ac.id. Tabel tarif UKT resmi publik per prodi/fakultas untuk 2026/2027 maupun 2025/2026 tidak ditemukan di domain unsrat.ac.id; angka agregator tidak dipakai.
- Hasil: 0 baris ukt.csv, 0 baris sisa.csv.
- Cakupan DB: 0/56 prodi.

## Verifikasi
- Duplikat kunci logis (PTN + prodi mentah + jenjang + jalur/detail + kelompok + tahun): 0 di ukt.csv dan sisa.csv.
- Monotonisitas nominal antar-kelompok dalam prodi/jalur yang sama: semua kelompok tidak menurun, 0 pengecualian.
- Rekonsiliasi UNDIKSHA: multiset 385 nominal hasil transkripsi sama persis dengan 385 nominal di teks lampiran SK UKT; IPI 55 prodi terparse dari SK IPI.
- Sampel 3 baris dicek ulang ke sumber: UPI Administrasi Pendidikan kelompok 8 = Rp5.740.000, IPI Rp16.340.000-Rp19.000.000 (API resmi); UNDIKSHA Pendidikan Bahasa dan Sastra Indonesia UKT 3 = Rp2.450.000, IPI Rp10.000.000 (SK 974/962); UNRI Kedokteran kelompok 6 = Rp23.400.000 (tabel PMB resmi). Ketiganya cocok.
- Semua `source_url` domain resmi PTN (UNPATTI, upnvj.ac.id, pmb.upnyk.ac.id, cdn.undiksha.ac.id, pmb.upi.edu, pmb.unri.ac.id) dan `fetched_at=2026-12-30` di semua baris.
- Batas: UPN Jatim, UNSRAT, dan tabel lengkap UPNVJ/UNPATTI per prodi belum terisi karena sumber resmi publiknya tidak terbaca/tidak ditemukan (403 Penmaru, PDF SK UPN Jatim gagal unduh/tanpa teks, UNSRAT personal via Regmaba, UNPATTI level rumpun). Nominal IPI UPNYK belum terisi.
