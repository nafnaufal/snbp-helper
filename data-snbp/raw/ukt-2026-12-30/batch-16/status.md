# Batch 16 UKT/SPP resmi PTKIN — status

Tanggal ambil: 2026-12-30. Semua tarif TA 2026/2027, per semester.
`ukt.csv` 1.938 baris, `sisa.csv` 8 prodi.

| university_id | PTN | prodi di file | terisi ukt | baris | sisa |
|---|---|---|---|---|---|
| 159 | UIN Palopo | 19 | 18 S1 | 108 | PPG |
| 131 | UIN Saifuddin Zuhri Purwokerto | 27 | 26 S1 + PPG | 209 | — |
| 132 | UIN Raden Fatah Palembang | 39 | 37 S1 | 296 | D3 Perbankan Syariah, PPG |
| 133 | UIN Raden Intan Lampung | 36 | 35 S1 | 280 | PPG |
| 134 | UIN Raden Mas Said Surakarta | 37 | 36 S1 | 288 | PPG |
| 135 | UIN Salatiga | 29 | 28 S1 | 224 | PPG |
| 155 | UIN Sayyid Ali Rahmatullah Tulungagung | 36 | 35 S1 | 280 | PPG |
| 150 | UIN Siber Syekh Nurjati Cirebon | 37 | 31 S1 reguler + 5 PJJ | 253 | PPG Keagamaan |

Total prodi 260 = 252 terisi + 8 sisa.

## Sumber per PTN

- **159 Palopo, 133 Lampung, 134 Surakarta, 150 Cirebon**: lampiran Keputusan Menteri Agama Nomor 204 Tahun 2026 (UKT mahasiswa baru diploma/sarjana PTKIN TA 2026/2027), salinan resmi di CDN UIN Bukittinggi: https://cdn.uinbukittinggi.ac.id/wp/upload/uinbukittinggi/2026/05/KMA-204-Tahun-2026_ok.pdf (Palopo no.41, Lampung no.13, Surakarta no.20, Cirebon no.47 atas nama IAIN Syekh Nurjati Cirebon). `year_basis=LAMPIRAN_KMA_204_2026`.
- **131 Purwokerto**: https://pmb.uinsaizu.ac.id/ukt.html, judul "Tarif UKT Mahasiswa Baru Tahun Akademik 2026" → `academic_year=2026/2027`, `year_label_raw` apa adanya. PPG: https://ppg.uinsaizu.ac.id/informasi (PPG Dalam Jabatan dibiayai penuh, LPTK tidak memungut SPP → 1 baris `spp` Rp0).
- **132 Palembang**: https://registrasi.radenfatah.ac.id/masuk, mahasiswa baru TA 2026/2027, dasar SK Rektor 836/2026. Ketentuan RPL = Kelompok IV dicatat di `note`, tidak dibuat baris jalur RPL.
- **135 Salatiga**: https://pmb.uinsalatiga.ac.id/uang-kuliah-tunggal/. Judul sumber menulis "KEPUTUSAN MENTERI AGAMA NOMOR 2024 TAHUN 2026" (tampaknya salah ketik dari 204) — dicatat apa adanya di `note`. `ipi_status=TIDAK_DIKENAKAN` karena laman PMB terkait menyatakan bebas uang gedung/uang pangkal tambahan.
- **155 Tulungagung**: SK Rektor 200/2026 tentang UKT TA 2026–2027 via JDIH kampus: http://jdih.uinsatu.ac.id/dokumen/unduh-pembentukan?id=22. Prodi "Bimbingan Konseling Islam" di file prodi tertulis "Bimbingan Penyuluhan Islam" di SK (kode sama), dicatat di `note`.

## Jalur dan kelompok

- Semua tabel tidak membedakan jalur masuk (SPAN/UM-PTKIN, SNBP/SNBT, mandiri tidak disebut) → `pathway=TIDAK_DIBEDAKAN_SUMBER`, satu baris per kelompok, tidak diduplikasi per jalur.
- Pengecualian: 5 prodi PJJ Cirebon `pathway=MANDIRI`, `pathway_detail=PJJ S1 Reguler Mandiri`, tarif tunggal Rp2.250.000/semester (`group_no=1`, `group_kind=tarif_tunggal`). Program Beasiswa PJJ Rp2.500.000 di lampiran yang sama dicatat di `note` saja, tidak dibuat baris karena tidak ada nilai pathway beasiswa di skema.
- KIP Kuliah: `group_no=8`, `group_kind=KELOMPOK_UKT_KIP`, Rp2.400.000 untuk 246 prodi reguler.
- Palopo hanya Kelompok I–V terisi di lampiran (+KIP VIII); kelompok VI–VII kosong di sumber, tidak diisi.
- Kelompok I rentang `0-400.000` (KMA/Salatiga/Tulungagung): `amount_idr=400000` batas atas, dijelaskan di `note`. Di laman Saizu dan Palembang Kelompok I tertulis datar `400.000` (lampiran KMA: rentang), dicatat di `note`.
- `ipi_status=TIDAK_DISEBUT_SUMBER` kecuali Salatiga; kolom IPI kosong semua.

## Anomali dicatat apa adanya

- Palembang Ilmu Hadis & Tasawuf dan Psikoterapi Kelompok III Rp2.031.750 (prodi sekelas lain Rp2.301.750) — tertulis begitu di laman resmi dan lampiran KMA, ditranskripsi apa adanya + `note`.
- Salatiga nomor KMA tertulis "2024 Tahun 2026" di laman PMB.
- Cirebon: ekstraksi teks lampiran KMA menyisipkan ekor baris antarprodi di fakultas Ushuluddin; Aqidah dan Filsafat Islam mengikuti pola Sejarah Peradaban Islam, Ilmu Al-Qur'an dan Tafsir pola di bawahnya. Pola nominal cocok dengan laman resmi https://uinssc.ac.id/ukt.
- Prodi di lampiran tetapi tidak ada di file prodi (Desain Komunikasi Visual Surakarta, Bioteknologi Cirebon) tidak dimasukkan ke ukt/sisa karena tanpa `study_program_id`.

## Sisa (8)

PPG profesi Palopo, Palembang, Lampung, Surakarta, Salatiga, Tulungagung, PPG Keagamaan Cirebon, dan D3 Perbankan Syariah Palembang: tidak tercantum di lampiran KMA 204/2026 bagian kampus masing-masing maupun tabel UKT resmi kampus; tarif SPP profesi/D3 resmi tidak ditemukan. Alasan per baris di `sisa.csv` kolom `alasan_sisa`.

## Verifikasi

- Script generator assert: tidak ada duplikasi kunci `(study_program_id, academic_year, pathway, group_no)`, semua `amount_idr` integer ≥ 0, `fetched_at=2026-12-30` semua baris.
- Hitungan baris per PTN cocok pola kelompok: Palopo 18×6, Saizu 26×8+1, Palembang 37×8, Lampung 35×8, Surakarta 36×8, Salatiga 28×8, Tulungagung 35×8, Cirebon 31×8+5 = 1.938. Baris KIP 246.
- Nominal Lampung dan Palembang dicocokkan silang antara laman kampus dan lampiran KMA (sama). Ilmu Hadis Lampung (hilang di laman PMB) diambil dari lampiran KMA.
- URL gagal dan tidak diulang: PDF JDIH Kemenag KMA 204 (ekstraksi gagal) dan https://pmb.uinssc.ac.id/biaya-kuliah/ (HTTP 468). Tidak ada 429/403 yang ditemui pada sumber yang dipakai; tidak ada bypass.
- Batas: tarif dibaca dari ekstraksi teks PDF/laman resmi, bukan render visual PDF; PPG selain Saizu belum ada tarif resmi yang ditemukan, jadi belum lengkap untuk 8 prodi sisa.
