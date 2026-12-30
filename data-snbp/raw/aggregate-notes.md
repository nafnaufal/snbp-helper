# Dataset 3 — Statistik agregat hasil SNBP: catatan sumber

Diambil 2026-12-27 malam WIB, data publik tanpa login. Output CSV:
`aggregate_stats.csv` (45 baris: 2026 = 16, 2025 = 18, 2024 = 11).
Semua angka CSV dari dokumen resmi SNPMB/Kemdiktisaintek di bawah.
Angka dari media/agregator/pemprov **tidak** masuk CSV; kutipan yang
sempat ditemukan dicatat di lampiran terakhir hanya sebagai petunjuk,
jangan diimpor.

## Dokumen resmi yang dipakai (tersimpan di `raw/`)

| Berkas lokal | Dokumen | URL resmi persis | Diambil | Ukuran |
|---|---|---|---|---|
| `paparan-hasil-snbp-2026.pdf` | Paparan "Hasil Seleksi Nasional Berdasarkan Prestasi (SNBP) Tahun 2026", Panitia SNPMB 2026, Jakarta 31 Maret 2026, 22 slide | https://files.snpmb.id/web2026/Paparan%20Hasil%20SNBP%202026.pdf | 2026-12-27 20:17 WIB | 3.176.443 byte |
| `sipers-hasil-snbp-2026.pdf` | Siaran Pers No. 01/sipers/snpmb/III/2026, Pengumuman Hasil SNBP Tahun 2026, 31 Maret 2026, 2 hal. | https://files.snpmb.id/web2026/01_Sipers_Pengumuman%20Seleksi%20Jalur%20SNBP%202026.pdf | 2026-12-27 20:17 WIB | 252.157 byte |
| `pengumuman-kipk-snbp-2026.pdf` | Paparan "Pengumuman KIP Kuliah Jalur SNBP Tahun 2026", PPAPT Kemdiktisaintek, 11 slide | https://files.snpmb.id/web2026/Pengumuman%20KIPK%20SNBP%202026.pdf | 2026-12-27 20:17 WIB | 1.032.449 byte |
| `sipers-hasil-snbp-2025.pdf` | Siaran Pers No. 04/sipers/snpmb/III/2025, Pengumuman Hasil SNBP Tahun 2025, 18 Maret 2025, 2 hal. | https://files.snpmb.id/web2025/04_Sipers_Pengumuman%20Seleksi%20Jalur%20SNBP%202025.pdf | 2026-12-27 20:17 WIB | 244.346 byte |
| `sipers-penutupan-snbp-2025.pdf` | Siaran Pers No. 03/sipers/snpmb/II/2025, Penutupan Pendaftaran SNBP 2025, 18 Februari 2025, 2 hal. (tautan unduh dari blog resmi https://www.snpmb.id/blog/siaran-pers-penutupan-pendaftaran-snbp-2025) | https://files.snpmb.id/web2025/03_Sipers_Penutupan%20Pendaftaran%20SNBP%202025.pdf | 2026-12-27 20:20 WIB | 223.708 byte |

## Halaman/slide tiap kelompok angka

Paparan Hasil SNBP 2026 (sumber utama, termasuk tren 2024–2026):

- Slide 3 — daya tampung SNBP 2026 per jenis PTN: PTN Akademik 151.079,
  PTN Vokasi 26.929, PTKIN 11.009, jumlah 189.017.
- Slide 4 — daya tampung SNBP 2026 per jenjang: D3 15.758, D4 24.061,
  S1 149.198, jumlah 189.017.
- Slide 5 — data pendaftar 2024–2026: sekolah finalisasi
  20.696/21.793/25.679; siswa eligible 900.018/951.675/987.248
  (e-rapor 2025: 65.581; 2026: 84.369); siswa finalisasi nilai
  715.216/930.844/981.172; siswa mendaftar 702.312/776.515/806.242;
  unggah portofolio 22.278/26.728/26.333; pendaftar KIP Kuliah
  205.218/255.474/287.831; PTN terlibat 145/146/146.
- Slide 6 — pendaftar per jenis sekolah 2024–2026 (SMA/SMK/MA/SPK/
  Lainnya), hanya applicants, tanpa accepted. Ini sumber baris
  `jenis_sekolah` ketiga tahun.
- Slide 7–8 — tren pendaftar PTN Akademik/Vokasi 2024–2026 terpisah
  KIP vs reguler. Akademik: total 677.490/745.579/774.263, KIP
  202.740/253.351/285.504. Vokasi: total 61.289/73.792/77.256, KIP
  21.038/28.798/33.071. Lihat selisih definisi KIP akademik di bawah.
- Slide 9 — hasil 2026 PTN Akademik: daya tampung 162.116, pendaftar
  774.263 (Pilihan 1: 760.486; Pilihan 2: 595.336), pendaftar KIP
  273.980, diterima 155.543 (Pilihan 1: 142.212; Pilihan 2: 13.331),
  diterima pendaftar KIP 53.897.
- Slide 10 — hasil 2026 PTN Vokasi: daya tampung 26.929, pendaftar
  77.256 (Pilihan 1: 45.756; Pilihan 2: 58.398), pendaftar KIP 33.071,
  diterima 23.438 (Pilihan 1: 19.381; Pilihan 2: 4.057), diterima
  pendaftar KIP 10.574.
- Slide 11–12 — tren diterima 2024–2026. Akademik: total
  136.464/150.547/155.543, KIP 39.489/48.051/53.897. Vokasi: total
  19.970/22.481/23.438, KIP 7.603/9.467/10.574.
- Slide 13–16 — 10 PTN peminat terbanyak, 10 PTN penerima KIP
  terbanyak, 10 prodi pendaftar terbanyak akademik/vokasi: di luar
  dimension yang diminta, tidak masuk CSV.
- **Tidak ada slide provinsi asal** di paparan 2026.

Siaran Pers Hasil SNBP 2026 (hal. 1): 146 PTN (76 PTN + 26 PTKIN
sebagai PTN Akademik, 44 Politeknik Negeri sebagai PTN Vokasi);
total peserta 806.242 (SMA 509.858, SMK 190.498, MA 104.786, lainnya
1.100); daya tampung 189.017; akademik pendaftar 774.263, daya
tampung 162.116, lulus 155.543 (142.212 + 13.331), KIP lulus 53.897;
vokasi pendaftar 77.256, daya tampung 26.929, lulus 23.438
(19.381 + 4.057), KIP lulus 10.574. Sumber baris `jenis_ptn` 2026.

Paparan KIPK SNBP 2026 slide 6: pendaftar KIP Kuliah lulus SNBP
64.471, eligible KIP Kuliah (DTSEN desil 1–4) 33.045, non-eligible
31.426. Slide 7: distribusi eligible per desil/PIP (total 33.045),
di luar dimension diminta. Tidak ada provinsi; slide 8 hanya 20 PT
dengan eligible KIP terbanyak.

Siaran Pers Hasil SNBP 2025 (hal. 1): 146 PTN (76 + 26 PTKIN
akademik, 44 vokasi); total peserta 776.515 (SMA 494.593, SMK
179.513, MA 101.434, lainnya 975); daya tampung 181.425; akademik
pendaftar 745.579, daya tampung 155.179, lulus 150.547
(136.990 + 13.557), KIP lulus 50.553; vokasi pendaftar 73.792, daya
tampung 26.246, lulus 22.481 (18.751 + 3.730), KIP lulus 9.467.
Sumber baris `jenis_ptn`, `pilihan` (accepted), dan
`kip_kuliah_akademik` (accepted) 2025.

Siaran Pers Penutupan Pendaftaran SNBP 2025 (hal. 1): daya tampung
181.425 (D3 16.150, D4/Sarjana Terapan 22.603, Sarjana 142.672);
pilihan pertama per jenjang D3 24.520, D4 61.665, S1 690.330;
pilihan kedua D3 34.325, D4 61.812, S1 541.800; eligible 951.675.
Sumber baris `jenjang` 2025 (applicants = pilihan pertama, lihat
keputusan pemetaan).

## Keputusan pemetaan ke CSV

- Kolom persis `year,pathway,dimension,dimension_key,applicants,
  accepted,eligible,source_url`; pathway selalu `SNBP`; dimension
  hanya `total`, `jenis_sekolah`, `jenis_ptn`, `pilihan`, `jenjang`,
  `kip` (dan `provinsi_asal` kosong, lihat bawah).
- **Daya tampung tidak punya kolom** di skema `aggregate_stats`
  (hanya applicants/accepted/eligible), jadi daya tampung **tidak**
  dimasukkan ke CSV agar tidak mengaburkan makna applicants. Semua
  angka daya tampung ada di catatan ini: total 2026 = 189.017
  (akademik 162.116 versi slide 9/siaran, vokasi 26.929; per jenjang
  D3 15.758/D4 24.061/S1 149.198), total 2025 = 181.425 (akademik
  155.179, vokasi 26.246; per jenjang D3 16.150/D4 22.603/S1
  142.672), 2024 hanya dari kutipan siaran pers (akademik 132.450,
  vokasi 33.608, total turunan 166.058 — belum terverifikasi PDF
  resmi, lihat lampiran).
- `total/semua`: applicants total, accepted total (turunan
  akademik+vokasi; tidak tercetak sebagai satu angka di dokumen
  mana pun), eligible total. 2026: 806.242/178.981/987.248. 2025:
  776.515/173.028/951.675. 2024: 702.312/156.434/900.018 (accepted
  turunan tren paparan 2026, konflik dengan kutipan siaran 2024 —
  lihat selisih).
- `jenis_sekolah`: applicants saja per SMA/SMK/MA/SPK/Lainnya dari
  paparan slide 6. Accepted per jenis sekolah tidak ada di dokumen
  resmi mana pun yang ditemukan, dikosongkan. Siaran pers
  menggabungkan SPK+Lainnya sebagai "lainnya" (2026: 1.100 =
  716+384; 2025: 975 = 658+317), konsisten.
- `jenis_ptn`: PTN Akademik (termasuk PTKIN sesuai siaran pers) vs
  PTN Vokasi, applicants+accepted. Perhatian: satu peserta bisa
  memilih prodi akademik dan vokasi sekaligus, jadi jumlah
  applicants kedua baris melebihi total peserta (2026:
  774.263+77.256 = 851.519 > 806.242). Accepted tidak tumpang
  tindih dan menjumlah ke total. Baris PTKIN terpisah tidak dibuat
  karena hanya daya tampungnya yang terpisah (slide 3), tanpa
  applicants/accepted.
- `pilihan`: kunci `akademik_pilihan_1/2` dan `vokasi_pilihan_1/2`
  (applicants+accepted per jenis PTN, sesuai cara dokumen
  menyajikannya). Baris gabungan pilihan 1/2 tidak dibuat agar
  dimension ini tidak dobel hitung bila dijumlahkan; turunan
  gabungannya: accepted Pilihan 1 2026 = 161.593, Pilihan 2 =
  17.388; 2025 = 155.741 dan 17.287. Applicants Pilihan 1 gabungan
  2026 = 760.486+45.756 = 806.242 (sama dengan total peserta,
  semua peserta punya pilihan 1); Pilihan 2 gabungan = 653.734.
  Untuk 2025 applicants per pilihan per jenis PTN hanya ada di
  paparan 2025 yang tidak ditemukan, jadi dikosongkan.
- `jenjang`: hanya 2025, applicants = peserta yang memilih jenjang
  itu pada **pilihan pertama** (D3 24.520, D4 61.665, S1 690.330;
  jumlahnya persis total peserta 776.515). Pilihan kedua per
  jenjang (34.325/61.812/541.800) tidak masuk CSV agar tidak dobel.
  Accepted per jenjang tidak diterbitkan di dokumen yang ditemukan.
  Untuk 2026 dan 2024 applicants per jenjang tidak ada di dokumen
  resmi yang ditemukan (paparan 2026 hanya daya tampung per
  jenjang), jadi tidak ada baris jenjang 2026/2024.
- `kip`: `kip_kuliah` = total pendaftar KIP Kuliah (slide 5) dan,
  untuk 2026/2024, accepted total turunan akademik+vokasi;
  `kip_kuliah_akademik`/`kip_kuliah_vokasi` per jenis PTN;
  `kip_kuliah_eligible` (2026 saja) = accepted 64.471 dengan
  eligible KIP Kuliah 33.045 dari paparan KIPK — eligible di sini
  adalah status bantuan DTSEN desil 1–4 di antara yang lulus,
  **bukan** eligible SNBP, jangan dicampur. Applicants KIP
  akademik+vokasi melebihi total pendaftar KIP karena peserta bisa
  memilih kedua jenis PTN. Accepted 2025 pada baris `kip_kuliah`
  dikosongkan karena dua dokumen resmi selisih (lihat bawah);
  accepted per jenis PTN 2025 memakai siaran pers 2025 untuk
  akademik dan tren paparan 2026 untuk vokasi (vokasi konsisten di
  kedua dokumen). Applicants KIP akademik 2025 dikosongkan karena
  definisi tren slide 7 berbeda dari definisi hasil/siaran (lihat
  selisih) dan angka definisi hasil hanya ada di kutipan media
  atas paparan 2025 yang tidak ditemukan.
- 2024: seluruh baris dari slide tren paparan 2026 (satu-satunya
  dokumen resmi yang ditemukan yang memuat 2024). PDF resmi
  paparan/siaran pers hasil SNBP 2024 tidak ditemukan (lihat
  hambatan), jadi baris `pilihan`, `jenjang`, `provinsi_asal` 2024
  tidak dibuat.

## Selisih antar dokumen resmi (dua-duanya dicatat)

1. **Daya tampung akademik 2026 selisih 28.** Paparan slide 3:
   PTN Akademik 151.079 + PTKIN 11.009 = 162.088. Paparan slide 9
   dan siaran pers 2026: daya tampung PTN Akademik 162.116.
   Akibatnya 162.116 + 26.929 (vokasi) = 189.045, bukan total
   resmi 189.017. Per jenjang (slide 4) dan per jenis slide 3
   sama-sama menjumlah persis 189.017.
2. **Pendaftar KIP akademik 2026 selisih 11.524.** Tren slide 7:
   285.504. Hasil slide 9: 273.980. Persentase tercetak slide 9
   (53.897/273.980 = 19,67%) memakai angka slide 9, dan CSV
   memakai 273.980. Vokasi konsisten 33.071 di slide 8 dan 10.
   Pola yang sama terlihat 2025: tren slide 7 KIP akademik
   253.351, sedangkan persentase siaran pers 2025 (20,82%)
   menyiratkan penyebut ±242.827 (angka itu sendiri hanya ada di
   kutipan media atas paparan 2025). Definisi tren tampaknya
   menghitung lebih luas (selisih ±10–11 ribu, seorde pendaftar
   KIP di PTKIN), tapi dokumen tidak menjelaskannya.
3. **KIP diterima akademik 2025 selisih 2.502.** Tren paparan 2026
   slide 11: 48.051. Siaran pers 2025: 50.553. CSV memakai
   50.553 (dokumen tahun bersangkutan). Vokasi konsisten 9.467.
   Total KIP diterima 2025: versi siaran pers 60.020, versi tren
   57.518.
4. **Tren 2024 di paparan 2026 vs siaran pers 2024** (angka siaran
   2024 sejauh ini dari kutipan utuh di situs PTN, PDF resminya
   belum ketemu — lihat lampiran): pendaftar akademik tren
   677.490 vs siaran 659.217; pendaftar vokasi tren 61.289 vs
   siaran 112.599; diterima akademik tren 136.464 vs siaran
   126.421; diterima vokasi tren 19.970 vs siaran 29.608; total
   diterima tren 156.434 vs siaran 156.029 (selisih 405); KIP
   diterima akademik tren 39.489 vs siaran 39.056, vokasi tren
   7.603 vs siaran 10.315. CSV 2024 memakai tren paparan 2026
   karena hanya itu dokumen resmi yang berhasil diunduh;
   klasifikasi akademik/vokasi 2024 tampaknya dihitung ulang
   dengan definisi tahun berikutnya. Total pendaftar, jenis
   sekolah, dan eligible 2024 konsisten di kedua versi.
5. **Redaksi persentase KIP di siaran pers menyesatkan.** Siaran
   2026 menulis "Dari jumlah peserta yang dinyatakan lulus
   tersebut, sebanyak 53.897 (19,67%) adalah peserta pendaftar-KIP
   Kuliah", padahal 19,67% = 53.897/273.980 (diterima KIP dibagi
   **pendaftar KIP** akademik), bukan dibagi total lulus akademik
   (53.897/155.543 = 34,65%). Hal yang sama untuk vokasi 31,97%
   (10.574/33.071) dan siaran 2025 (20,82% dan 32,87%). Di kutipan
   siaran 2024 persentasenya justru dari total diterima
   (39.056/126.421 = 30,89%). Jangan pakai persentase siaran
   tanpa memeriksa penyebutnya.
6. Yang konsisten lintas dokumen: total pendaftar, rincian jenis
   sekolah, eligible, diterima akademik/vokasi 2025–2026, daya
   tampung total, diterima KIP 2026 (53.897+10.574 = 64.471 sama
   dengan paparan KIPK).

## Yang tidak ada di paparan/dokumen resmi yang ditemukan

- **Provinsi asal: tidak ada baris `provinsi_asal` sama sekali.**
  Paparan 2026 tidak punya slide provinsi. Slide "20 Provinsi
  dengan Peserta Lulus Terbanyak" ada di paparan 2025 (dan versi
  terpisah akademik/vokasi di paparan 2024), tetapi PDF resmi
  paparan 2025 dan 2024 tidak ditemukan; angka provinsi yang
  beredar hanya kutipan media/bimbel/pemprov (lampiran), jadi
  tidak dimasukkan. Perlu dicatat cakupannya pun hanya 20 provinsi
  teratas, bukan 38 provinsi, sehingga jumlahnya tidak akan sama
  dengan total nasional.
- Accepted per jenis sekolah (SMA/SMK/MA/SPK/Lainnya): tidak
  diterbitkan di dokumen yang ditemukan.
- Applicants/accepted per jenjang selain pilihan pertama 2025;
  accepted per jenjang tidak ada untuk tahun mana pun.
- Eligible per provinsi/jenis sekolah/jenjang: tidak ada.
- Applicants per pilihan per jenis PTN 2025 dan seluruh rincian
  pilihan 2024: hanya di paparan tahun itu yang tidak ditemukan.
- Daya tampung per provinsi/PTN/prodi: di luar cakupan dataset ini
  (paparan hanya memuat 10 PTN/prodi teratas).

## Hambatan pencarian paparan 2025 dan dokumen 2024

- Paparan hasil SNBP 2025: siaran pers 2025 menyebut paparan
  konferensi pers "dapat diunduh di laman SNPMB
  (https://snpmb.bppp.kemdikbud.go.id)" — domain lama era 2025.
  Halaman unduhan resmi sekarang (https://www.snpmb.id/unduhan,
  dicek ulang 2026-12-27) hanya menautkan 3 dokumen 2027; dokumen
  2026 sudah terotasi keluar, apalagi 2025. Blog resmi
  (https://www.snpmb.id/terkini) berhenti di artikel Februari 2025
  plus 1 artikel UTBK 2026; tidak ada artikel hasil SNBP 2025/2026.
  Paparan 2026 sendiri tidak terindeks mesin pencari dan ketemu
  lewat pola nama berkas; pola yang sama untuk 2025 dicoba belasan
  varian nama di `files.snpmb.id/web2025/` (antara lain "Paparan
  Hasil SNBP 2025.pdf", "Paparan Konferensi Pers Hasil Seleksi
  Jalur SNBP 2025.pdf", "Paparan Pengumuman Hasil SNBP 2025.pdf",
  "04_Paparan Hasil SNBP 2025.pdf") semuanya 404. Wayback CDX untuk
  `snpmb.id/unduhan` dan `files.snpmb.id/web2026/*` kosong, indeks
  Common Crawl untuk paparan web2025 kosong, listing bucket GCS
  ditolak (NoSuchBucket) dan tidak dilanjutkan.
- Dokumen 2024: siaran pers No. 05/sipers/snpmb/III/2024 (26 Maret
  2024) dan paparan 2024 berasal dari era domain
  snpmb.bppp.kemdikbud.go.id; pola nama berkas siaran 2025/2026 di
  folder `web2024/` maupun `web2025/` semuanya 404, dan pencarian
  di domain kemdikbud.go.id tidak menemukan PDF resminya.
- Siaran pers penutupan pendaftaran SNBP 2026 (untuk jenjang
  pilihan pertama 2026) juga tidak ditemukan; hasil 2026 bernomor
  01/III/2026 sehingga penomoran 2026 tampaknya mulai ulang.

## Verifikasi

Penjumlahan dari CSV (dihitung dengan skrip, bukan manual):

- Jenis sekolah applicants vs total: 2026 806.242 = 806.242,
  2025 776.515 = 776.515, 2024 702.312 = 702.312. Selisih 0 semua.
- Jenis PTN accepted vs total accepted: 2026 178.981, 2025
  173.028, 2024 156.434 — semua selisih 0 terhadap baris total.
- Pilihan accepted (4 baris) vs total accepted: 2026 178.981,
  2025 173.028, selisih 0.
- Jenjang pilihan pertama 2025: 24.520+61.665+690.330 = 776.515,
  persis total peserta.
- Pilihan 1 applicants gabungan 2026: 760.486+45.756 = 806.242,
  persis total peserta.
- KIP accepted akademik+vokasi 2026: 53.897+10.574 = 64.471,
  sama dengan total paparan KIPK; eligible+non-eligible KIPK
  33.045+31.426 = 64.471.
- Daya tampung: per jenjang 2026 dan per jenis slide 3 menjumlah
  189.017; versi slide 9/siaran menjumlah 189.045 (selisih 28,
  dicatat di atas). 2025 per jenjang dan per jenis sama-sama
  181.425.
- Provinsi: tidak ada baris, jadi tidak ada penjumlahan provinsi
  yang bisa dibandingkan — ini kekurangan cakupan, bukan selisih 0.
- Contoh angka dicek ulang langsung ke teks PDF hasil
  `pdftotext -layout` dari kelima PDF di `raw/` (slide 3–12
  paparan 2026, hal. 1 kedua siaran hasil, hal. 1 siaran
  penutupan 2025, slide 6 paparan KIPK), bukan hanya dari
  ringkasan pencarian.

## Lampiran — kutipan non-resmi (JANGAN diimpor ke CSV/database)

Hanya petunjuk bila PDF resmi paparan 2025/2024 kelak ketemu;
sumbernya media/bimbel/situs PTN/pemprov yang mengutip paparan atau
siaran pers, belum terverifikasi ke dokumen resmi.

- Provinsi 2025 (slide 20 provinsi lulus terbanyak, kutipan media):
  Jawa Timur peserta 106.236 lulus 27.994; Jawa Barat peserta
  125.670/125.676 (dua versi) lulus 18.437; Jawa Tengah
  94.831/14.676; Sumatera Utara 56.301/13.510; Aceh 19.167/8.427;
  Sulawesi Selatan 30.523/7.926; Sumatera Barat 27.362/6.939; DKI
  Jakarta 41.422/5.956; Banten 31.740/5.039; Riau 24.511/5.038;
  Kalimantan Selatan 9.503/2.693; peserta saja: Sumatera Selatan
  25.163, Bali 12.012, Lampung 19.608, Kalimantan Timur 14.417,
  NTT 12.326, Sulawesi Utara 6.661; Kalimantan Barat, DI
  Yogyakarta, Sulawesi Tenggara terpotong di snippet.
- Pilihan/KIP per jenis PTN 2025 (kutipan paparan 2025): akademik
  pendaftar Pilihan 1 733.345, Pilihan 2 580.946, pendaftar KIP
  242.827; vokasi Pilihan 1 43.170, Pilihan 2 56.991, pendaftar
  KIP 28.798. Konsisten dengan persentase siaran pers 2025.
- Siaran pers hasil SNBP 2024 No. 05/sipers/snpmb/III/2024 (kutipan
  utuh via situs PTN): 145 PTN (76 + 25 PTKIN akademik, 44
  vokasi); total peserta 702.312 (SMA 449.340, SMK 162.156, MA
  89.979, SPK 635, lainnya 202); akademik pendaftar 659.217, daya
  tampung 132.450, lulus 126.421 (113.697 + 12.724), KIP 39.056;
  vokasi pendaftar 112.599, daya tampung 33.608, lulus 29.608
  (24.680 + 4.928), KIP 10.315; total lulus 156.029.
- Provinsi 2024 terpisah akademik/vokasi (kutipan media): akademik
  Jawa Timur peserta 90.292 lulus 20.237, Jawa Barat 108.701/
  14.453, Jawa Tengah 82.757/11.929, Sumatera Utara 51.715/
  10.564, Aceh 17.095/7.200; gabungan Jawa Timur peserta 100.981
  lulus 24.423 (vokasi 10.689/4.186) menurut Pemprov Jatim.
- Provinsi 2026 (rilis Pemprov Jatim mengklaim data snpmb.id 31
  Maret 2026, internalnya tidak konsisten): Jawa Timur pendaftar
  108.122 lulus 29.046 (judul rilis menulis 29.406), Jawa Barat
  130.373/18.365, Jawa Tengah 99.825/16.326, KIP Jawa Timur
  pendaftar 40.213 diterima 8.915.
