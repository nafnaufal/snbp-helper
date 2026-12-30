# Laporan UKT lengkap, 30 Desember 2026

Pengumpulan 18 batch paralel (8 akademik, 5 vokasi, 5 PTKIN) dari sumber resmi PTN saja. Raw per batch di `raw/ukt-2026-12-30/batch-*/` (ukt.csv, sisa.csv, status.md), prodi acuan di `raw/ukt-2026-12-30/prodi/`, importer `raw/ukt-2026-12-30/import_ukt.py`, normalisasi mekanis `normalize.py` + `normalize.log`. Backup sebelum import: `backup-snbp-pra-ukt-2026-12-30.db`. Provenance: sources id 15, scrape_runs tercatat, source_url per baris.

## Hasil akhir

- tuition_fees: 7.001 -> **35.756 baris** (+28.755), **4.496 prodi** (dari 707), **114 dari 159 PTN** (dari 10).
- Target 150 PTN (149 nol + UI parsial): 105 dapat data termasuk UI 2 -> 80 prodi; **45 PTN tetap nol** (24 akademik, 21 vokasi, 0 PTKIN). Semua 39 PTKIN terisi dari KMA 204/2026 TA 2026/2027 dan SK/laman kampus.
- Akademik 52/76, vokasi 23/44, PTKIN 39/39.
- Sisa tak terpadan batch ini 1.111 baris di sisa.csv per batch (termasuk UT Non-SIPAS per SKS 39 baris dipindah dari ukt agar tidak mengotori ringkasan per semester; ITB tarif fakultas tetap sisa). Sisa lama 92 baris tidak berubah.
- Import idempoten terbukti: dry-run ulang new=0 same=28.755 conflict=0. Integrity ok, FK 0, duplikat kunci 0, uni mismatch 0.
- Sampel: tiap batch cek ulang 3 angka/PTN; koordinator cek silang KMA 204/2026 UIN Jakarta Pendidikan Dokter/Farmasi/Psikologi/Teknik Informatika (32 nominal) cocok lampiran resmi.
- Web: data.json diekspor ulang hanya field ukt (diff selain ukt kosong terbukti), prepare-data UKT 4.496 prodi/114 PTN, lint bersih, build Next sukses. Commit lokal snbp-helper 51682ed, tidak push, tidak deploy.

## Tahun dan jalur campuran (apa adanya)

- academic_year: 2026/2027 20.104 baris, 2025/2026 2.744, 2024/2025 1.472 (termasuk USN Kolaka dan UNDANA yang sumber resmi terbarunya memang itu, berlabel), kosong 11.436 (tahun seleksi/SK tanpa TA eksplisit atau sumber tanpa label, year_basis membedakan).
- pathway: SNBP/SNBT 15.758, TIDAK_DIBEDAKAN_SUMBER 14.839 (termasuk semua PTKIN KMA), MANDIRI 3.858 + subjalur mandiri berlabel (SMM PTN-Barat, joint degree, RPL, kelas kerjasama), SNBP 347, SNBT 382, kelas internasional 132, SPP SIPAS UT 39. Ringkasan web min-maks-n menggabungkan semua jalur seperti sebelumnya, jadi n bukan jumlah golongan murni dan maks bisa tarif mandiri/internasional.
- Kelompok I PTKIN rentang 0-400rb ditulis 400.000 + note batas atas. KIP PTKIN group_no 8 Rp2,4jt ikut terhitung di ringkasan web.
- UT: SPP SIPAS per semester masuk (group_kind spp_sipas), Non-SIPAS per SKS di sisa.

## 45 PTN belum ketemu sumber resmi terbaca

Alasan dominan: tabel hanya di akun peserta/login, host resmi 403/468/tidak terjangkau dari VM (dihentikan, tidak di-bypass), tabel gambar tanpa teks, PDF SK tidak terpublikasi/404, atau hanya kisaran umum. Rincian persis per PTN di status.md batch masing-masing. Nama: IPB, ISBI Aceh, ISBI Tanah Papua, ISI Bali, IT BJ Habibie, ITB (fakultas saja), ITS, UNCEN, UHO, UNJA, UNKHAIR, UNILA, UNRAM, UNMUL, UNMUS, UM, UPR, UNIPA, UNPATTI, UPN Veteran Jakarta, UPN Veteran Jawa Timur, UNSRAT, UNSIL, UNSRI, POLNAM, POLBAN, POLIBAN, PNC, POLINEF, POLINDRA, PNK, POLINELA, PNL, POLMED, POLNUSTAR, PNP, POLNEP, POLNES, POLSRI, PNUP, POLIKANT, PPNS, POLITANI Kupang, POLITANI Pangkep, POLITANI Samarinda. Retry batch tambahan tidak bisa dijalankan karena spawn subagent tidak lagi terotorisasi di sesi ini; pengambilan ulang dari browser/IP pengguna adalah langkah berikutnya untuk host yang memblokir VM.

## Per PTN (prodi ber-UKT/total prodi DB, baris)

| PTN | Jenis | Prodi | Baris |
|---|---|---:|---:|
| IPB | akademik | 0/68 | 0 |
| ISBI Aceh | akademik | 0/9 | 0 |
| ISBI Bandung | akademik | 13/13 | 104 |
| ISBI Tanah Papua | akademik | 0/5 | 0 |
| ISI Bali | akademik | 0/17 | 0 |
| ISI Padang Panjang | akademik | 22/22 | 176 |
| ISI Surakarta | akademik | 21/21 | 168 |
| ISI Yogyakarta | akademik | 24/26 | 192 |
| IT BJ Habibie | akademik | 0/18 | 0 |
| ITB | akademik | 0/56 | 0 |
| ITERA | akademik | 41/41 | 492 |
| ITK | akademik | 22/22 | 176 |
| ITS | akademik | 0/59 | 0 |
| UB | akademik | 85/95 | 1105 |
| UBB | akademik | 27/33 | 162 |
| UBT | akademik | 28/30 | 168 |
| UGM | akademik | 93/107 | 1116 |
| UHO | akademik | 0/89 | 0 |
| UI | akademik | 80/89 | 798 |
| ULM | akademik | 70/79 | 137 |
| UM | akademik | 0/95 | 0 |
| UMRAH | akademik | 28/30 | 142 |
| UNAIR | akademik | 58/77 | 378 |
| UNAND | akademik | 58/65 | 406 |
| UNCEN | akademik | 0/62 | 0 |
| UNDANA | akademik | 49/52 | 490 |
| UNDIKSHA | akademik | 55/56 | 385 |
| UNDIP | akademik | 68/87 | 533 |
| UNEJ | akademik | 70/76 | 420 |
| UNESA | akademik | 117/125 | 936 |
| UNG | akademik | 65/70 | 520 |
| UNHAS | akademik | 85/99 | 781 |
| UNIB | akademik | 53/56 | 742 |
| UNILA | akademik | 0/84 | 0 |
| UNIMA | akademik | 48/51 | 336 |
| UNIMAL | akademik | 33/37 | 171 |
| UNIMED | akademik | 56/64 | 448 |
| UNIMOR | akademik | 17/17 | 102 |
| UNIPA | akademik | 0/54 | 0 |
| UNJ | akademik | 78/79 | 702 |
| UNJA | akademik | 0/72 | 0 |
| UNKHAIR | akademik | 0/43 | 0 |
| UNM | akademik | 86/92 | 86 |
| UNMUL | akademik | 0/76 | 0 |
| UNMUS | akademik | 0/32 | 0 |
| UNNES | akademik | 76/81 | 532 |
| UNP | akademik | 100/110 | 800 |
| UNPAD | akademik | 72/82 | 576 |
| UNPATTI | akademik | 0/86 | 0 |
| UNRAM | akademik | 0/47 | 0 |
| UNRI | akademik | 60/70 | 360 |
| UNS | akademik | 98/125 | 784 |
| UNSAM | akademik | 31/32 | 248 |
| UNSIKA | akademik | 34/36 | 272 |
| UNSIL | akademik | 0/28 | 0 |
| UNSOED | akademik | 56/62 | 385 |
| UNSRAT | akademik | 0/56 | 0 |
| UNSRI | akademik | 0/69 | 0 |
| UNSULBAR | akademik | 38/45 | 228 |
| UNTAD | akademik | 65/70 | 65 |
| UNTAN | akademik | 67/73 | 1316 |
| UNTIDAR | akademik | 28/30 | 336 |
| UNTIRTA | akademik | 48/53 | 213 |
| UNUD | akademik | 54/65 | 830 |
| UNY | akademik | 81/85 | 648 |
| UPI | akademik | 106/113 | 848 |
| UPN Veteran Jakarta | akademik | 0/33 | 0 |
| UPN Veteran Jawa Timur | akademik | 0/30 | 0 |
| UPN Veteran Yogyakarta | akademik | 22/22 | 176 |
| UPR | akademik | 0/46 | 0 |
| USK | akademik | 79/88 | 588 |
| USN Kolaka | akademik | 30/30 | 240 |
| USU | akademik | 65/83 | 1040 |
| UT | akademik | 37/39 | 39 |
| UTM | akademik | 29/30 | 200 |
| UTU | akademik | 27/27 | 232 |
| PENS | vokasi | 20/22 | 160 |
| PNB | vokasi | 28/28 | 179 |
| PNC | vokasi | 0/13 | 0 |
| PNJ | vokasi | 3/36 | 9 |
| PNK | vokasi | 0/16 | 0 |
| PNL | vokasi | 0/27 | 0 |
| PNM | vokasi | 15/15 | 120 |
| PNN | vokasi | 4/4 | 28 |
| PNP | vokasi | 0/33 | 0 |
| PNUP | vokasi | 0/40 | 0 |
| POLBAN | vokasi | 0/37 | 0 |
| POLBENG | vokasi | 18/18 | 144 |
| POLIBAN | vokasi | 0/21 | 0 |
| POLIBATAM | vokasi | 22/23 | 176 |
| POLIJE | vokasi | 39/39 | 156 |
| POLIKANT | vokasi | 0/10 | 0 |
| POLIMARIN | vokasi | 7/7 | 71 |
| POLIMDO | vokasi | 20/22 | 20 |
| POLIMEDIA | vokasi | 21/24 | 189 |
| POLINDRA | vokasi | 0/11 | 0 |
| POLINEF | vokasi | 0/8 | 0 |
| POLINELA | vokasi | 0/35 | 0 |
| POLINEMA | vokasi | 41/41 | 243 |
| POLINES | vokasi | 26/26 | 208 |
| POLITALA | vokasi | 10/10 | 62 |
| POLITANI Kupang | vokasi | 0/15 | 0 |
| POLITANI Pangkep | vokasi | 0/20 | 0 |
| POLITANI Payakumbuh | vokasi | 14/17 | 112 |
| POLITANI Samarinda | vokasi | 0/14 | 0 |
| POLITAP | vokasi | 9/9 | 54 |
| POLIWANGI | vokasi | 19/19 | 152 |
| POLMAN Babel | vokasi | 9/9 | 90 |
| POLMAN Bandung | vokasi | 14/16 | 112 |
| POLMED | vokasi | 0/26 | 0 |
| POLNAM | vokasi | 0/22 | 0 |
| POLNEP | vokasi | 0/37 | 0 |
| POLNES | vokasi | 0/29 | 0 |
| POLNUSTAR | vokasi | 0/5 | 0 |
| POLSRI | vokasi | 0/39 | 0 |
| POLSUB | vokasi | 7/7 | 56 |
| POLTEKBA | vokasi | 12/12 | 106 |
| POLTERA | vokasi | 7/7 | 49 |
| POLTESA | vokasi | 11/11 | 11 |
| PPNS | vokasi | 0/16 | 0 |
| UIN Abdul Muthalib Sangadji | ptkin | 27/28 | 189 |
| UIN Alauddin | ptkin | 54/59 | 432 |
| UIN Antasari | ptkin | 32/33 | 256 |
| UIN Ar-Raniry | ptkin | 47/48 | 376 |
| UIN Bandung | ptkin | 49/50 | 392 |
| UIN Bukittinggi | ptkin | 26/27 | 208 |
| UIN Datokarama | ptkin | 27/28 | 213 |
| UIN Fatmawati Sukarno | ptkin | 24/25 | 192 |
| UIN Gus Dur | ptkin | 25/26 | 200 |
| UIN Imam Bonjol | ptkin | 34/36 | 271 |
| UIN Jakarta | ptkin | 59/60 | 459 |
| UIN Jurai Siwo | ptkin | 21/22 | 126 |
| UIN KHAS Jember | ptkin | 28/29 | 224 |
| UIN Kiai Ageng Muhammad Besari | ptkin | 22/23 | 176 |
| UIN Madura | ptkin | 21/22 | 168 |
| UIN Mahmud Yunus | ptkin | 31/32 | 248 |
| UIN Malang | ptkin | 34/35 | 272 |
| UIN Mataram | ptkin | 27/28 | 216 |
| UIN Palangka Raya | ptkin | 19/20 | 152 |
| UIN Palopo | ptkin | 18/19 | 108 |
| UIN Raden Fatah | ptkin | 37/39 | 296 |
| UIN Raden Intan | ptkin | 35/36 | 280 |
| UIN Raden Mas Said | ptkin | 36/37 | 288 |
| UIN SMH Banten | ptkin | 28/29 | 224 |
| UIN STS Jambi | ptkin | 41/43 | 328 |
| UIN Saifuddin Zuhri | ptkin | 27/27 | 209 |
| UIN Salatiga | ptkin | 28/29 | 224 |
| UIN Sayyid Ali Rahmatullah | ptkin | 35/36 | 280 |
| UIN Siber Syekh Nurjati | ptkin | 36/37 | 253 |
| UIN Sultanah Nahrasiyah | ptkin | 20/21 | 160 |
| UIN Sunan Kalijaga | ptkin | 44/45 | 352 |
| UIN Sunan Kudus | ptkin | 26/26 | 156 |
| UIN Suska Riau | ptkin | 44/46 | 352 |
| UIN Syahada | ptkin | 27/28 | 216 |
| UIN Syekh Wasil | ptkin | 25/26 | 200 |
| UIN Walisongo | ptkin | 42/44 | 337 |
| UINSA Surabaya | ptkin | 49/51 | 392 |
| UINSI Samarinda | ptkin | 20/21 | 160 |
| UINSU | ptkin | 42/45 | 336 |
