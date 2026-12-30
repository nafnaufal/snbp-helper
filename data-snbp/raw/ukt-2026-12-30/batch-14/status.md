# Batch 14 — UKT resmi PTKIN (fetched_at 2026-12-30)

Cakupan: 8 PTKIN (158, 121, 122, 123, 124, 148, 125, 149), 279 prodi.
Terpetakan yakin ke `ukt.csv`: 266 prodi, 2.055 baris.
Sisa ke `sisa.csv`: 13 prodi.
Semua baris ukt TA 2026/2027 dari satu sumber resmi terbaru:
Keputusan Menteri Agama RI Nomor 204 Tahun 2026 tentang UKT pada PTKIN
Tahun Akademik 2026-2027, lampiran tabel per PTKIN/prodi Kelompok I–VII dan
Kelompok VIII (KIP), salinan PDF di domain resmi UIN Bukittinggi:
https://cdn.uinbukittinggi.ac.id/wp/upload/uinbukittinggi/2026/05/KMA-204-Tahun-2026_ok.pdf
Tidak ada 429/403 dan tidak ada bypass. Nominal agregator tidak ditranskripsi.

Ketentuan pencatatan:
- KMA tidak membedakan jalur masuk (UKT mahasiswa baru program diploma dan
  sarjana, per semester) → pathway `TIDAK_DIBEDAKAN_SUMBER`, penjelasan
  SPAN-PTKIN/UM-PTKIN/mandiri/SNBP/SNBT tidak disebut di `pathway_detail`.
- group_no 1–7 `KELOMPOK_UKT`, group_no 8 `KELOMPOK_UKT_KIP` (Rp2.400.000,
  kecuali anomali di bawah).
- Kelompok I di 8 PTKIN ini tertulis 400.000 flat (bukan rentang 0–400.000),
  dicatat apa adanya di note baris Kelompok I.
- IPI tidak disebut KMA → ipi_min/max kosong, `TIDAK_DISEBUT_SUMBER`.

## Per PTN

| ID | PTN | Prodi | Terpetakan | Baris ukt | Sisa | Catatan lampiran KMA |
|---|---|---|---|---|---|---|
| 158 | UIN Abdul Muthalib Sangadji Ambon | 28 | 27 | 189 | 1 | No. 30 (UIN A.M. Sangadji Ambon); hanya Kelompok I–VI + VIII (KIP), VII kosong; PPG hanya Kelompok I → sisa |
| 121 | UIN Alauddin Makassar | 59 | 54 | 432 | 5 | No. 5; sisa 5 profesi (Ners, Apoteker, Bidan, PPG, Profesi Dokter) |
| 122 | UIN Antasari Banjarmasin | 33 | 32 | 256 | 1 | No. 12; PPG terpetakan apa adanya (lihat anomali); sisa Asuransi Syariah |
| 123 | UIN Ar-Raniry Banda Aceh | 48 | 47 | 376 | 1 | No. 7; termasuk D4 Manajemen Industri Halal; sisa PPG |
| 124 | UIN Datokarama Palu | 28 | 27 | 213 | 1 | No. 24; KIP tertulis "-" untuk Informatika/Sistem Informasi/Arsitektur (tanpa baris KIP); sisa PPG |
| 148 | UIN Fatmawati Sukarno Bengkulu | 25 | 24 | 192 | 1 | No. 29; sisa PPG Keagamaan |
| 125 | UIN Imam Bonjol Padang | 36 | 34 | 271 | 2 | No. 17; termasuk D3 Ilmu Perpustakaan; Sistem Informasi Kelompok I tertulis "-"; sisa D3 Manajemen Perbankan Syari'ah + PPG |
| 149 | UIN Jurai Siwo Lampung | 22 | 21 | 126 | 1 | No. 39; hanya Kelompok I–V + VIII (KIP), VI–VII kosong; sisa PPG |

Padanan nama yakin (nama raw KMA dipertahankan di `program_name_raw`):
- 158: "Hukum Ekonomi Islam"→Hukum Ekonomi Syariah (Muamalah) (6566),
  "Hukum Keluarga"→Hukum Keluarga (Akhwal Syaksiyah) (6567),
  "Pendidikan IPA"→Tadris IPA (6588), "Jurnalistik"→Jurnalistik Islam (6570),
  "Ilmu Aqidah"→Aqidah dan Filsafat Islam (6563).
- 121: "Aqidah dan Filsafat"→Aqidah dan Filsafat Islam (5295),
  "Hubungan International"→Hubungan Internasional (5303),
  "Ilmu Falak"→Ilmu Falaq (5309), "Keperawatan"→Ilmu Keperawatan (5312),
  "Kedokteran"→Pendidikan Dokter S1 (5332), Kebidanan (D3)/(S1) terpisah.
- 122: "Pendidikan Bahasa Inggris/Fisika/Kimia/Biologi"→Tadris … (5379, 5381,
  5382, 5380), "Kependidikan Islam - MPI"→Manajemen Pendidikan Islam (5369),
  "Kependidikan Islam - BKI"→Bimbingan dan Konseling Pendidikan Islam (5355),
  "Pendidikan Guru MI"→PGMI (5372), "Akidah dan Filsafat Islam"→Aqidah … (5353).
- 123: "Hukum Keluarga"→Hukum Keluarga (Akhwal Syahsiyyah) (5394),
  "Bimbingan dan Konseling"→Bimbingan Konseling (5390, beda dari BKI 5389),
  "Ilmu Hadits"→Ilmu Hadis (5400).
- 124: "Pendidikan Pendidikan Islam Anak Usia Dini" [sic]→PIAUD (5450),
  "Hukum Keluarga Islam"→Hukum Keluarga (5439),
  "Tadris Ilmu Pengetahuan Sosial"→Tadris IPS (5458),
  "Bimbingan Konseling Islam"→Bimbingan dan Konseling Islam (5436).
- 148: "Tadris Ilmu Pengetahuan Alam/Sosial"→Tadris IPA/IPS (6317/6318),
  "Sejarah Peradaban Islam"→Sejarah dan Peradaban Islam (6314),
  "Ilmu Hadist"→Ilmu Hadis (6304).
- 125: "Komunikasi Penyiaran Islam"→Komunikasi dan Penyiaran Islam (5475),
  "Sejarah Peradaban Islam"→Sejarah Peradaban Islam (SPI) (5488).
- 149: "Ahwalus Syakhsiyah (AS)"→Hukum Keluarga Islam (6326),
  "S1 Perbankan Syariah (S1- PBS)"→Perbankan Syariah (6337),
  "Manajemen Haji dan Umrah"→Manajemen Haji dan Umroh (6331),
  "Ilmu Hadist"→Ilmu Hadis (6329).
- Baris lampiran yang tidak ada di `prodi/<id>.csv` dan tidak dimasukkan:
  122 Tadris Bahasa Indonesia & Tasawuf dan Psikoterapi; 124 Teknik Sipil;
  125 Ilmu Aktuaria (Kelompok VII-nya pun tertulis "-").

Anomali ditranskripsi apa adanya (juga di note baris terkait):
- 122 PPG: Kelompok I–VI dan VIII (KIP) tertulis 0, Kelompok VII Rp5.000.000.
- 121 Bahasa dan Sastra Inggris KIP Rp2.450.000; Studi Agama-Agama
  Kelompok VII Rp2.265.000 (turun dari VI Rp3.361.000).
- 158 beberapa prodi Kelompok V lebih rendah dari IV (mis. Pendidikan Biologi
  IV Rp2.350.000, V Rp2.250.000; Statistika/Informatika/Sistem Informasi
  IV Rp2.300.000, V Rp2.200.000).
- 124 KIP "-" dan 125 Sistem Informasi Kelompok I "-": tidak dibuat barisnya.

Verifikasi: 279 prodi = 266 terpetakan + 13 sisa, tidak ada prodi hilang/
ganda; kunci (study_program_id, group_no) unik; group_no terisi semua;
fetched_at 2026-12-30 semua baris.
