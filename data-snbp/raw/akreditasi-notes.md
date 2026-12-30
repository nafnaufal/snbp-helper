# Akreditasi institusi + prodi 159 PTN — catatan pengambilan

Dicek/diambil 27 Desember 2026 sekitar 20.15–20.18 WIB. Hasil utama: **direktori
BAN-PT tidak terjangkau dari VM ini** (koneksi ditutup server tanpa respons), jadi
akreditasi penuh (peringkat + no SK + tahun + kedaluwarsa + status) **belum
terambil**. Yang dihasilkan adalah berkas mentah jujur: 159 baris institusi dengan
peringkat fallback resmi terbatas untuk 145 PTN, dan berkas prodi kosong
(header saja). `snbp.db` tidak disentuh.

## Pola direktori BAN-PT: yang terverifikasi dan yang belum

URL yang diuji (sesuai `prodi-akreditasi-notes.md`):

- Institusi: `https://www.banpt.or.id/direktori/institusi/pencarian_institusi.php`
- Prodi: `https://banpt.or.id/direktori/prodi/pencarian_prodi.php`

Terverifikasi dari fetch teks publik (salinan crawler 27 Des 2026 09.10 dan
09.29 UTC, bukan sesi live):

- Halaman institusi adalah tabel DataTables: ada "Show entries", kotak "Search:",
  baris "Loading...", "Showing 0 to 0 of 0 entries", Previous/Next. Kolom persis:
  `Perguruan Tinggi | Peringkat | No. SK | Tahun SK | Wilayah | Tanggal
  Kedaluwarsa | Status Kedaluwarsa`. Kaki tabel: PTN, PTAN, PTAS, PTKL, 01-16
  PTS di bawah LLDIKTI.
- Halaman prodi kolom persis: `Perguruan Tinggi | Program Studi | Strata |
  Wilayah | No. SK | Tahun SK | Peringkat | Tanggal Kedaluwarsa | Status
  Kedaluwarsa`, kaki tabel PTN/PTAN/PTAS/PTKL/01-17. Jadi PTKIN tercakup.
- Baris hasil tidak ikut ter-fetch (data dimuat sesudah halaman, konsisten
  dengan DataTables ajax/server-side atau muat-sekali-lalu-filter).

Belum terverifikasi: form action, nama parameter pencarian, dan endpoint ajax
DataTables-nya. HTML mentah halaman tidak bisa dibaca dari VM karena semua
request langsung ke banpt.or.id ditutup server (lihat Hambatan), jadi pola
request per PTN vs muat sekali **belum terkunci**. Panduan publik menyebut
filter per kolom (nama PT, peringkat, no SK, wilayah) yang langsung menampilkan
hasil, tapi itu bukan bukti pola request.

Catatan robots: satu situs pihak ketiga (universitas.id, halaman Sumber Data)
menyatakan robots.txt BAN-PT tidak mengizinkan pengambilan otomatis direktori.
Klaim ini **belum terverifikasi** dari VM (robots.txt ikut tidak terjangkau).
Sebelum pengambilan massal dari IP mana pun, cek robots.txt dulu; bila memang
melarang otomatisasi, jalurnya ekspor/izin operator atau pengecekan manual,
bukan scraping sopan sekalipun.

## Hambatan: banpt.or.id menutup koneksi dari VM

Request langsung dari VM (jeda 4 detik antar request, tanpa login, UA browser
biasa), semuanya gagal dengan pola sama — server menutup koneksi tanpa respons
HTTP (curl "Empty reply from server", Python `RemoteDisconnected`), bukan
429 dan bukan captcha:

1. `https://www.banpt.or.id/direktori/institusi/pencarian_institusi.php` (curl)
2. `https://banpt.or.id/direktori/institusi/pencarian_institusi.php` (curl,
   TLS 1.3 handshake selesai, lalu koneksi ditutup sesudah GET)
3. `https://www.banpt.or.id/` (Python)
4. `http://www.banpt.or.id/direktori/institusi/pencarian_institusi.php` (Python)
5. `https://sapto2.banpt.or.id/` (Python)
6. Direktori institusi lagi dengan TLS 1.2/HTTP2 (gagal verifikasi sertifikat
   lewat egress proxy)

Sesudah itu berhenti menyentuh BAN-PT, sesuai aturan tugas (berhenti bila
blokir, jangan bypass). Dugaan: WAF/geo/IP datacenter egress VM ditolak.
Sebagai pembanding, `data.kemdiktisaintek.go.id` dan
`siaga.kemdiktisaintek.go.id` merespons 200 normal dari VM yang sama, jadi
bukan koneksi VM yang mati. `web.archive.org` juga menutup koneksi dari VM,
jadi snapshot HTML lama tidak bisa dipakai untuk membaca endpoint ajax.

Jumlah request total sesi ini: 6 langsung ke banpt.or.id (semua gagal di atas),
2 fetch teks direktori (salinan crawler), 1 ke web.archive.org (gagal), 1 ke
siaga.kemdiktisaintek.go.id, 3 ke data.kemdiktisaintek.go.id (beranda,
halaman dataset, unduh XLSX). Tidak ada login, captcha tidak di-bypass, API
pihak ketiga berbayar/anti-bot yang muncul di pencarian (anakin.io, anysite.io)
tidak dipakai.

## Fallback yang dipakai: Portal Data Kemdiktisaintek (peringkat saja)

Supaya berkas institusi tidak kosong total, peringkat diisi dari dataset resmi
terbuka "Data Jumlah Perguruan Tinggi dan Status Akreditasi Pada Tahun 2025"
(`data.kemdiktisaintek.go.id`, berkas `Perguruan Tinggi Terakreditasi.xlsx`,
3.568 baris PT; kolom `provinsi_pt, kab_kota_pt, npsn, nama_pt, akred_pt`).
Batasan yang wajib diingat:

- Isinya data tahun ajaran 2024 yang diterbitkan 2025: lag 1–2 tahun.
- Hanya peringkat/status akreditasi. **Tanpa no SK, tahun SK, tanggal
  kedaluwarsa, status kedaluwarsa, dan wilayah BAN-PT.** Kolom-kolom itu kosong
  di CSV kecuali 5 baris sampel lama.
- Ini bukan baris direktori BAN-PT dan tidak boleh dimuat ke `accreditations`
  seolah-olah hasil BAN-PT terkini. Setiap baris ditandai di `match_note`.
- Peringkat disimpan apa adanya, tanpa konversi A = Unggul. Distribusi 145
  baris terisi: Unggul 79, Baik Sekali 36, Baik 13, B 13, A 4.

Pencocokan ke 159 PTN (`universities.csv`): 134 nama cocok persis (termasuk 5
sampel lama), 10 cocok lewat varian nama portal, 1 atas nama lama sebelum alih
status, 14 tidak ketemu. Tidak ada hasil ambigu (nama persis ganda nol).

Varian nama portal yang dipakai (dicatat per baris di `match_note`):
Universitas Halu Oleo (Haluoleo), Universitas Maritim Raja Ali Haji (UMRAH),
Universitas Sembilanbelas November Kolaka, Universitas Trunodjoyo Madura,
UIN Syarif Hidayatullah / Maulana Malik Ibrahim / Sunan Ampel / Sunan Gunung
Djati / Sunan Kalijaga (tanpa nama kota), UIN Sumatera Utara Medan.
Nama lama: UIN Madura masih tercatat Institut Agama Islam Negeri Madura
(peringkat B bisa mendahului alih status ke UIN).

14 PTN tanpa peringkat (kosong di CSV, jangan diisi dari agregator):
Institut Seni Indonesia Bali (4), Universitas Syiah Kuala (68), Politeknik
Negeri Jember (93), Politeknik Negeri Medan (102), Politeknik Pertanian Negeri
Kupang (117), Politeknik Pertanian Negeri Samarinda (120), dan 8 UIN baru yang
nama lamanya pun tidak ada di dataset portal: UIN Sultanah Nahrasiyah
Lhokseumawe (147), UIN Jurai Siwo Lampung (149), UIN Sunan Kudus (151), UIN
Syekh Wasil Kediri (154), UIN Kiai Ageng Muhammad Besari Ponorogo (156), UIN
Palangka Raya (157), UIN Abdul Muthalib Sangadji Ambon (158), UIN Palopo (159).
Angka dalam kurung adalah `university_id`.

5 baris sampel lama (`akreditasi-institusi-sampel.csv`, 21 Des 2026) dipertahankan
apa adanya dengan no SK/tahun/kedaluwarsa dan `source_url` verifikasi aslinya:
Universitas Indonesia, Universitas Gadjah Mada, Institut Teknologi Sepuluh
Nopember, Universitas Lampung, Politeknik Negeri Jakarta, semua Unggul.
Peringkat kelimanya sama dengan Portal Data 2025. Kedaluwarsa Universitas
Lampung 21 Des 2026 sudah lewat pada tanggal pengambilan ini; status
perpanjangan terbarunya belum terverifikasi dan jadi prioritas cek ulang.

Kolom `status` kosong untuk semua 159 baris dan wilayah tidak ada di skema
output tugas ini; keduanya hanya bisa diisi dari direktori BAN-PT.

## Akreditasi prodi: belum terambil, celah LAM belum bisa diukur

`akreditasi-prodi.csv` hanya berisi header, 0 baris data. Direktori prodi
BAN-PT berada di host yang sama dan ikut tidak terjangkau, jadi query per PTN
(S1/D4/D3) tidak bisa dijalankan dari VM. Karena baseline BAN-PT-nya nol,
ukuran celah LAM **tidak bisa diukur** dari sesi ini: secara efektif prodi
seluruh 159 PTN belum diketahui akreditasinya. Menghabiskan waktu di 6+ situs
LAM sebelum baseline BAN-PT ada tidak masuk akal, sesuai urutan di
`prodi-akreditasi-notes.md`. Portal SIAGA (`siaga.kemdiktisaintek.go.id/
akreditasi/`) terkonfirmasi hanya aplikasi tautan ke BAN-PT/LAM, bukan basis
data terpadu, dan tidak dipakai lebih jauh.

## Verifikasi yang dilakukan

- `akreditasi-institusi.csv`: tepat 159 baris data, `university_id` dan nama
  tanpa duplikat, urutan mengikuti `universities.csv` (76 akademik, 44 vokasi,
  39 PTKIN). Peringkat terisi 145/159, no SK + kedaluwarsa terisi 5/159
  (sampel lama), status terisi 0/159.
- `akreditasi-prodi.csv`: 0 baris data, header sesuai spesifikasi tugas.
- Contoh 5 baris dicek ulang sebatas yang bisa dari VM: kelima sampel lama
  cocok persis dengan `akreditasi-institusi-sampel.csv` dan peringkatnya sama
  dengan Portal Data 2025. Cek ulang ke direktori BAN-PT **tidak bisa**
  dilakukan dari VM; itu bagian dari langkah berikutnya di bawah.
- Duplikat dilaporkan: nol duplikat id/nama di output institusi; pencocokan
  portal tidak menghasilkan kandidat ganda untuk nama persis.

## Langkah berikutnya yang dibutuhkan (di luar VM ini)

1. Dari IP Indonesia / browser live pengguna: buka kedua URL direktori,
   cek robots.txt BAN-PT lebih dulu. Lakukan 1–2 pencarian uji (mis. Universitas
   Indonesia dan Universitas Lampung), catat endpoint ajax DataTables dan
   parameternya dari tab Network, atau apakah tabel dimuat sekali.
2. Bila robots mengizinkan dan pola jelas: ambil institusi 159 PTN dan prodi
   per PTN (saring S1/D4/D3) dengan jeda 3–5 detik, isi no SK, tahun,
   kedaluwarsa penuh, status, wilayah; timpa peringkat fallback Portal Data
   dan tandai baris yang berubah. Verifikasi 5 sampel lama di direktori,
   terutama perpanjangan Universitas Lampung.
3. Sesudah baseline prodi BAN-PT ada, ukur celah per PTN/rumpun, baru isi dari
   LAM yang jalurnya publik dan jelas.
4. Skema `accreditations.valid_until` masih INTEGER tahun; tanggal penuh
   kedaluwarsa hanya tersimpan di CSV mentah ini. Putuskan perubahan skema
   sebelum memuat data BAN-PT nanti.
