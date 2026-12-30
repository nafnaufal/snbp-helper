# Batch 17 UKT/SPP resmi PTKIN — status

Tanggal ambil: 2026-12-30. Semua tarif TA 2026/2027, per semester.
`ukt.csv` 2.160 baris, `sisa.csv` 13 prodi.

| university_id | PTN | prodi di file | terisi ukt | baris | sisa |
|---|---|---|---|---|---|
| 136 | UIN Bukittinggi | 27 | 26 S1 | 208 | PPG |
| 137 | UINSI Samarinda | 21 | 20 S1 | 160 | PPG |
| 138 | UIN SMH Banten | 29 | 28 S1 | 224 | PPG |
| 139 | UIN Suska Riau | 46 | 41 S1 + 3 D3 | 352 | D3 Perbankan Syariah, PPG |
| 147 | UIN Sultanah Nahrasiyah Lhokseumawe | 21 | 20 S1 | 160 | PPG |
| 140 | UIN STS Jambi | 43 | 41 S1 | 328 | Profesi Dokter, PPG |
| 141 | UINSU | 45 | 42 S1 | 336 | Bimbingan Konseling Islam, Sains Data, PPG |
| 142 | UINSA Surabaya | 51 | 48 S1 + 1 D4 | 392 | Profesi Dokter, PPG |

Total prodi 283 = 270 terisi + 13 sisa.

## Sumber

Satu sumber resmi untuk semua: Keputusan Menteri Agama RI Nomor 204 Tahun 2026
tentang UKT mahasiswa baru program diploma dan sarjana PTKIN TA 2026/2027,
lampiran tabel per PTKIN, salinan PDF di domain resmi UIN Bukittinggi:
https://cdn.uinbukittinggi.ac.id/wp/upload/uinbukittinggi/2026/05/KMA-204-Tahun-2026_ok.pdf
Nomor lampiran: Riau no.6, Ampel Surabaya no.8, UINSU no.10, Banten no.14,
Jambi no.15, Samarinda no.21, Bukittinggi no.28, Nahrasiyah no.36.
`year_basis=LAMPIRAN_KMA_204_2026`, `year_label_raw=TAHUN AKADEMIK 2026-2027`.
Tidak ada 429/403, tidak ada bypass, nominal agregator tidak dipakai.

## Jalur dan kelompok

- KMA tidak membedakan jalur masuk → `pathway=TIDAK_DIBEDAKAN_SUMBER`, satu
  baris per kelompok, tidak diduplikasi per jalur. Ketentuan transfer/pindahan/
  exchange Riau di lampiran (sesuai kelompok sebelumnya/hasil verifikasi)
  tidak dibuat baris jalur tersendiri.
- `group_no` 1–7 `KELOMPOK_UKT`, `group_no` 8 `KELOMPOK_UKT_KIP` Rp2.400.000
  untuk semua 270 prodi terisi.
- Kelompok I rentang `0-400.000` di Bukittinggi, Nahrasiyah, Jambi, UINSU →
  `amount_idr=400000` batas atas, dijelaskan di `note`. Di Samarinda, Banten,
  Riau, Ampel Kelompok I tertulis datar `400.000`, dicatat di `note`.
- `ipi_status=TIDAK_DISEBUT_SUMBER` semua baris; kolom IPI kosong.

## Padanan dan anomali dicatat apa adanya

- `program_name_raw` mempertahankan nama lampiran, termasuk salah ketik:
  "Akuntasi (D3)" Riau, "Hukum Keuarga Islam" dan "Manajemen Pendididkan
  Islam" Nahrasiyah, "Akuntansi Syari'an" dan "Informsi Islam" Jambi,
  "Aqidah dan Filsafah Islam"/"Tadris Biologis" UINSU, "Perbandingan Mahzab"
  Ampel.
- Padanan yakin beda nama: Manajemen Bisnis Islam→Manajemen Bisnis Syariah
  (136), Tadris Bahasa Arab→Pendidikan Bahasa Arab dan Pendidikan Anak Usia
  Dini→Pendidikan Islam Anak Usia Dini (147), Manajemen Pendidikan→Manajemen
  Pendidikan Islam, Bahasa Inggris→Sastra Inggris, Ilmu Perpustakaan dan
  Informsi Islam→Ilmu Perpustakaan (140), Tadris Ilmu Pengetahuan
  Sosial→Tadris IPS (141), Pendidikan IPA→Pendidikan Ilmu Pengetahuan Alam,
  Sarjana Terapan Manajemen Industri Halal→D4 Manajemen Industri Halal,
  Kedokteran Program Sarjana→Kedokteran S1 (142).
- Anomali nominal ditranskripsi apa adanya + `note`: KPI Bukittinggi
  Kelompok IV Rp2.926.000 (pola sekelas Rp2.756.000); Psikologi Riau
  Kelompok VI Rp4.784.000.
- Baris lampiran tanpa `study_program_id` di file prodi, tidak dimasukkan:
  Akuntansi Syariah Banten, Sarjana Terapan Manajemen Haji dan Umroh Ampel.

## Sisa (13)

PPG di 8 kampus, Profesi Dokter Jambi dan Ampel, D3 Perbankan Syariah Riau
(lampiran hanya memuat Perbankan Syariah (S1)), serta Bimbingan Konseling
Islam dan Sains Data UINSU (tidak ada barisnya di lampiran bagian UINSU;
Bimbingan Penyuluhan Islam dan Bimbingan Konseling Pendidikan Islam sudah
dipadankan ke prodi lain sehingga padanan untuk Bimbingan Konseling Islam
tidak yakin). Alasan per baris di `sisa.csv` kolom `alasan_sisa`.

## Verifikasi

- Generator assert terhadap `prodi/<id>.csv`: 283 prodi = 270 ukt + 13 sisa,
  tanpa tumpang tindih/hilang/asing; tiap prodi terisi tepat kelompok 1–8.
- Duplikat: 0 duplikat persis; 0 duplikat kunci
  `(study_program_id, academic_year, pathway, group_no)`.
- Monoton: nominal Kelompok I–VII tidak menurun di semua 270 prodi
  (KIP Kelompok VIII dikecualikan dari uji monoton).
- Sampel 3+ cocok dengan teks lampiran: KPI Bukittinggi (5858)
  400 rb/1.857/2.256/2.926/3.354/3.752/4.162 rb/KIP 2,4 jt; Psikologi Riau
  (5960) 400 rb/1.925/2.600/3.200/3.680/4.784/6.300 rb/KIP 2,4 jt;
  Kedokteran Ampel (6079) 400 rb/15,1/21,7/27,6/33/37,5/42,7 jt/KIP 2,4 jt;
  Tadris Bahasa Indonesia UINSU (6052) 0–400 rb/1.988/3.155/4.321/5.315/
  6.698/7.756 rb/KIP 2,4 jt.
- `pathway` semua `TIDAK_DIBEDAKAN_SUMBER`, `academic_year` semua 2026/2027,
  `fetched_at` semua 2026-12-30, `group_no` terisi semua baris ukt.
- Batas: tarif dibaca dari ekstraksi teks PDF resmi, bukan render visual;
  13 prodi sisa belum ada tarif resmi yang ditemukan di sumber ini.
