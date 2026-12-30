# Batch 18 UKT/SPP PTKIN — status

Tanggal ambil: 2026-12-30. Output: `ukt.csv` (2.112 baris), `sisa.csv` (14 baris).

## Sumber resmi

- Keputusan Menteri Agama RI Nomor 204 Tahun 2026 tentang Uang Kuliah Tunggal pada PTKIN Tahun Akademik 2026-2027 (10 Maret 2026), PDF resmi UIN Jakarta: https://asset.uinjkt.ac.id/uploads/fmXyXwZY/2026/04/kma-ukt-2026.pdf — sumber utama 143, 144, 145, 151, 154.
- SK Rektor UIN Jakarta Nomor 197 Tahun 2026 tentang UKT Program Sarjana TA 2026/2027 (14 April 2026, melaksanakan KMA 204/2026): https://docs.tuuinjkt.com/skrektor/SK_REKTOR_197_SK_Rektor_entang_Uang_Kuliah_T.pdf — seluruh S1 UIN Jakarta (126), termasuk baris gabungan "Kedokteran dan Pendidikan Profesi Dokter" yang dipetakan ke Pendidikan Dokter S1.
- SK Rektor UIN Jakarta Nomor 273 Tahun 2026 tentang Tarif Layanan Akademik (20 Mei 2026, berlaku bagi mahasiswa mulai angkatan Semester Ganjil TA 2025/2026, menggantikan SK 779/2025): https://docs.tuuinjkt.com/skrektor/SK_REKTOR_273_SK_Rektor_tentang_Tarif_Layan.pdf — profesi Jakarta: Ners Rp13.000.000/semester; Apoteker Rp15.000.000 (lulusan S1 Farmasi FIKES UIN Jakarta) / Rp25.000.000 (non-FIKES); Profesi Dokter Kelompok I Rp400.000, II–VII Rp16–50 juta, KIP Rp2.400.000. Baris ini diberi `academic_year=2025/2026` apa adanya karena tarif profesi khusus TA 2026/2027 tidak ditemukan terpisah. Modul minor/mayor Kedokteran (Rp4.500.000/Rp7.000.000 per modul) dicatat di note, tidak dimasukkan sebagai UKT.
- Laman PMB resmi UIN Walisongo (146) berdasarkan KMA 204/2026: https://pmb.walisongo.ac.id/ukt/ — 42 S1 + IPI Fakultas Kedokteran Jalur Mandiri (Tes) Tahun 2026 Rp100.000.000 berdasarkan PMA 11/2026, dengan UKT mandiri Kedokteran Kelompok VII Rp49.000.000/semester (satu baris `pathway=MANDIRI`).
- Laman resmi UIN Sunan Kalijaga: https://uin-suka.ac.id/en/page/detail/36/biaya-kuliah — menyebut KMA 204/2026, jalur IUP ditetapkan Kelompok UKT 7 (dicatat di note baris 144), dan UKT Sarjana Kedokteran Rp45.000.000/semester (masuk sisa, prodi tidak ada di daftar).
- Laman resmi UIN Syahada berdasarkan SK Rektor 492/2026 mencantumkan satu angka mahasiswa baru per prodi yang sama dengan nominal Kelompok IV KMA; tidak diduplikasi sebagai tarif tunggal, dicatat di note baris 145.
- Laman akademik resmi UIN Syekh Wasil Kediri menautkan KMA 204/2026: https://akademik.uinkediri.ac.id/page/c6e8146a-4a90-49da-8360-a9d2266d84d6

## Konvensi pengisian

- KMA 204/2026 menetapkan UKT mahasiswa baru diploma/sarjana per semester sampai semester 12 (>12 semester 50%, kecuali Kelompok I) tanpa membedakan jalur masuk pada tabel tarif: `pathway=TIDAK_DIBEDAKAN_SUMBER`, `also_applies_to` dikosongkan, rincian SPAN-PTKIN/UM-PTKIN/SNBP/SNBT/mandiri dinyatakan tidak disebut di `pathway_detail`. Pengecualian: IPI/UKT Mandiri Kedokteran Walisongo dan catatan IUP Kelompok 7 Kalijaga.
- Kelompok I sumber berupa rentang Rp0–400.000: `amount_idr=400000` (batas atas) + note rentang, mengikuti konvensi batch PTKIN lain. KIP Kuliah Rp2.400.000 sebagai `group_no=8`, `group_kind=KELOMPOK_UKT_KIP` (Kudus `group_no=6` karena hanya Kelompok I–V + KIP dan PMB resmi menomori KIP golongan 6).
- `ipi_status=TIDAK_DISEBUT_SUMBER` kecuali baris IPI Walisongo; tidak mengklaim IPI tidak ada tanpa pernyataan resmi per kampus. Pencarian IPI mandiri 2026 tidak menemukan tarif IPI resmi selain FK Walisongo (Jakarta/Kalijaga/Kediri/Bandung diinformasikan tanpa uang pangkal pada kanal admisi/berita, tidak dijadikan klaim per baris).
- Nama raw sumber dipertahankan apa adanya, termasuk typo KMA ("Hukum Keuarga Islam" Kediri, "llmu..." Bandung) dan pemecahan Ilmu Komunikasi Humas/Jurnalistik Bandung bertarif sama (satu set baris untuk satu `study_program_id`).
- Header laman Walisongo menulis "KELOMPOK VII (KIP)" untuk kolom KIP sesudah Kelompok VII; dicatat di note dan diperlakukan sebagai kelompok KIP terpisah.

## Cakupan per PTN (daftar prodi 279)

| PTN | Daftar | Terpetakan ukt.csv | Sisa dari daftar | Baris ukt.csv |
|---|---|---|---|---|
| 126 UIN Jakarta | 60 | 59 | 1 (PPG) | 459 |
| 143 UIN Bandung | 50 | 49 | 1 (PPG) | 392 |
| 144 UIN Sunan Kalijaga | 45 | 44 | 1 (PPG) | 352 |
| 145 UIN Syahada | 28 | 27 | 1 (PPG) | 216 |
| 146 UIN Walisongo | 44 | 42 | 2 (Profesi Dokter, PPG) | 337 |
| 151 UIN Sunan Kudus | 26 | 26 | 0 | 156 |
| 154 UIN Syekh Wasil Kediri | 26 | 25 | 1 (PPG) | 200 |

Total terpetakan 272/279 prodi daftar; 7 prodi daftar di sisa. Baris ekstra resmi tanpa `study_program_id` di sisa: Hukum Tata Negara Kudus (6 baris kelompok, ada di KMA, tidak ada di daftar) dan Sarjana Kedokteran Kalijaga (1 baris Rp45.000.000, tidak ada di daftar dan tidak di tabel KMA).

## Sisa dan alasan

- Pendidikan Profesi Guru di 126, 143, 144, 145, 146, 154: KMA 204/2026 hanya diploma/sarjana; tarif SPP/UKT PPG per kampus TA 2026/2027 maupun 2025/2026 tidak ditemukan pada sumber resmi yang dicek. Pembiayaan PPG calon guru bersifat bantuan pemerintah nasional, bukan tarif kampus, jadi tidak diisi.
- Pendidikan Profesi Dokter Walisongo: tarif resmi tidak ditemukan pada laman PMB/UKT resmi yang dicek; tidak diturunkan dari tarif S1 Kedokteran.
- Hukum Tata Negara Kudus dan Sarjana Kedokteran Kalijaga: data resmi ada, prodi tidak ada di daftar batch; disimpan di sisa agar tidak hilang dan tidak mengotori padanan.

## Verifikasi

- Semua 279 prodi daftar terhitung tepat satu kali di ukt.csv atau sisa.csv (tidak ada yang belum, tidak ada dobel ukt+sisa).
- Tidak ada duplikasi (universitas, prodi, pathway, pathway_detail, group_no, group_kind).
- 244 prodi berkelompok I–VII + KIP, 26 prodi Kudus I–V + KIP, Ners/Apoteker tarif tunggal; nominal kelompok monoton naik; semua KIP Rp2.400.000; tidak ada amount kosong/negatif di ukt.csv.
- `academic_year` hanya 2026/2027 (2.101 baris) dan 2025/2026 (11 baris profesi Jakarta); `fetched_at=2026-12-30` semua baris.
- Angka Bandung diverifikasi ulang langsung ke PDF KMA (selisih pada situs agregator terbukti salah di agregator).
- Batas: transkripsi manual dari lampiran KMA/laman resmi; tarif profesi selain Jakarta dan PPG belum terbukti dari sumber resmi kampus; satu permintaan browser pernah kena 429 dan tidak diulang, data Walisongo diambil dari laman PMB resmi.
