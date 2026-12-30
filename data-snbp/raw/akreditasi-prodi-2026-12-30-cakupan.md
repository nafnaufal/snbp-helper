# Cakupan raw akreditasi prodi — 30 Desember 2026

Pengambilan dari sumber resmi saja (direktori LAM), publik tanpa login.
Tidak ada captcha/WAF yang di-bypass, tidak ada proxy, tidak ada agregator.
`snbp.db` hanya dibaca untuk pemadanan; tidak ditulis. `data.json` tidak disentuh.

Hasil:
- `akreditasi-prodi-2026-12-30.csv` — 417 baris terpadan ke `study_programs.id`
  (417 id unik, tanpa duplikat), dari 47 PTN.
- `akreditasi-prodi-2026-12-30-tak-terpadan.csv` — 25 baris resmi yang tidak
  terpadan, masing-masing dengan alasan; tidak dipaksa masuk.

Total baris resmi yang terkumpul: 442. Jenjang yang diambil hanya S1/D4/D3/profesi
(sesuai `study_programs.degree`); S2/S3/D1/D2 dan status "Tidak Berlaku"
(LAMINFOKOM) disaring keluar sebelum pemadanan.

## Uji akses per sumber (sekali, sopan, 30 Des 2026)

| Sumber | URL yang diuji | Hasil | Baris terpadan |
|---|---|---|---:|
| BAN-PT direktori prodi | https://www.banpt.or.id/direktori/prodi/pencarian_prodi.php | Halaman terbuka, hanya header tabel (Perguruan Tinggi \| Program Studi \| Strata \| Wilayah \| No. SK \| Tahun SK \| Peringkat \| Tanggal Kedaluwarsa \| Status Kedaluwarsa), baris hasil tidak ikut ter-fetch (tabel dimuat sesudah halaman). Konsisten dengan catatan 27 Des: request langsung dari VM ditutup server (dugaan WAF/IP datacenter). Tidak di-bypass. | 0 |
| LAMDIK (kependidikan) | https://lamdik.or.id/hasil-akreditasi/ | Bisa diakses normal. Satu halaman memuat seluruh direktori: 6.632 prodi terakreditasi (S1 5.023, Profesi 230, D4 1, S2 1.124, S3 254) dengan peringkat, no SK, tanggal SK, tanggal kedaluwarsa. | 333 |
| LAMINFOKOM | https://laminfokom.or.id/official/data-akreditasi-1.html | Bisa diakses normal. Satu halaman direktori hasil akreditasi (termasuk riwayat "Tidak Berlaku", disaring keluar) dengan peringkat, no SK, tahun SK, tanggal kedaluwarsa, status. | 79 |
| LAM Teknik (SAKTI) | https://sakti.lamteknik.or.id/database-akreditasi?page=288 | Bisa diakses normal, tapi terpaginasi 10 baris/halaman (halaman terindeks sampai ±290) dan daftarnya tidak menampilkan no SK (detail SK per klik). Hanya 1 halaman terakhir yang diambil; 5 baris PTN-nya masuk dengan `decree_no` kosong dan catatan eksplisit. | 5 |
| LAMPTKes (kesehatan) | https://lamptkes.org/Hasil-Akreditasi-Terakreditasi | Halaman terbuka tapi hanya memuat batch terakhir: 34 baris "Terakreditasi" SK Nov 2026, semuanya PTS. Direktori pencariannya berbasis form (pilih prodi/institusi lalu cari); tidak ada tabel penuh yang ter-fetch. | 0 |
| LAMEMBA (ekonomi) | https://lamemba.or.id/hasil-terakreditasi/ | Halaman terbuka, hanya header tabel (Perguruan Tinggi \| Program Studi \| Jenjang \| Sertifikat \| SK), baris hasil tidak ikut ter-fetch (dimuat sesudah halaman). | 0 |
| LAMSAMA (sains) | pencarian situs lamsama.or.id | Tidak ditemukan direktori hasil akreditasi publik yang terindeks; yang ada berita agregat hasil 2023–2024 (357 akreditasi, tanpa daftar per prodi). Belum dicek lebih dalam dari menu situsnya. | 0 |
| Situs PTN (contoh UNCEN) | https://www.lpmpp.uncen.ac.id/wp-content/uploads/2026/10/Akreditasi-Prodi-Terbaru-6-Oktober-2026.pdf | PDF daftar akreditasi prodi resmi UNCEN per 6 Okt 2026 ada di indeks pencarian, tapi fetch teksnya gagal (upstream fetch failed, tanpa status HTTP). Tidak diulang sesuai aturan fetch gagal. | 0 |

## Cakupan per PTN (baris terpadan)

Akademik (LAMDIK pendidikan + LAMINFOKOM + SAKTI): UNESA 42, UNJ 41, UNNES 41,
UNP 41, UNM 38, UNY 36, UM 35, UPI 34, UNS 27, USU 2, UNG 2, UNIMED 1, UNIMA 1,
UGM 1, UNUD 1. Sembilan PTN pertama diambil menyeluruh dari direktori LAMDIK
(semua prodi kependidikan S1/profesi yang tampil); sisanya hanya dari
LAMINFOKOM/SAKTI, bukan pengambilan menyeluruh per PTN.

PTKIN: UIN Jakarta 12 (LAMDIK, menyeluruh untuk nama
"Universitas Islam Negeri Syarif Hidayatullah" di direktori). PTKIN lain belum dicek.

Vokasi (LAMINFOKOM, prodi informatika/komputer saja): PNP 6, POLIJE 5,
POLINEMA 4, PNC 3, POLIBAN 3, POLIBATAM 3, POLINDRA 3, dan 2 baris untuk
PNJ, PNL, PNUP, POLBAN, POLBENG, POLINES, POLIWANGI, POLMED, POLNES, POLSRI,
POLTESA; 1 baris untuk PNB, PNK, PNM, POLIMDO, POLIMEDIA, POLINEF, POLINELA,
POLITALA, POLITAP, POLNEP, POLNUSTAR, POLSUB, POLTEKBA.

PTN lain (112 dari 159) belum dicek pada putaran ini.

## Yang belum terambil padahal sumbernya bisa diakses

- LAMDIK: direktori penuh 6.632 baris tersedia dalam satu halaman, tetapi
  ekstraksi putaran ini per PTN prioritas. Hasil pencarian nama terpotong
  untuk UPI (83 dari 105 kecocokan tampil), UNY (85 dari 100), UNESA (84 dari 86);
  sisa kecocokan tertua (termasuk kemungkinan S1 lama) belum diambil.
  PTN kependidikan lain dan PTKIN lain belum diekstrak sama sekali.
- LAMINFOKOM: pencarian "Politeknik Negeri" terpotong (79 dari 99 kecocokan
  tampil); universitas akademik selain "Universitas Negeri *" (mis. UI, UGM,
  ITS, IPB, UIN) belum diekstrak.
- LAM Teknik SAKTI: ±290 halaman × 10 baris, tanpa no SK di daftar; pengambilan
  massal per halaman tidak dilakukan (tidak sopan/tidak masuk akal untuk raw
  tanpa no SK). Jalur yang masuk akal: daftar akreditasi resmi per PTN, atau
  direktori BAN-PT dari IP/browser pengguna.
- BAN-PT, LAMEMBA, LAMPTKes: baris hasil tidak ter-fetch dari VM ini (alasan
  persis di tabel uji akses). Ini menutup sebagian besar prodi non-kependidikan/
  non-informatika (ekonomi, kesehatan, sains, hukum, sosial, pertanian, dll)
  sampai ada akses direktori dari IP Indonesia/browser live pengguna atau
  daftar resmi per PTN yang ter-fetch.

## Pemadanan dan catatan kualitas

- Padanan: nama PTN persis (satu alias: "Universitas Islam Negeri Syarif
  Hidayatullah" di LAMDIK = UIN Jakarta di DB), lalu nama prodi + jenjang
  persis sesudah normalisasi huruf/tanda baca. Varian kampus hanya dipadankan
  bila DB punya baris kampus itu sendiri.
- 25 tak terpadan: 19 prodi tidak ada di `study_programs` untuk PTN+jenjang itu
  (terbanyak Pendidikan Ilmu Pengetahuan Alam/Sosial S1 di beberapa PTN —
  kemungkinan nama DB berbeda atau prodi belum masuk DB; kandidat mirip dicatat
  di kolom reason), 6 varian kampus UPI/POLNAM yang hanya punya prodi induk di DB.
- 6 baris `valid_until` kosong: SK Ak-PSB UNESA, direktori LAMDIK menulis "-".
- 5 baris `decree_no` kosong: SAKTI LAM Teknik, no SK tidak tampil di daftar;
  `year` diambil dari tanggal "Berlaku Mulai" dan ditandai di note.
- Peringkat disimpan apa adanya dari direktori (Unggul 313, Baik Sekali 72,
  Baik 23, Terakreditasi Unggul 6, Terakreditasi Pertama 2, Terakreditasi 1);
  tidak ada konversi A = Unggul.
- Transkripsi manual dari teks direktori resmi yang ter-fetch; belum ada cek
  silang baris-per-baris ke sertifikat SK. Koordinator sebaiknya sampel-cek
  sebelum import, terutama no SK dan tanggal kedaluwarsa.
