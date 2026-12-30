# Persebaran penerimaan SNBP per sekolah — catatan pengumpulan

Berkas: `school_acceptance_reports.csv` (mentah, belum masuk `snbp.db`).
Waktu ambil: 27 Desember 2026, malam WIB (sekitar 20.15–20.30 WIB).
Hanya sumber publik tanpa login. Agregat saja; nama siswa tidak disimpan.

## Hasil

| Tahun | Baris | Sekolah unik | Baris total sekolah | Jumlah diterima (baris total) | Cocok NPSN |
|---|---|---|---|---|---|
| 2026 | 318 | 295 | 292 | 9.662 | 317/318 (99,7%) |
| 2025 | 83 | 77 | 77 | 3.749 | 83/83 (100%) |
| 2024 | 32 | 32 | 32 | 1.297 | 32/32 (100%) |
| Total | 433 | — | 401 | 14.708 | 432/433 (99,8%) |

Sisa baris adalah rincian per PTN tujuan (`university_name` terisi, 32 baris),
mis. MAN 3 Sleman 2026 per PTN, MAN IC Pekalongan, SMAN 9 Banda Aceh,
SMAN 2 Bireuen, MAN 4 Jakarta 2025, SMA Muhammadiyah 1 Yogyakarta 2025,
MAN 1 Yogyakarta ke UGM, SMAN 3 Kupang ke Undana, SMAN 1 Cempaga ke UPR.

Komposisi: coverage complete 217, top_list_only 191, partial 25.
source_kind media 274, school_announcement 159.
confidence reported 341, unverified 51, official 41.

Konteks nasional (SNPMB via media): lolos SNBP 2026 178.981, 2025 173.028,
2024 156.029. Dataset ini hanya menangkap sekitar 5,4% / 2,2% / 0,8% dari
total nasional itu. **Parsial dan bias, bukan lengkap.**

Satu-satunya baris tanpa NPSN: SMA Santa Maria 1 Bandung 2026 (13) — di
`schools.csv` hanya ada SMA Santa Maria 2 Bandung, jadi `school_id`/`npsn`
dikosongkan dan alasannya ditulis di `note`.

## Metode pencarian

Mesin pencari web, query bahasa Indonesia, pola utama:

- `"lolos SNBP 2026" siswa sekolah`, `"diterima SNBP 2026" MAN siswa`,
  `pengumuman SNBP 2026 siswa diterima SMAN`, `"murid lolos SNBP 2026"`,
  `"diterima melalui SNBP 2026"`, `"lolos jalur SNBP 2026"`
- Per wilayah: `"siswa lolos SNBP 2026" Jawa Barat/Jawa Timur/Jawa Tengah SMAN`,
  Sumatera Utara, Sulawesi Selatan, Lampung, Aceh, Kalimantan, Bali/NTB/NTT,
  Sumatera Barat/Riau/Jambi, Yogyakarta/Banten/Jakarta, Papua/Maluku,
  Sulawesi Utara/Tengah/Tenggara, Sumatera Selatan/Bengkulu,
  Gorontalo/Kepri/Bangka (tiga terakhir hampir tidak menghasilkan sekolah)
- Per jenis: `"lolos SNBP 2026" MAN Kemenag siswa madrasah`, SMK negeri,
  SMA swasta
- Daftar rekap: `masuk-ptn "jumlah siswa lolos SNBP 2026 terbanyak"`,
  `"rekapitulasi SNBP 2026" sekolah`,
  `"daftar sekolah" "lolos SNBP 2026" Dinas Pendidikan`
- Pola yang sama untuk 2025 (`"siswa lolos SNBP 2025" SMAN/MAN/SMK`,
  `"sekolah terbanyak lolos SNBP 2025"`) dan 2024
  (`"siswa lolos SNBP 2024"`, `"lolos SNBP 2024" MAN Kemenag`)

Sumber paling efisien adalah daftar rekap Cadisdik/Dinas/Kemenag yang
diteruskan media/aggregator, lalu pengumuman sekolah/Kemenag individual.
Daftar rekap yang dipakai antara lain: Bandung/Cimahi SMAN top-33 dan SMA
swasta top-32 Cadisdik VII (masuk-ptn.com), Jakarta top-40 (jedadulu.com) +
daftar MA Jakarta Kemenag DKI (RCTI+), Dairi rekap Cabdis IV (dairi24jam.id),
Lembata (detiksatu.com), Jembrana (masuk-ptn.com), Pati Raya Cabdisdik III
(Lintas Muria), Pangandaran MA (Kemenag kab.), Jember MA (Kemenag Jember),
Padang 2025 (tabel dalam skripsi UIN Imam Bonjol), Sulsel top-10 2025
(Humas Dinas Pendidikan Sulsel via media), infografis aggregator Jatim
top-10, DIY top-10, Banjarmasin (ketiganya `confidence=unverified`).

## Aturan pembersihan

- `coverage=complete`: artikel mengklaim total sekolah.
  `partial`: campuran jalur tak terpisah bersih, hanya sebagian (per-PTN,
  "di antaranya", daftar terpotong, angka sementara/selisih besar).
  `top_list_only`: baris dari daftar peringkat/top-N wilayah.
- Campuran jalur dikeluarkan bila bisa dipisah dari daftar/rincian, selisihnya
  ditulis di `note`. Contoh: SMAN 1 Bantarsari (SPAN/Poltekkes/PMDK terpisah),
  SMAN 3 Bandar Lampung 91 -> 89 (1 Univ. Pertamina + 1 IT PLN bukan PTN
  SNBP), SMAN 1 Sedayu 45 -> 42 (3 Poltekkes), SMAN 1 Taman 47 -> 45
  (2 Poltekkes), SMA Khadijah 50 -> 47 (3 golden ticket Unair),
  MAN 1 Banda Aceh 278 total -> SNBP 99 (SNBT 168 dll. terpisah).
- Campuran tak terpisah tetap dimasukkan dengan `coverage=partial` + note
  eksplisit "bukan SNBP murni": SMAN 1 Bululawang 121 (SNBP+SNBT),
  SMAN 16 Padang 82 (SNBP+SNBT), SMAN 1 Puri 168 (SNBP+SNBT 2024),
  SMAN 1 Payakumbuh 76 (2025). Downstream wajib memfilter baris partial ini.
- Judul vs isi beda: pakai isi/daftar, tandai selisihnya. Contoh terbesar
  SMAN 1 Kamal 2026: media/Diknas Jatim 107 vs situs sekolah 307; dipakai
  107, `coverage=partial`.
- Tahun salah label: artikel Kemenag bertanggal Maret 2025 yang menulis
  "SNBP 2024" (MAN 2 Kota Malang 68, MAN 3 Cirebon 19) dicatat sebagai 2025
  dengan note ambiguitas tahun.
- `source_kind`: situs sekolah/Kemenag/Disdik = `school_announcement`
  (Kemenag/Disdik resmi juga `confidence=official`); media/aggregator =
  `media`; IG/FB resmi sekolah = `school_announcement`/`reported`;
  infografis aggregator dan situs lemah (Scribd, balaiwarga, Eduosmo,
  jurnal sekunder, tabel skripsi) = `unverified`.

## Pencocokan ke schools.csv

Normalisasi nama (kapital, SMAN/SMA NEGERI, SMKN/SMK NEGERI, MAN, tanda
baca), kandidat diskor dari petunjuk kab/kota/provinsi. Sekitar 24 baris
diperbaiki manual (mis. MAN 1 Kota Batam = "MAN BATAM", SMK RUS Kudus =
SMK Raden Umar Said Kudus, SMA Labs Rawamangun = SMA Labschool Jakarta —
duplikat 36 dari dua sumber digabung jadi satu baris). Audit provinsi dan
nama generik menemukan 8 salah cocok awal (mis. ke "SMAN 1" Mojokerto),
semuanya sudah diperbaiki ke sekolah yang benar sebelum CSV final.
Duplikat (sekolah, tahun, PTN) dicek: tidak ada.

## Verifikasi contoh

Sumber dibuka ulang penuh (bukan hanya snippet) antara lain:
daftar Bandung SMAN 33 + swasta 32, Dairi, Lembata, Jembrana, Jakarta 40,
Kemenag Pangandaran (MAN 1: 3, MAN 2: 15, MAS YPK Cijulang: 4,
MAS Sabilil Muttaqien: 4, total 26), situs SMAN 1 Kamal (307),
Kemenag Sleman MAN 3 Sleman 43 + rincian PTN jumlah 43,
SMAN 5 Bandar Lampung 2025: 102 + rincian jumlah 102,
SMAN 1 Ajibarang 2025: daftar 59 + rincian jumlah 59.
Semua cocok dengan baris CSV. Nama siswa di halaman-halaman itu tidak
disimpan.

## Bias cakupan

- Sekolah besar/unggulan dan yang aktif publikasi (website/IG) jauh lebih
  terwakili; daftar top-N memperparah bias ke jumlah lolos besar.
- Jawa dan kota besar dominan. SMK/MA swasta kecil, Papua/Maluku,
  Sulawesi tengah-utara, Gorontalo, Kepri, Babel, Sulawesi Barat,
  Kalimantan Utara/Timur tipis atau kosong.
- 2025 dan terutama 2024 jauh lebih tipis karena halaman lama terindeks
  lebih sedikit dan sebagian tertimpa pengumuman tahun berikutnya.
- Angka sering "yang telah melapor" per awal April sehingga bisa naik
  sesudahnya; rekap wilayah sering berlabel data sementara.
- eligible/applicants hanya terisi bila sumber menyebutnya; penyebutnya
  tidak seragam (eligible, pendaftar, kuota, total kelas XII) — baca `note`.

## Hambatan

- Snippet pencarian terpotong: sebagian angka dihitung dari daftar/poster
  (ditandai di note), sebagian daftar mungkin belum lengkap (`partial`).
- Sekolah sering menghitung Poltekkes/SPAN-PTKIN/golden ticket/PTS sebagai
  "jalur prestasi" dalam satu judul SNBP.
- Selisih judul vs isi dan antar-sumber cukup sering; yang besar ditandai.
- IG/FB resmi sekolah dipakai sebagai sumber karena banyak sekolah hanya
  mengumumkan di sana; URL-nya bisa berubah/hilang.
- Aggregator infografis (Jatim/DIY/Banjarmasin) belum terverifikasi ke
  sekolah; angka Banjarmasin SMAN 1/2/7 (105/106/103) jauh di atas sekolah
  lain di daftar yang sama dan perlu verifikasi sebelum dipakai serius.
