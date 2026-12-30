# Batch 15 — UKT resmi PTKIN (fetched_at 2026-12-30)

Cakupan: 8 PTKIN (127, 156, 152, 153, 128, 130, 129, 157), 215 prodi.
Terpetakan yakin ke `ukt.csv`: 207 prodi, 1.656 baris (8 kelompok/prodi).
Sisa ke `sisa.csv`: 8 prodi (semuanya Pendidikan Profesi Guru).
Semua baris ukt TA 2026/2027 dari satu sumber resmi terbaru:
Keputusan Menteri Agama RI Nomor 204 Tahun 2026 (10 Maret 2026) tentang UKT pada
PTKIN Tahun Akademik 2026-2027, lampiran tabel per PTKIN/prodi Kelompok I–VII dan
Kelompok VIII (KIP), salinan PDF di domain resmi UIN Bukittinggi:
https://cdn.uinbukittinggi.ac.id/wp/upload/uinbukittinggi/2026/05/KMA-204-Tahun-2026_ok.pdf
(dirujuk laman resmi UIN Bukittinggi sebagai "Download Besaran UKT masing-masing Grade").
JDIH Kemenag tidak terjangkau saat pengambilan (koneksi gagal), jadi dipakai salinan
resmi PTKIN di atas; tidak ada 429/403 dan tidak ada bypass. Nominal agregator tidak
ditranskripsi (hanya dipakai menemukan dokumen resmi).

Ketentuan pencatatan:
- KMA tidak membedakan jalur masuk (diktum: UKT mahasiswa baru program diploma dan
  sarjana, per semester s.d. semester 12) → pathway `TIDAK_DIBEDAKAN_SUMBER`,
  penjelasan SPAN-PTKIN/UM-PTKIN/mandiri/SNBP/SNBT tidak disebut di `pathway_detail`.
- group_no 1–7 `KELOMPOK_UKT`, group_no 8 `KELOMPOK_UKT_KIP` (header lampiran
  "Kelompok VIII (KIP)", Rp2.400.000 semua prodi terpetakan).
- Kelompok I: tertulis rentang 0–400.000 di 6 PTKIN → amount_idr 400000 (batas atas,
  diungkapkan di note); di UIN Mataram dan UIN Palangka Raya tertulis 400.000 flat.
- IPI tidak disebut KMA → ipi_min/max kosong, `TIDAK_DISEBUT_SUMBER`. Biaya lain di
  luar UKT (mis. ma'had UIN Malang, infaq masjid UIN Gus Dur) tidak dicatat sebagai IPI.

## Per PTN

| ID | PTN | Prodi | Terpetakan | Baris ukt | Sisa | Catatan lampiran KMA |
|---|---|---|---|---|---|---|
| 127 | UIN K.H. Abdurrahman Wahid Pekalongan | 26 | 25 | 200 | 1 | No. 26 lampiran; PPG tidak ada barisnya |
| 156 | UIN Kiai Ageng Muhammad Besari Ponorogo | 23 | 22 | 176 | 1 | No. 43; PPG hanya Kelompok I, II–VIII kosong |
| 152 | UIN Kiai Haji Achmad Siddiq Jember | 29 | 28 | 224 | 1 | No. 22; PPG tidak ada barisnya |
| 153 | UIN Madura | 22 | 21 | 168 | 1 | No. 37; PPG hanya Kelompok I, II–VIII kosong |
| 128 | UIN Mahmud Yunus Batusangkar | 32 | 31 | 248 | 1 | No. 23; termasuk D3 Manajemen Informatika; PPG tidak ada barisnya |
| 130 | UIN Mataram | 28 | 27 | 216 | 1 | No. 16; Kelompok I flat 400.000; PPG tidak ada barisnya |
| 129 | UIN Maulana Malik Ibrahim Malang | 35 | 34 | 272 | 1 | No. 3; termasuk Profesi Dokter & Profesi Apoteker; PPG tidak ada barisnya |
| 157 | UIN Palangka Raya | 20 | 19 | 152 | 1 | No. 40; Kelompok I flat 400.000; PPG tidak ada barisnya |

Padanan nama yakin (nama raw KMA dipertahankan di `program_name_raw`):
- UIN Malang: "Bahasa dan Sastra Inggris"→Sastra Inggris (5638),
  "Perpustakaan dan Ilmu Informasi"→Perpustakaan dan Sains Informasi (5636),
  "Profesi Apoteker"→Pendidikan Profesi Apoteker (5647).
- UIN Mataram: "Hukum Bisnis Islam"→Hukum Bisnis (5652), "Teknologi Infomasi"
  [sic]→Teknologi Informasi (5676), "Tadris Ilmu Pengetahuan Alam"→Tadris IPA Biologi
  (5672), "Tadris Ilmu Pengetahuan Sosial"→Tadris IPS (5673),
  "Pendidikan Bahaasa Arab" [sic]→Pendidikan Bahasa Arab (5664),
  "Komunikasi Penyiaran Islam"→Komunikasi dan Penyiaran Islam (5659).
- UIN Palangka Raya: "Pendidikan Bahasa Inggris"→Tadris Bahasa Inggris (6558),
  "Pendidikan Fisika"→Tadris Fisika (6560), "Pendidikan Biologi"→Tadris Biologi
  (6559), "Pendidikan Anak Usia Dini"→Pendidikan Islam Anak Usia Dini (6555).
- UIN Batusangkar: "Tadris/Pendidikan …"→Tadris … (5609, 5610, 5611, 5612, 5613).
- UIN Ponorogo: "Menejemen Pendidikan Islam" [sic]→Manajemen Pendidikan Islam (6528).
- Baris lampiran yang tidak ada di `prodi/<id>.csv` dan tidak dimasukkan:
  UIN KHAS Jember Perpustakaan dan Informasi Islam & Manajemen Bisnis Syariah;
  UIN Madura Psikologi Islam; UIN Mataram Keperawatan dan Anestesiologi;
  UIN Palangka Raya Biologi & Statistika.
- Anomali cetak lampiran, ditranskripsi apa adanya + note di barisnya: Ilmu
  Al-Qur'an dan Tafsir UIN Batusangkar (5591) Kelompok IV Rp2.583.000 sama dengan
  Kelompok III dan Kelompok VII Rp3.246.000 (terkonfirmasi visual halaman 44).

## Verifikasi

- Duplikat: 0 duplikat persis; 0 duplikat (study_program_id, group_no).
- Kelengkapan: 207 prodi × 8 kelompok = 1.656 baris; nominal Kelompok I–VII
  tidak menurun di semua prodi (satu-satunya kesamaan: anomali 5591 di atas).
- Cakupan: 207 prodi ukt + 8 sisa = 215 = total `prodi/127,128,129,130,152,153,156,157.csv`;
  tanpa tumpang tindih, tanpa prodi hilang/asing.
- Semua nominal ukt.csv ditemukan sebagai teks di lampiran PDF sumber.
- Sampel cek visual halaman lampiran: Ponorogo Hukum Keluarga Islam (hal. 66)
  0–400 rb/1,56/2/2,5/3/3,25/3,5 jt/KIP 2,4 jt cocok; Madura Pendidikan Agama
  Islam (hal. 60) 0–400 rb/2/2,2/2,4/2,6/2,8/3 jt/KIP 2,4 jt cocok; Mataram
  PGMI (hal. 33) 400 rb/2.461.000/2.942.500/3.477.500/3.905.500/4.387.000/
  4.547.500/KIP 2,4 jt cocok; Malang Farmasi–Profesi Apoteker (hal. 10) cocok.
- Pathway semua `TIDAK_DIBEDAKAN_SUMBER`; academic_year semua 2026/2027;
  fetched_at semua 2026-12-30.
