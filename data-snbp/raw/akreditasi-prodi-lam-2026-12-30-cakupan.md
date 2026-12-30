# Cakupan tambahan raw akreditasi prodi LAMDIK + LAMINFOKOM — 30 Desember 2026

File tambahan saja; `snbp.db` hanya dibaca, `data.json` tidak disentuh.
Sumber resmi LAM saja, tanpa bypass captcha/WAF/proxy/agregator.

- `akreditasi-prodi-lam-2026-12-30.csv` — 1.130 baris terpadan baru
  (1.130 study_program_id unik, nol tumpang tindih id/no SK dengan CSV
  417 sebelumnya): LAMDIK 951, LAMINFOKOM 179.
- `akreditasi-prodi-lam-2026-12-30-tak-terpadan.csv` — 47 baris resmi baru
  yang tidak terpadan (LAMDIK 24 termasuk 2 duplikat id SK lama,
  LAMINFOKOM 23), masing-masing dengan alasan. Baris yang sudah ada di
  file tak-terpadan lama (6 LAMDIK + 2 LAMINFOKOM) tidak diulang.

## LAMDIK (https://lamdik.or.id/hasil-akreditasi/)

Satu fetch sopan, HTTP 200; HTML + tabel terparse (6.632 baris) di
`lamdik-2026-12-30/`. Baris PTN kita (159) jenjang S1/D4/profesi: 1.314.
333 no SK sudah ada di CSV lama dibuang; sisanya 951 terpadan + 24
tak-terpadan baru + 6 tak-terpadan lama + 2 duplikat id (SK lebih lama
dari SK lain untuk id yang sama, masuk file tak-terpadan).
Tidak ada baris politeknik di direktori LAMDIK; PTKIN tercakup semua
39 (termasuk alias nama lama/varian: IAIN Ambon = UIN Abdul Muthalib
Sangadji, UIN tanpa nama kota, "Sultan" vs "Sulthan" Thaha, Halu Oleo =
Haluoleo, Sembilanbelas, Trunojoyo tanpa Madura).

## LAMINFOKOM (https://laminfokom.or.id/official/data-akreditasi-1.html)

Fetch langsung dari VM ditutup server ("Empty reply", 3 percobaan sopan,
tidak di-bypass); direktori dibaca dari fetch teks halaman yang sama
(crawl 2026-12-30 08:06 UTC) per nama PTN, detail di
`laminfokom-2026-12-30/CATATAN.md`. Ekstrak PTN kita status
"Masih Berlaku" jenjang S1/D3/D4: 283 baris (`ekstrak-ptn.csv`);
"Tidak Berlaku" dan S2/S3/D1/D2/S2 Terapan disaring. 79 no SK sudah ada
di CSV lama dibuang (persis seluruh LAMINFOKOM batch sebelumnya,
termasuk sisa "Politeknik Negeri" 20 kecocokan yang dulu terpotong);
179 terpadan baru + 23 tak-terpadan baru + 2 tak-terpadan lama.
Transkripsi manual dari teks direktori: sampel-cek no SK/tanggal
sebelum import.

## Pemadanan

Nama PTN persis/alias terdokumentasi di atas, lalu nama prodi + jenjang:
persis sesudah normalisasi, atau alias singkatan yang jelas
(IPA/IPS = Ilmu Pengetahuan Alam/Sosial, PGSD/PGPAUD/PGMI/PIAUD/PJJ
diperluas, "dan"/"kabupaten" diabaikan, typo DB "Pendidkan",
"(Kependidikan Islam)" diabaikan). 60 baris terpadan via alias nama
prodi, ditandai `alias nama DB: ...` di kolom note; 17 di antaranya
sebelumnya tercatat tak-terpadan di batch lama (mis. PGPAUD/PGSD kampus
UPI yang di DB bernama singkatan, Tadris IPS UIN Jakarta, Teknik
Informatika K. Masohi POLNAM) dan ditandai juga di note.
Yang ambigu/tidak ada di DB tidak dipaksa (file tak-terpadan).
6 baris `valid_until` kosong: direktori LAMDIK menulis "-".
Peringkat apa adanya (Unggul 759, Baik Sekali 265, Baik 55,
Terakreditasi Unggul 22, Terakreditasi 20, Terakreditasi Pertama 7, B 2).

## Cakupan PTN

Tambahan ini menyentuh 99 PTN yang belum ada di CSV 417 sebelumnya.
Gabungan lama + tambahan: 146 dari 159 PTN punya minimal 1 baris
terpadan (akademik 73/76, PTKIN 39/39, vokasi 34/44).
Belum tercakup sama sekali dari kedua LAM ini: ISBI Aceh, ISBI Bandung
(hanya S2 Pendidikan Seni di LAMDIK), ISBI Tanah Papua, POLMAN Bandung,
POLMAN Babel (2 baris LAMINFOKOM-nya tak terpadan), POLIMARIN, POLTERA,
PNN, POLIKANT, PPNS, POLITANI Kupang/Pangkep/Samarinda.
Ini cakupan direktori LAMDIK+LAMINFOKOM saja, bukan akreditasi semua
prodi: prodi di bawah LAM lain/BAN-PT tetap belum terambil.
