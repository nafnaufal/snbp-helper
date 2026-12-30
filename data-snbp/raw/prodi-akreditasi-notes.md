# Kelayakan data prodi per PTN + akreditasi untuk produk SNBP

Dicek 21 Desember 2026 (WIB), publik tanpa login. Tidak ada captcha yang di-bypass,
tidak ada login, tidak ada bulk request. Sampel: `akreditasi-institusi-sampel.csv` (5 baris).

## Ringkasan vonis

| Kebutuhan | Jalur sopan | Vonis |
|---|---|---|
| Akreditasi institusi 159 PTN | Direktori BAN-PT | **Bisa.** Publik, tanpa login/captcha. 159 request sopan realistis (<15 menit), mungkin jauh lebih sedikit bila tabel dimuat sekali. |
| Akreditasi prodi | Direktori prodi BAN-PT (+ LAM untuk celah) | **Bisa, dengan catatan.** Direktori BAN-PT per Nov 2026 juga memuat banyak keputusan LAM, jadi mulai dari sana; LAM per rumpun hanya untuk prodi yang tidak muncul. Query per PTN, bukan per prodi. |
| Daftar prodi per PTN | PDDikti langsung | **Tidak bisa secara sopan.** Pencarian/API PDDikti dilindungi reCAPTCHA; jangan bypass. |
| Daftar prodi per PTN | Dataset terbuka Portal Data Kemdiktisaintek | **Bisa, ini jalur utamanya.** XLSX publik resmi turunan PDDikti, tapi lag 1–2 tahun ajaran. |
| Daftar prodi peserta SNBP 2027 yang definitif | Menu daya tampung SNPMB (Feb 2027) | **Wajib untuk rekonsiliasi akhir**, belum terbit saat dicek. |

## 1. BAN-PT direktori institusi

URL persis yang diuji:

- `https://www.banpt.or.id/direktori/institusi/pencarian_institusi.php` (Institusi terkini)
- `https://banpt.or.id/direktori/prodi/pencarian_prodi.php` (Program Studi terkini)

Hasil uji (fetch teks publik, 21 Des 2026 ~00.18 WIB):

- Kedua halaman terbuka **tanpa login dan tanpa captcha**. Tidak ada 429/blokir.
- Kolom tabel institusi persis: `Perguruan Tinggi | Peringkat | No. SK | Tahun SK | Wilayah | Tanggal Kedaluwarsa | Status Kedaluwarsa`.
  Ini memetakan bersih ke `accreditations` (grade, decree_no, year, valid_until).
- Kolom tabel prodi persis: `Perguruan Tinggi | Program Studi | Strata | Wilayah | No. SK | Tahun SK | Peringkat | Tanggal Kedaluwarsa | Status Kedaluwarsa`.
  Strata membantu memisahkan S1/D4/D3 untuk `study_programs.degree`.
- Keterangan wilayah di kaki tabel: PTN, PTAN (agama negeri, relevan untuk 39 PTKIN),
  PTAS, PTKL, dan kode LLDIKTI untuk PTS. Artinya PTKIN tercakup di direktori yang sama.
- Nomor SK pada hasil pencarian berfungsi sebagai tautan unduh sertifikat (menurut panduan
  publik Des 2026); tidak perlu diunduh untuk kebutuhan produk, cukup catat nomornya.

Hambatan yang belum terpecahkan malam ini:

- Fetch teks hanya mengembalikan header tabel, **tanpa baris hasil dan tanpa field form**.
  Jadi pola parameter pencarian (nama parameter GET/POST, atau apakah seluruh tabel dimuat
  sekali lalu difilter di klien ala DataTables) **belum terverifikasi**. Tangkapan layar
  publik hasil pencarian UGM (Des 2026) menunjukkan filter di atas tabel dan satu baris
  hasil, konsisten dengan tabel yang difilter, tapi itu bukan bukti pola request.
- Karena itu nilai sampel 5 PTN di CSV **tidak** diambil dari baris direktori malam ini,
  melainkan diverifikasi silang dari sumber yang menyebut SK BAN-PT yang sama:
  arsip/surat resmi PTN (UGM, ITS, Unila One Data) dan agregator yang menyatakan sumbernya
  Direktori BAN-PT diambil 4 Des 2026 (UI, PNJ). `source_url` di CSV adalah URL verifikasi
  yang benar-benar dipakai, bukan URL direktori, supaya provenance tidak mengarang.
- Langkah verifikasi berikutnya (satu sesi browser manual/live, bukan bulk): buka halaman
  institusi, cari satu PTN, catat apakah URL berubah / request apa yang terkirim, dan
  apakah hasil bisa dibatasi per nama PTN. Baru sesudah itu pola 159 request dikunci.

Sampel 5 PTN (semua Unggul, kebetulan sampelnya PTN besar):

| PTN | No. SK | Tahun | Kedaluwarsa |
|---|---|---|---|
| Universitas Indonesia | 40/SK/BAN-PT/Ak.Ppj/PT/I/2023 | 2023 | 2027-12-28 |
| Universitas Gadjah Mada | 2006/SK/BAN-PT/Ak.Ppj/PT/XII/2022 | 2022 | 2027-12-28 |
| Institut Teknologi Sepuluh Nopember | 885/SK/BAN-PT/Ak.Ppj/PT/XI/2023 | 2023 | 2028-11-22 |
| Universitas Lampung | 799/SK/BAN-PT/Ak.KP/PT/X/2023 | 2023 | 2026-12-21 |
| Politeknik Negeri Jakarta | 1286/SK/BAN-PT/Ak/PT/VII/2024 | 2024 | 2029-07-02 |

Catatan sampel:

- Universitas Lampung kedaluwarsa **hari ini, 21 Des 2026** menurut One Data Unila dan
  sertifikatnya (satu portal internal Unila menulis 20 Des 2026, selisih sehari).
  Ini contoh nyata kenapa `valid_until` perlu tanggal penuh, bukan hanya tahun:
  skema `accreditations.valid_until INTEGER` akan kehilangan presisi ini. Rekomendasi:
  ubah jadi TEXT tanggal ISO, atau terima kehilangan itu secara sadar.
- Istilah peringkat sedang transisi (Permendiktisaintek 39/2025): direktori bisa menampilkan
  A/B/C, Unggul/Baik Sekali/Baik, dan status baru Terakreditasi/Terakreditasi Unggul
  berdampingan. Simpan apa adanya dari SK, jangan konversi A = Unggul.
- Akreditasi institusi adalah kewenangan BAN-PT untuk semua PTN termasuk PTKIN,
  jadi satu sumber ini menutup 159 PTN tanpa perlu LAM.

Perkiraan pengambilan 159 PTN (ritme sopan, sesudah pola form terverifikasi):

- Skenario 1 request per PTN + jeda 3–5 detik: 159 request, sekitar 8–13 menit,
  ditambah retry manual untuk nama yang ambigu (nama mirip antar-PTN, singkatan).
  Ini setara beban satu manusia yang mengecek daftar, sangat wajar.
- Skenario tabel dimuat sekali: 1–beberapa request total, selesai dalam hitungan menit.
- Risiko utama bukan rate-limit, tapi **pencocokan nama**: pakai nama resmi lengkap,
  cocokkan wilayah (PTN/PTAN) dan kota, dan tandai hasil ganda untuk cek manual.
  Perkiraan 5–10% baris butuh mata manusia, sekitar 30–60 menit kurasi.

Akreditasi prodi:

- Query per PTN di direktori prodi (159 request, jeda sama, ~10–15 menit) jauh lebih sopan
  daripada per prodi (orde ribuan prodi S1/D4/D3 di 159 PTN). Satu query nama PTN
  mengembalikan semua prodinya sekaligus, lalu saring strata S1/D4/D3 di sisi kita.
- Per Nov 2026 direktori prodi BAN-PT juga memuat banyak keputusan yang diterbitkan LAM,
  jadi cakupannya lebih luas dari kewenangan BAN-PT sendiri. Celahnya diisi LAM per rumpun:
  LAM-PTKes (kesehatan), LAMEMBA (ekonomi/manajemen/bisnis/akuntansi), LAMDIK (kependidikan),
  LAM INFOKOM (informatika/komputer), LAM Teknik (keteknikan), LAMSAMA (sains alam/ilmu formal),
  plus LAM baru yang terus bertambah lewat perubahan Peraturan BAN-PT 13/2024
  (sudah belasan kali diubah sampai 2026, mis. LAMDEPILAR, LAM PTIP, LAMWISATA).
  Portal `https://siaga.kemdiktisaintek.go.id/akreditasi/` hanya direktori tautan ke
  BAN-PT/LAM, bukan basis data terpadu, jadi tidak menghemat request.
- Usaha LAM hanya untuk prodi yang tidak ketemu di BAN-PT: perkirakan puluhan sampai
  ratusan query manual/semi-manual tersebar di 6+ situs dengan pola form berbeda-beda.
  Ini bagian paling mahal dari akreditasi prodi, jadwalkan sesudah tahu ukuran celahnya,
  jangan di awal. Untuk produk SNBP, akreditasi prodi yang kosong lebih baik ditampilkan
  kosong daripada diisi dari agregator tanpa SK.

## 2. PDDikti: tidak ada jalur sopan langsung, tapi ada dataset terbuka resmi

PDDikti langsung (`https://pddikti.kemdiktisaintek.go.id/program-studi` diuji):

- Halaman publiknya hanya agregat per rumpun ilmu (total lulusan, persentase), bukan
  daftar prodi per PTN yang bisa diambil.
- Pencarian mahasiswa/dosen/PT/prodi dilindungi captcha. Dokumentasi pihak ketiga
  (APIPedia, Nov 2026) menyebut API PDDikti mewajibkan header token reCAPTCHA v3 dan
  menolak request server-side dengan HTTP 403. Sesuai aturan tugas: **tidak di-bypass**,
  dan wrapper/ekstensi pihak ketiga yang mengakali token itu bukan jalur sopan.
- API tidak resmi pihak ketiga (wrapper berbayar dsb.) hanya layak disebut sebagai opsi
  berisiko: melanggar semangat perlindungan captcha, provenance tidak bisa diaudit,
  bisa mati/berbayar sewaktu-waktu, dan datanya tetap turunan PDDikti. Jangan jadi
  sumber utama `study_programs`.

Jalur resmi yang sopan: Portal Data Pendidikan Tinggi, Sains, dan Teknologi
(`data.kemdiktisaintek.go.id`, walidata Pusdatin). URL persis yang diuji:

- `https://data.kemdiktisaintek.go.id/dataset/data-program-studi-pendidikan-tinggi-tahun-2025`
  "Data Program Studi Pendidikan Tinggi Tahun 2025": daftar program studi aktif
  tahun ajaran 2024, berkas `Program Studi.xlsx` 2.669,07 KB, tombol Unduh publik.
- `https://data.kemdiktisaintek.go.id/dataset/perguruan-tinggi`
  "Data Perguruan Tinggi Tahun 2025": daftar PT tahun ajaran 2024, `Perguruan Tinggi.xlsx` 558,10 KB.
- `https://data.kemdiktisaintek.go.id/dataset/data-jumlah-perguruan-tinggi-dan-status-akreditasi-pada-tahun-2025`
  daftar PT + status akreditasi dirinci wilayah, kode NPSN, nama PT, status akreditasi;
  `Perguruan Tinggi Terakreditasi.xlsx` 131,92 KB. Berguna sebagai cek silang status,
  tapi tidak menggantikan BAN-PT karena tanpa nomor SK dan tanggal kedaluwarsa.
- Tautan unduh dataset prodi mengarah ke endpoint unduhan publik yang merespons 200
  berupa berkas XLSX biner (terkonfirmasi malam ini, isi kolomnya belum dibaca).
  Tidak ada login/captcha di halaman dataset maupun unduhannya.

Kelebihan: resmi, satu unduhan per dataset (3 request total), mencakup PTKIN
(prodi UIN terbukti ada di data turunan PDDikti ini), dan jadi fondasi
`universities` + `study_programs` (nama, jenjang, PT induk) tanpa ribuan request.

Kekurangan dan usaha:

- **Lag**: dataset "2025" berisi tahun ajaran 2024. Prodi baru 2025/2026, prodi yang
  tutup/berubah nama, dan perubahan jenjang tidak akan tercermin. Untuk SNBP 2027 ini
  hanya fondasi awal, bukan daftar peserta.
- Kolom persis di dalam XLSX belum diverifikasi malam ini (berkas biner, tidak dibaca).
  Langkah pertama pengambilan nanti: unduh 3 berkas, catat header kolom, baru petakan
  ke skema. Jangan asumsikan ada kode prodi SNPMB di dalamnya; kode SNPMB kemungkinan
  hanya datang dari menu daya tampung SNPMB.
- Penyaringan 159 PTN peserta dari 4.303 PT / 34.711 prodi nasional butuh daftar
  159 PTN yang bersih (nama resmi + kode) sebagai kunci pencocokan. Usaha pencocokan
  nama dan pembersihan: perkirakan setengah sampai satu hari kerja, sebagian besar
  untuk nama PTN yang berubah/berbeda ejaan antar-sumber.

Alternatif/pelengkap, urut prioritas:

1. **Daya tampung SNPMB Februari 2027** (menu belum terbit saat dicek 21 Des 2026,
   lihat `cek-endpoint-snpmb-2026-12-21.md`): daftar prodi peserta SNBP yang definitif
   per PTN + daya tampung, sekaligus sumber `program_offerings`. Ini yang menentukan
   prodi mana yang benar-benar bisa dipilih siswa, termasuk subset prodi PTKIN yang
   dibuka lewat SNBP (prodi keagamaan PTKIN umumnya lewat SPAN-PTKIN, bukan SNBP).
   Rekonsiliasi dataset PDDikti terhadap daftar ini: prodi di SNPMB tapi tidak di
   dataset = prodi baru, tambahkan manual; prodi di dataset tapi tidak di SNPMB =
   tidak ditawarkan SNBP tahun itu, jangan tampilkan sebagai pilihan.
2. **Kurasi manual per PTN** hanya untuk selisih hasil rekonsiliasi di atas dan
   PTN yang datanya janggal: perkirakan puluhan PTN, bukan 159, bila fondasi dataset
   dan SNPMB sudah ada. Kurasi penuh 159 PTN dari situs masing-masing PTN tidak
   realistis dan tidak perlu.
3. **Situs PTN** untuk verifikasi titik (nama prodi resmi, akreditasi yang diklaim kampus),
   bukan sumber massal: formatnya beda-beda dan sering basi, seperti terlihat di sampel.
4. Agregator pihak ketiga hanya untuk cek silang kewajaran, tidak pernah sebagai
   sumber utama dan tidak untuk mengisi SK/kedaluwarsa tanpa verifikasi BAN-PT/LAM.

## 3. Rekomendasi urutan pengambilan

1. Unduh 3 XLSX Portal Data Kemdiktisaintek (3 request), catat kolom, bangun fondasi
   `universities` + `study_programs` tersaring 159 PTN dan jenjang S1/D4/D3.
   Usaha: unduh hitungan menit, pencocokan/pembersihan 0,5–1 hari.
2. Verifikasi pola form BAN-PT dalam satu sesi manual (1–2 pencarian), lalu ambil
   akreditasi institusi 159 PTN dengan jeda 3–5 detik. Usaha: <15 menit request,
   30–60 menit kurasi nama ambigu.
3. Ambil akreditasi prodi per PTN dari direktori prodi BAN-PT (159 request, jeda sama).
   Ukur celah prodi tanpa hasil sebelum menyentuh LAM.
4. Isi celah akreditasi prodi dari LAM per rumpun, manual/semi-manual, hanya untuk
   prodi peserta SNBP. Usaha tergantung ukuran celah, ini pos termahal.
5. Februari 2027: ambil daya tampung SNPMB, rekonsiliasi daftar prodi peserta,
   isi `program_offerings`, tambahkan prodi baru secara manual.
6. Jadwalkan penyegaran akreditasi berkala (mis. bulanan) hanya untuk baris yang
   kedaluwarsanya dekat, contoh Unila yang habis 21 Des 2026. Jangan ambil ulang
   159 PTN tiap kali tanpa alasan.

Total request sopan untuk fondasi lengkap di luar LAM dan SNPMB: sekitar 320 request
(3 unduhan + 159 institusi + 159 prodi) tersebar dengan jeda, di bawah 30 menit
waktu request. Yang mahal bukan request-nya, tapi pencocokan nama dan celah LAM.

## Batasan penilaian ini

- Pola parameter form BAN-PT belum terverifikasi (fetch teks tidak menampilkan form/baris);
  vonis "bisa" untuk BAN-PT bertumpu pada halaman publik tanpa login/captcha, kolom tabel
  yang terbaca, dan bukti hasil pencarian publik, bukan pada uji submit form malam ini.
- Isi kolom XLSX Portal Data belum dibaca; pemetaan kolom ke skema masih perlu satu
  langkah unduh-dan-inspeksi.
- Sampel 5 PTN semuanya Unggul dan PTN besar; PTN kecil/PTKIN bisa punya peringkat
  lama (A/B/C) atau status baru, dan nama yang lebih ambigu. Sampel tidak membuktikan
  tingkat keberhasilan pencocokan 159 PTN.
- Tidak ada database yang dibuat, sesuai tugas.
