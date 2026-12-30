# Catatan provenance: PTN 159 + wilayah

Diambil: 2026-12-20T17:18Z–17:20Z (21 Des 2026 00:18–00:20 WIB). Semua sumber publik tanpa login. Tidak ada 429/blokir.

## Hasil

| File | Baris data | Isi |
|---|---|---|
| `ptn159.csv` | 159 | akademik 76, vokasi 44, ptkin 39 |
| `provinces.csv` | 38 | id = kode Kemendagri 2 digit (sama dengan kode BPS untuk provinsi) |
| `regencies.csv` | 514 | kabupaten 416, kota 98; id = kode Kemendagri 4 digit tanpa titik |

## Dataset A — 159 PTN peserta SNPMB 2027

### Yang resmi dan yang rekonstruksi

- Angka 159 = 76 akademik + 44 vokasi + 39 PTKIN resmi dari peluncuran SNPMB 2027, 15 Des 2026.
  Sumber: Kemdiktisaintek, https://www.dikti.go.id/en/news/article/kemdiktisaintek-luncurkan-snpmb-2027-tegaskan-seleksi-berintegritas
  (juga https://infopublik.id/kategori/nasional-sosial-budaya/1001566/snpmb-2027-resmi-diluncurkan-kemdiktisaintek-ingatkan-siswa-dan-sekolah-hindari-praktik-curang)
- **Daftar nama resmi 159 PTN belum diterbitkan per 21 Des 2026.** Menu Daya Tampung SNBP/SNBT di snpmb.id belum tampil (konsisten dengan `../cek-endpoint-snpmb-2026-12-21.md`); pencarian paparan peluncuran di snpmb.id/files.snpmb.id hanya menemukan dokumen siklus 2026 dan sebelumnya. Jadi daftar nama di `ptn159.csv` adalah **rekonstruksi**, bukan daftar resmi 2027.
- Basis rekonstruksi: SNPMB 2026 diikuti 146 PTN = 76 PTN akademik + 44 politeknik vokasi + 26 PTKIN.
  - Angka resmi 2026: siaran pers SNPMB No. 01/sipers/snpmb/III/2026, https://files.snpmb.id/web2026/01_Sipers_Pengumuman%20Seleksi%20Jalur%20SNBP%202026.pdf
    (bunyi: "146 PTN, yang terdiri atas 76 PTN dan 26 PTKIN sebagai PTN Akademik serta 44 Politeknik Negeri sebagai PTN Vokasi").
  - Daftar nama 146 PTN 2026 beserta jenis dan provinsi: https://cekdayatampung.my.id/ptn/ — situs pihak ketiga yang menyatakan datanya dari halaman daya tampung SNBP/SNBT snpmb.id, diambil 14 Nov 2026. Dihitung ulang dari halaman itu: akademik 76, vokasi 44, PTKIN 26. Ini bukan sumber resmi; dipakai karena daftar nama resmi 2026 tidak ditemukan dalam bentuk satu halaman. Risiko: kesalahan salin situs itu ikut terbawa.
- Karena rincian 2027 mempertahankan 76 dan 44, kelompok akademik dan vokasi diasumsikan sama persis dengan 2026, dan seluruh tambahan +13 ada di PTKIN (26 → 39).
- 13 PTKIN tambahan diidentifikasi sebagai berikut: daftar 59 PTKIN peserta UM-PTKIN 2026 memuat tepat 39 UIN; 26 di antaranya adalah PTKIN peserta SNPMB 2026, dan 13 sisanya adalah baris bertanda `INFERENSI` di `source_note`:
  UIN Sultanah Nahrasiyah Lhokseumawe, UIN Fatmawati Sukarno Bengkulu, UIN Jurai Siwo Lampung,
  UIN Siber Syekh Nurjati Cirebon, UIN Sunan Kudus, UIN Kiai Haji Achmad Siddiq Jember, UIN Madura,
  UIN Syekh Wasil Kediri, UIN Sayyid Ali Rahmatullah Tulungagung, UIN Kiai Ageng Muhammad Besari Ponorogo,
  UIN Palangka Raya, UIN Abdul Muthalib Sangadji Ambon, UIN Palopo.
  Sumber daftar 59 PTKIN: https://www.gubukinspirasi.id/2026/06/pendaftaran-um-ptkin-2026-masih-terbuka.html
  (mengutip daftar UM-PTKIN 2026; bukan laman resmi Kemenag). Nama/provinsi 13 itu juga cocok dengan daftar peserta PMB PTKIN 2027 (59 PTKIN) di http://bangimam-berbagi.blogspot.com/2026/12/pmb-ptkin-tahun-2027.html (blog, bukan resmi).
  Sembilan dari 13 adalah UIN baru hasil alih bentuk IAIN Mei 2025 (Perpres 52–60/2025), resmi diberitakan Kemenag:
  https://kemenag.go.id/nasional/kemensesneg-serahkan-perpres-perubahan-bentuk-11-ptkn-minta-uin-perkuat-distingsi-oHVo2

### Risiko pada 13 nama inferensi

- Belum ada konfirmasi per kampus bahwa 13 nama itu membuka prodi umum di SNBP/SNBT 2027; pencarian pengumuman SNBP 2027 per kampus tidak menemukan konfirmasi untuk kelompok ini (yang terkonfirmasi hanya PTKIN peserta lama, mis. UIN Jakarta, UIN Raden Fatah, UIN Alauddin, UIN Raden Mas Said, UIN Syahada).
- Dua UIN yang lebih baru bisa saja termasuk 39 dan menggeser nama lain: UIN Sultan Amai Gorontalo (Perpres 48/2026) dan UIN Kendari (Perpres 49/2026), alih bentuk Juli 2026, sesudah daftar UM-PTKIN 2026. Daftar PMB PTKIN 2027 di blog di atas sudah menulis Sultan Amai sebagai UIN tetapi Kendari masih IAIN, jadi sumber itu tidak konsisten untuk dua nama ini.
- UIN Siber Syekh Nurjati Cirebon adalah universitas siber/daring; keikutsertaannya di SNPMB paling perlu dicek ulang saat daya tampung 2027 terbit.
- Verifikasi penutup yang dibutuhkan: daftar PTN pada menu Daya Tampung SNBP/SNBT 2027 di snpmb.id begitu terbit (menjelang pendaftaran 2–16 Feb 2027), lalu cocokkan 39 nama PTKIN dan 76/44 lainnya.

### Konvensi kolom `ptn159.csv`

- `name`: nama resmi lengkap. Daftar 2026 memakai nama pendek (mis. "UIN Jakarta", "UIN Malang", "ISBI Aceh"); di sini diperluas (UIN Syarif Hidayatullah Jakarta, UIN Maulana Malik Ibrahim Malang, Institut Seni Budaya Indonesia Aceh). Ejaan mengikuti pemakaian umum resmi; varian yang diketahui: "Abdul Muthalib Sangadji" (juga ditulis Abdoel Moethalib Sangadji), "Sulthan Thaha Saifuddin" (juga Sultan), "Palangka Raya" (juga Palangkaraya), "Institut Teknologi Bacharuddin Jusuf Habibie" (daftar 2026: "Institut Teknologi BJ. Habibie Sulawesi Selatan").
- `short_name`: singkatan lazim, belum diverifikasi satu per satu ke situs PTN.
- `legal_status` dan `website`: **kosong semua** — tidak diverifikasi dalam tugas ini, sesuai izin tugas.
- `province_name`: dinormalisasi ke nama di `provinces.csv` agar bisa di-join (mis. "Yogyakarta" → "Daerah Istimewa Yogyakarta", "Jakarta Raya" → "Daerah Khusus Ibukota Jakarta"). Provinsi mengikuti label SNPMB 2026, bukan selalu lokasi geografis kampus: Universitas Indonesia berlabel DKI Jakarta padahal kampus utama di Depok, Jawa Barat (`city` = Depok). Sebaliknya UIN Syarif Hidayatullah Jakarta berlabel Banten (kampus di Tangerang Selatan) dan Politeknik Negeri Jakarta berlabel Jawa Barat (Depok), sesuai daftar 2026.
- `city`: kabupaten/kota kampus utama, ditulis tanpa awalan "Kabupaten"/"Kota" (jadi campuran nama kota dan kabupaten, mis. Sleman, Bantul, Gowa, Ogan Ilir, Aceh Besar). Belum diverifikasi per kampus ke sumber resmi; untuk kampus multi-lokasi dipilih kampus utama/rektorat. Cocokkan ke `regencies.csv` perlu penambahan awalan dan penanganan nama sama (mis. "Bogor", "Semarang", "Malang" ada versi kabupaten dan kota).

## Dataset B — Wilayah

- Sumber unduhan (curl, satu-satu dengan jeda 2 detik, 2026-12-20T17:19Z):
  - https://raw.githubusercontent.com/prodhokter/dataset-wilayah-indonesia/master/clean/provinces.csv
  - https://raw.githubusercontent.com/prodhokter/dataset-wilayah-indonesia/master/clean/regencies.csv
  - Repo: https://github.com/prodhokter/dataset-wilayah-indonesia — menyatakan rujukan Kepmendagri No. 300.2.2-2138 Tahun 2025, turunan dataset cahyadsn/wilayah (MIT). Kode bertitik dibuang: provinsi 2 digit, kabupaten/kota 4 digit.
- Isi terverifikasi dari file: 38 provinsi, 514 kabupaten/kota (416 kabupaten + 98 kota), tidak ada id ganda, tidak ada `province_id` yatim. Angka 38/514/416/98 sama dengan ringkasan dataset wilayah lain yang ditemukan (mis. https://github.com/SalzBytes/wilayah_indonesia, BPS Semester 1 2025 + Kemendagri 2025).
- `kind` diturunkan dari awalan nama: "Kabupaten …" → `kabupaten`, "Kota …" → `kota`. Semua 514 nama berawalan salah satu dari keduanya, jadi tidak ada tebakan. Konsisten juga dengan pola kode Kemendagri (digit ketiga 1–6 kabupaten, 7–9 kota), tetapi penurunan yang dipakai adalah awalan nama.
- Nama provinsi memakai bentuk panjang resmi dataset: "Daerah Khusus Ibukota Jakarta" dan "Daerah Istimewa Yogyakarta" (bukan DKI Jakarta / DI Yogyakarta). Nama kabupaten/kota mempertahankan awalan "Kabupaten"/"Kota".
- Catatan sumber: repo lain menyebut nomor Kepmendagri berbeda untuk data 2025 yang sama (300.2.2-2430/2025 di https://github.com/ANGGATYASIA/wilayah-indonesia). Nomor keputusan persisnya belum diverifikasi ke dokumen Kemendagri; yang dipakai di sini adalah isi datanya, yang konsisten antar-dataset.
- Kode yang disimpan adalah kode Kemendagri, bukan kode BPS. Untuk provinsi keduanya sama; untuk kabupaten/kota kode BPS dan Kemendagri umumnya sama 4 digit tetapi ada perbedaan pada sebagian wilayah Papua — belum dicek per baris. Skema menyebut `provinces.id` = kode BPS bila ada; untuk provinsi nilai ini memenuhi keduanya.

## Belum terverifikasi (ringkas)

1. Daftar nama resmi 159 PTN SNPMB 2027 (belum diterbitkan); 13 PTKIN tambahan adalah inferensi aritmetika + daftar UIN, dengan dua kandidat penggeser (UIN Sultan Amai Gorontalo, UIN Kendari).
2. Daftar nama 146 PTN 2026 berasal dari situs pihak ketiga yang mengklaim menyalin data SNPMB, bukan dari snpmb.id langsung.
3. `legal_status`, `website` kosong; `short_name` dan `city` belum diverifikasi per kampus.
4. Nomor Kepmendagri rujukan dataset wilayah dan kesetaraan kode kab/kota dengan kode BPS.
