# Riwayat daya tampung/peminat/diterima per prodi 2021–2026, 27 Desember 2026

Backup sebelum menulis: `backup-snbp-pra-riwayat-2026-12-27.db`.
Perakit: `assemble_riwayat.py`. Mentah per sumber + catatan cara ambil di
`raw/riwayat-{sofyan,junio,cekdayatampung}.csv` dan `*-notes.md`;
probe resmi di `raw/probe-snpmb-resmi-notes.md`.

## Sumber

Halaman resmi `snpmb.id/snbp/daya-tampung-snbp` sudah **404** per 27 Des 2026
(data 2026 dicabut, 2027 belum tampil), jadi angka diambil dari tiga penyalin
yang mengklaim sumber SNPMB dan diverifikasi silang:

- snbp.sofyanbimbel.com — 26.598 baris, versi situs 25 Okt 2026.
- snbp.junio.id — 26.604 baris, termasuk peminat/diterima 2026 untuk 20 prodi
  terlaris dari Paparan Hasil SNBP 2026.
- cekdayatampung.my.id — 26.606 baris, versi situs 14 Nov 2026, tanpa kolom
  diterima (metodologinya: diterima SNBP = daya tampung; kolom dikosongkan,
  tidak diisi turunan).

Semua publik tanpa login, robots dipatuhi (API yang di-disallow tidak dipakai),
ritme sopan, tanpa bypass. Provenance masuk `sources` (id baru, kind `media`,
penanda salinan) + `scrape_runs`; nama sumber per baris ada di kolom `note`.

## Hasil masuk `program_offerings`: 26.612 baris

Migrasi terdokumentasi: pathway ditambah `SNMPTN` (2021–2022 era SNMPTN,
2023+ `SNBP`), `study_program_id` boleh NULL, kolom baru `university_id`,
`university_name_raw`, `program_name_raw`, `degree_raw`, `match_status`,
`conflict_flag`, `note`; unik `(code_in_year, year, pathway)` dan unik parsial
`(study_program_id, year, pathway)`. View `v_competition` dibuat ulang.

| Tahun | Jalur | Baris | Daya tampung | Peminat | Diterima | Peminat/diterima terisi |
|---|---|---|---|---|---|---|
| 2021 | SNMPTN | 3.620 | 112.132 | 1.110.971 | 109.422 | semua |
| 2022 | SNMPTN | 3.670 | 121.726 | 1.129.056 | 119.937 | semua |
| 2023 | SNBP | 4.508 | 150.274 | 1.235.147 | 142.544 | semua |
| 2024 | SNBP | 4.747 | 165.147 | 1.293.302 | 155.832 | semua |
| 2025 | SNBP | 4.917 | 180.474 | 1.412.561* | 172.668* | semua |
| 2026 | SNBP | 5.150 | 189.017 | 21.323 | 1.102 | hanya 20 prodi terlaris |

\* Total union termasuk 6 baris 2025 yang hanya ada di junio; total dua
penyalin lain 2025: peminat 1.411.317, diterima 172.518, daya tampung 180.324.
Baris 2026: 5.142 prodi berdaya tampung + 8 prodi tidak membuka SNBP
(kapasitas kosong). Cakupan 146 PTN (76 akademik, 44 vokasi, 26 PTKIN),
5.150 kode prodi SNPMB unik. Tahun lama subset katalog 2026; prodi yang tutup
sebelum 2026 tidak ada di sumber.

Peminat adalah jumlah pilihan yang masuk ke prodi (pilihan 1+2), bukan siswa
unik, jadi totalnya jauh di atas jumlah pendaftar di `aggregate_stats`.

## Verifikasi silang

- **Konflik antar penyalin: nol.** Di semua kunci (kode, tahun) yang tumpang
  tindih, daya tampung/peminat/diterima identik antar sumber. Selisih antar
  sumber hanya cakupan: junio +6 baris 2025 dan +20 baris peminat/diterima
  2026; cekdayatampung +8 prodi 2026 tanpa SNBP. `conflict_flag` semua 0,
  `raw/riwayat-konflik.csv` kosong (header saja).
- Total daya tampung 2026 **189.017 persis** agregat resmi SNPMB.
- 20 prodi terlaris 2026 cocok paparan resmi (FTTM ITB 2.022/95, Pendidikan
  Dokter UI 1.943/60, Kedokteran UGM 1.899/53, dst).
- Total diterima per prodi vs `aggregate_stats`: 2024 155.832 vs 156.434
  (selisih 602), 2025 172.668 vs 173.028 (selisih 360). Selisih kecil ini
  belum terjelaskan (kemungkinan cakupan PTKIN/prodi di paparan vs portal
  daya tampung), dicatat apa adanya.
- FK bersih, integrity ok, duplikat (kode, tahun, jalur) nol.

## Pemadanan ke DB lokal

Kode prodi SNPMB 8 digit beda skema dari `study_programs.code` (PDDikti),
jadi padanan lewat PTN + nama prodi + jenjang ternormalisasi:

- 146/146 PTN terpadankan ke `universities`.
- 23.853/26.612 baris (89,6%) terpadankan ke `study_programs`
  (`match_status='cocok_nama_jenjang'`, 2 baris jenjang beda).
- 2.749 baris / 567 kode prodi `prodi_tidak_terpadankan`: tetap disimpan
  dengan nama mentah + kode SNPMB, tidak dibuang, tidak dipaksa cocok
  (PSDKU, ganti nama, prodi tidak ada di daftar Portal Data TA 2024).
- 10 baris `ambigu_dua_kode_satu_prodi_db`: dua kode SNPMB memetakan ke satu
  prodi DB, `study_program_id` dikosongkan.

## Kuota sekolah 2026: tidak dapat diambil

`snpmb.id/snbp/kuotasekolah` dan `/snbp/kuota-sekolah` 404, menu Kuota Sekolah
tidak tampil. Monitoring PDSS hidup tapi hanya status finalisasi (masih data
2026, 25.679 sekolah), tidak ada endpoint kuota. `school_quotas` tetap kosong;
kuota 2027 diumumkan 29 Desember 2026 (sudah terjadwal terpisah).

## Belum ada

- Peminat/diterima 2026 per prodi selain 20 terlaris: menunggu halaman daya
  tampung 2027 (Februari 2027) yang menampilkan riwayat 2026.
- Kuota sekolah tahun-tahun lalu: jalur resmi publiknya sudah ditutup.
- 13 PTKIN inferensi 2027 tidak ada di riwayat ini (sumber 146 PTN siklus
  2026); prodi mereka belum punya riwayat.
