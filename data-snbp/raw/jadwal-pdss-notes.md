# Jadwal, dokumen, dan Monitoring PDSS SNPMB — provenance

Diambil dari halaman publik resmi tanpa login, satu request sekali jalan dengan jeda
antar request (2–3 detik). Waktu di bawah UTC; halaman diakses 2026-12-20T17:18Z
sampai selesai pengambilan PDSS (lihat bagian PDSS).

## Tugas 1 — Jadwal dan dokumen 2027

Sumber yang benar-benar diambil (HTTP 200 semua):

| Halaman | URL persis | Waktu UTC (mulai) |
|---|---|---|
| Jadwal | https://snpmb.id/jadwal-penting | 2026-12-20T17:18:16Z |
| Informasi Umum SNBP | https://www.snpmb.id/snbp/informasi-umum | 2026-12-20T17:18:21Z |
| Informasi Umum UTBK-SNBT | https://www.snpmb.id/utbk-snbt/informasi-umum | 2026-12-20T17:18:25Z |
| Unduhan | https://www.snpmb.id/unduhan | 2026-12-20T17:18:43Z |

### schedule_events.csv (17 baris)

Seluruh tanggal diverifikasi ulang dari tabel di https://snpmb.id/jadwal-penting
(bukan salinan riset sebelumnya) dan cocok dengan fakta yang diberikan koordinator:

- Launching informasi SNPMB 2027: 15 Desember 2026 (pathway ditulis `SNPMB`
  karena tahap bersama, sesuai instruksi "tulis apa adanya bila tahap bersama").
- SNBP (8 tahap): Pengumuman Kuota Sekolah 29 Des 2026; Sanggah 29 Des 2026–15 Jan
  2027; Registrasi Akun SNPMB Sekolah 4–22 Jan 2027; Pengisian PDSS oleh Sekolah
  4 Jan–1 Feb 2027; Registrasi Akun SNPMB Siswa 13 Jan–16 Feb 2027; Pendaftaran
  SNBP 2–16 Feb 2027; Pengumuman Hasil SNBP 30 Mar 2027; Unduh Kartu Peserta SNBP
  2 Feb–30 Apr 2027.
- UTBK-SNBT (8 tahap, pathway `SNBT`): Registrasi Akun SNPMB Siswa 13 Jan–5 Apr
  2027; Pendaftaran UTBK-SNBT 29 Mar–5 Apr 2027; Pembayaran Biaya UTBK 29 Mar–6 Apr
  2027; Unduh Kartu Peserta UTBK-SNBT 11–14 Apr 2027; Pelaksanaan UTBK 20–29 Apr
  2027; Sanggah Keikutsertaan UTBK 7–11 Mei 2027; Pengumuman Hasil SNBT 1 Jun 2027;
  Unduh Sertifikat UTBK 1 Jun–23 Jul 2027.
- Catatan halaman, disalin ke kolom `note`: "Seluruh kegiatan pada hari yang sudah
  ditentukan akan dimulai dan diakhiri pukul 15.00 WIB." Halaman juga menyebut
  jadwal verifikasi dokumen/pendaftaran ulang ada di laman PTN masing-masing
  (tidak dimasukkan sebagai event karena bukan tanggal SNPMB).
- Event satu hari: `ends_on` diisi sama dengan `starts_on`.
- Registrasi Akun SNPMB Siswa muncul dua kali (SNBP dan SNBT) dengan tanggal akhir
  berbeda, persis seperti tabel resmi; tidak digabung.

Halaman Informasi Umum SNBP sudah berisi ketentuan 2027. Halaman Informasi Umum
UTBK-SNBT saat diambil masih berisi ketentuan 2026 (UTBK 2026, unduh kartu
11–15 April 2026, biaya Rp200.000) — jadi jadwal SNBT di CSV hanya bersumber dari
halaman Jadwal, bukan dari halaman informasi umum SNBT.

### documents.csv (3 baris)

Dari https://www.snpmb.id/unduhan, bagian "Umum" — hanya tiga dokumen tertaut
publik saat diambil, semuanya 2027:

1. Paparan Informasi Peluncuran SNPMB Tahun 2027 (`paparan`) —
   https://files.snpmb.id/web2027/Informasi%20SNPMB%202027.pdf
2. Siaran Pers Peluncuran SNPMB Tahun 2027 (`siaran_pers`) —
   https://files.snpmb.id/web2027/Sipers%20Peluncuran%20SNPMB%20Tahun%202027.pdf
3. Kebijakan Pendaftaran KIP Kuliah 2027 (`peraturan`) —
   https://files.snpmb.id/web2027/Kebijakan%20Pendaftaran%20KIP%20Kuliah%202027.pdf

Judul ditulis tanpa kata "baru" (label penanda di halaman, bukan bagian judul).
URL disalin persis dari atribut href. Berkas PDF-nya sendiri tidak diunduh.

Bagian Unduhan lain — "Akun SNPMB", "PDSS-SNBP", "UTBK-SNBT", "Portofolio" —
ada sebagai judul accordion tetapi isinya kosong di HTML publik. Jadi panduan
portofolio/panduan PDSS/panduan pendaftaran 2027 belum tertaut publik per
pengambilan ini; cek ulang menjelang Januari–Februari 2027.

Dokumen 2026 yang masih tertaut dari halaman Informasi Umum UTBK-SNBT tidak
dimasukkan ke documents.csv (di luar cakupan 2027), dicatat di sini supaya tidak
hilang: Panduan Pendaftaran UTBK SNBT 2026
(https://files.snpmb.id/web2026/Panduan%20Pendaftaran%20UTBK%20SNBT%202026.pdf)
dan lima tata cara pembayaran bank (Mandiri/BNI/BTN/BRI/BSI) di folder
files.snpmb.id/web2026/ yang sama.

## Tugas 2 — Master sekolah Monitoring PDSS

### Rantai penemuan endpoint (semua dari HTML/JS publik)

1. https://www.snpmb.id/snbp/viewer-data-sekolah diambil satu request
   (2026-12-20T17:18:30Z, HTTP 200). HTML-nya memuat persis satu iframe:
   `<iframe id="iframe-responsive" style="width: 100%; height: 80vh;" src="https://pantau-snbp.snpmb.id/">`
2. https://pantau-snbp.snpmb.id/ diambil satu request (2026-12-20T17:18:48Z,
   HTTP 200, 1.219 byte). Isinya shell aplikasi Dart: memuat
   `/js/main.dart.js?v=2025.0.33` dan dua CSS.
3. https://pantau-snbp.snpmb.id/js/main.dart.js?v=2025.0.33 diambil satu request
   (2026-12-20T17:19:00Z, HTTP 200, 485.765 byte). Di JS publik itu endpoint data
   tertulis jelas sebagai path relatif (same-origin):
   - `GET /api/public/v1/pdss/school/finalization/search` dengan parameter
     `csv=true` (selalu), `province_code` (selalu), dan opsional `keyword`,
     `city_code`, `education_form_id`, `status`, `is_erapor_enabled`.
     Responsnya CSV 8 kolom.
   - `GET /api/public/v1/pdss/list/city?province_code=...` (daftar kab/kota)
   - `GET /api/public/v1/pdss/statistic/finalization/total`
   - `GET /api/public/v1/pdss/statistic/erapor/total`
   Dua endpoint statistik tidak diambil (tidak dibutuhkan untuk master sekolah).
4. Daftar kode provinsi (39, termasuk `350000` Luar Negeri) dan pemetaan kode
   jenis sekolah serta kode status juga tertulis di JS yang sama (konstanta
   dropdown aplikasi), jadi tidak ada tebakan endpoint/parameter.

### Pengambilan data

- Satu request uji untuk DKI Jakarta (`province_code=010000`, provinsi default
  aplikasi) pada 2026-12-20T17:19:11Z: HTTP 200, `text/csv`, 146.866 byte,
  1.186 baris sekolah. Header respons persis:
  `school_id,npsn,name,type,address_city,address_province,status,is_erapor_enabled`
- Lalu 38 provinsi lain diambil berurutan satu-satu dengan jeda 2,5 detik antar
  request, tanpa login, tanpa captcha, tanpa 429/blokir. `school_id` (UUID
  internal) tidak disimpan ke CSV hasil; kolom yang disimpan sesuai tugas.
- Data yang tampil adalah siklus 2026 (sesuai cek sebelumnya: finalisasi nilai
  25.679 sekolah). Tidak ada data siswa/nilai yang diambil; hanya daftar sekolah
  agregat publik ini.

### Pemetaan kolom schools_pdss.csv

Kolom: `name,npsn,province_name,regency_name,status,erapor,form`

- `name` ← `name`, `npsn` ← `npsn` (apa adanya).
- `province_name` ← `address_province` apa adanya, mis. `Prov. D.K.I. Jakarta`,
  `Luar Negeri`.
- `regency_name` ← `address_city` apa adanya, mis. `Kota Adm. Jakarta Pusat`.
- `status` ← kode `status` diterjemahkan memakai label dropdown aplikasi:
  1=Pengisian Selesai, 2=Kurikulum Sudah Final, 3=Siswa Eligible Sudah Final,
  4=Profil/Jurusan Sudah Final, 5=Belum Mengisi, 6=Tidak Selesai.
  Ini status finalisasi PDSS, BUKAN status negeri/swasta pada tabel `schools`
  di skema — koordinator perlu memetakannya ke `school_pdss_status`, bukan
  `schools.status`.
- `erapor` ← `is_erapor_enabled` apa adanya: `Ya`/`Tidak`.
- `form` ← kode `type` (education_form_id) diterjemahkan memakai konstanta
  aplikasi. Yang muncul di data antara lain: 13=SMA, 15=SMK, 16=MA, 17=MAK,
  29=SLB, 37=SMTK, 39=SMAg.K, 44=SMAK, 55=SPK SMA, 60=Utama W P.
  Daftar lengkap kode yang muncul + jumlahnya ada di ringkasan hasil di bawah.
  Perhatian: skema `schools.form` hanya mengizinkan SMA/SMK/MA/MAK/lainnya,
  jadi SMTK/SMAg.K/SMAK/SPK SMA/SLB/Utama W P perlu dipetakan koordinator
  (mis. ke `lainnya`) bila masuk tabel itu.

### Hasil

Pengambilan selesai 2026-12-20T17:22:15Z. Semua 39 provinsi (termasuk Luar
Negeri) HTTP 200 `text/csv`, tanpa blokir/captcha/429.

- **Total: 40.245 baris sekolah** di `schools_pdss.csv` (+1 baris header).
- NPSN: 40.245 unik, 0 kosong, 0 duplikat. Nama dan kab/kota: 0 kosong.
  Setiap berkas provinsi hanya memuat satu `province_name` yang sesuai.
- Baris per provinsi: Jawa Barat 6.308; Jawa Timur 5.933; Jawa Tengah 3.314;
  Sumatera Utara 2.717; Banten 1.900; Sulawesi Selatan 1.519; Nusa Tenggara
  Barat 1.398; Lampung 1.367; Sumatera Selatan 1.292; Riau 1.222; D.K.I.
  Jakarta 1.186; Nusa Tenggara Timur 1.133; Aceh 1.096; Kalimantan Barat 918;
  Sumatera Barat 801; Jambi 706; Sulawesi Tenggara 646; Sulawesi Tengah 611;
  Kalimantan Timur 560; Kalimantan Selatan 534; Maluku 517; Kalimantan Tengah
  496; Sulawesi Utara 484; Maluku Utara 481; D.I. Yogyakarta 475; Bali 366;
  Kepulauan Riau 335; Bengkulu 327; Sulawesi Barat 327; Papua 206; Kepulauan
  Bangka Belitung 180; Gorontalo 178; Papua Barat Daya 138; Kalimantan Utara
  136; Papua Tengah 128; Papua Pegunungan 111; Papua Barat 105; Papua Selatan
  81; Luar Negeri 13. (Nama provinsi di CSV memakai awalan `Prov. ` persis dari
  respons, kecuali `Luar Negeri`.)
- Status finalisasi: Pengisian Selesai 25.637; Belum Mengisi 12.534; Tidak
  Selesai 2.013; Profil/Jurusan Sudah Final 61. Kode status 2 (Kurikulum Sudah
  Final) dan 3 (Siswa Eligible Sudah Final) tidak muncul di data. Angka
  Pengisian Selesai 25.637 dekat tetapi tidak sama dengan "finalisasi nilai
  25.679 sekolah" dari cek tampilan sebelumnya — metrik/waktu berbeda, jangan
  disamakan.
- e-Rapor: Ya 1.526; Tidak 38.719.
- Bentuk sekolah (`form`): SMA 15.062; SMK 14.418; MA 10.345; SMTK 154;
  SPK SMA 134; SMAK 75; SMAg.K 48; MAK 9.
- Urutan baris CSV: per kode provinsi menaik (010000 Jakarta lebih dulu), di
  dalam provinsi urutan persis respons server.

## Hambatan / catatan untuk koordinator

- Tidak ada hambatan akses: semua halaman dan endpoint publik tanpa login,
  tidak ada captcha/429. Ritme: satu-satu, jeda 2–3 detik.
- Halaman Informasi Umum UTBK-SNBT dan bagian Unduhan selain "Umum" masih
  kosong/2026 per 2026-12-20; panduan portofolio 2027 belum tertaut publik.
- Data PDSS masih siklus 2026. Endpoint yang sama kemungkinan dipakai ulang
  untuk siklus 2027; ambil ulang setelah pengisian PDSS 2027 berjalan
  (4 Jan–1 Feb 2027) bila master/status 2027 dibutuhkan.
- `status` di schools_pdss.csv adalah status finalisasi PDSS, bukan
  negeri/swasta; `form` memuat nilai di luar CHECK skema `schools.form`
  (SMTK/SMAg.K/SMAK/SPK SMA). Keduanya perlu pemetaan saat perakitan database.
- Berkas mentah per provinsi dan HTML/JS sumber hanya disimpan di /tmp sesi ini
  (tidak persisten); CSV hasil + catatan ini adalah artefak yang diserahkan.
