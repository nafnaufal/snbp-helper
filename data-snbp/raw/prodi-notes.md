# Prodi per PTN dari Portal Data Kemdiktisaintek — catatan pemrosesan XLSX lokal

Status: **selesai untuk berkas mentah**. Output
`~/workspace/snbp/data/raw/study_programs.csv` (6.608 baris data + header).
`snbp.db` tidak disentuh/ditulis, tidak ada unduhan baru pada pemrosesan ini,
tidak deploy/push. Catatan lama "XLSX belum terunduh" digantikan catatan ini
karena berkasnya sudah ada lokal.

## Sumber dan waktu

- Dataset resmi Portal Data Kemdiktisaintek: "Data Program Studi Pendidikan
  Tinggi Tahun 2025" (program studi aktif tahun ajaran 2024), halaman dataset
  https://data.kemdiktisaintek.go.id/dataset/data-program-studi-pendidikan-tinggi-tahun-2025
- URL unduh dataset (juga nilai `source_url` di semua baris output):
  https://data.kemdiktisaintek.go.id/download/datasets/5
- Berkas lokal yang diproses: `~/workspace/snbp/data/raw/Program Studi.xlsx`,
  2.733.131 byte, sha256
  `ed3456e8dfa781f967daa60d278be62c61328012cac1fc0c087e2a7fce27cb69`,
  timestamp berkas 2026-12-27 13:16:10 UTC (20.16 WIB); diunduh 27 Desember
  2026 menurut keterangan tugas. Pemrosesan ini hanya membaca berkas lokal itu
  (openpyxl, read-only).
- Konteks lokal: `universities.csv` 159 PTN (header aktualnya
  `id,code,name,short_name,kind,legal_status,province_id,city,website,slug`;
  76 akademik + 44 vokasi + 39 PTKIN), `program_groups.csv` 59 kelompok
  Kepmendikdasmen, skema `study_programs` di `skema-database-snbp.sql`
  (degree `S1`/`D4`/`D3`/`profesi`, UNIQUE university_id+name+degree).

## Isi XLSX

- Satu sheet: `Sheet1`, 34.712 baris termasuk header = **34.711 baris data**,
  15 kolom.
- Header kolom persis, berurutan: `Kelompok`, `nm_lemb`, `kelompok_3`, `npsn`,
  `nama_pt`, `provinsi_pt`, `Kecamatan_pt`, `Kabupaten_pt`,
  `bentuk_pendidikan`, `kode_prodi`, `nm_prodi`, `nm_jenj_didik`, `kel_jenj`,
  `nm_kel_bidang`, `a_stem`.
- `Kelompok` di seluruh XLSX: Swasta 19.023, Negeri 8.307, PTA Swasta 3.971,
  PTA Negeri 2.434, PTK 976 baris. `nm_jenj_didik` seluruh XLSX: S1 21.502,
  S2 4.322, D3 3.799, D4 1.896, Profesi 1.385, S3 1.138, Sp-1 420, D2 87,
  S2 Terapan 64, Sp-2 55, D1 38, S3 Terapan 5.

## Penyaringan

1. Cocokkan `nama_pt` XLSX ke 159 PTN `universities.csv` (normalisasi:
   huruf kecil, aksen dibuang, tanda baca jadi spasi, spasi diringkas).
   Hasil semua jenjang: 10.046 baris milik 159 PTN.
2. Saring `nm_jenj_didik` S1/D4/D3/Profesi. Profesi **diikutkan** karena
   jenjangnya eksplisit di XLSX dan skema menyediakan degree `profesi`;
   setiap baris profesi ditandai di `mapping_note`
   ("jenjang profesi eksplisit di XLSX"). Kalau tahap berikutnya hanya mau
   jenjang masuk SNBP, saring keluar `degree = profesi` (334 baris).
   Hasil sebelum deduplikasi: 6.609 baris.
3. Deduplikasi 1 baris duplikat identik (lihat Verifikasi) -> **6.608 baris**
   output, terurut university_id, degree, nama prodi.

Per jenjang output: S1 4.852, D4 775, D3 647, profesi 334.
Per jenis PTN: akademik 4.396 baris / 76 PTN, vokasi 896 / 44, PTKIN
1.316 / 39. Per `Kelompok` XLSX: Negeri 5.292, PTA Negeri 1.316.
Baris per PTN berkisar 4 (Politeknik Negeri Nunukan) sampai 125
(Universitas Negeri Surabaya dan Universitas Sebelas Maret).

Kolom output persis: `university_id,university_name,code,name,degree,
program_group_id,program_group_name,mapping_note,source_url`.
`university_name` adalah nama kanonis dari `universities.csv` (bukan varian
XLSX; variannya di daftar alias/lampiran). `name` adalah `nm_prodi` XLSX apa
adanya sesudah strip spasi tepi, termasuk sufiks kampus/PSDKU, ejaan, dan
salah ketik aslinya; normalisasi hanya dipakai untuk pencocokan/pemetaan,
tidak mengubah nama output. `code` adalah `kode_prodi` XLSX (terisi di semua
6.608 baris, 958 nilai berbeda; kode ini kode prodi nasional PDDikti,
**bukan** kode prodi SNPMB seperti komentar kolom `code` di skema, jangan
dipakai sebagai kode SNBP). Kode PT (`npsn`) tidak muat di kolom `code`
tunggal, jadi dicatat per PTN di Lampiran; setiap PTN terverifikasi punya
tepat satu `npsn` dan satu varian `nama_pt` di XLSX.

## Cakupan PTN dan alias

**159 dari 159 PTN ketemu** (76/76 akademik, 44/44 vokasi, 39/39 PTKIN).
PTN tak ketemu: tidak ada. Ambigu: tidak ada yang dipaksakan; 149 PTN cocok
persis sesudah normalisasi, 10 PTN cocok lewat alias eksplisit berikut
(nama XLSX -> nama `universities.csv`, id):

| id | nama_pt di XLSX | nama di universities.csv | sebab alias |
|---|---|---|---|
| 26 | Universitas Halu Oleo | Universitas Haluoleo | spasi "Halu Oleo" vs "Haluoleo" |
| 36 | Universitas Maritim Raja Ali Haji (UMRAH) | Universitas Maritim Raja Ali Haji | XLSX menambah singkatan dalam kurung |
| 61 | Universitas Sembilanbelas November Kolaka | Universitas Sembilan Belas November Kolaka | "Sembilanbelas" vs "Sembilan Belas" |
| 75 | Universitas Trunodjoyo Madura | Universitas Trunojoyo Madura | ejaan lama "Trunodjoyo" di XLSX |
| 126 | Universitas Islam Negeri Syarif Hidayatullah | Universitas Islam Negeri Syarif Hidayatullah Jakarta | sufiks kota hanya di CSV |
| 129 | Universitas Islam Negeri Maulana Malik Ibrahim | Universitas Islam Negeri Maulana Malik Ibrahim Malang | sufiks kota hanya di CSV |
| 141 | Universitas Islam Negeri Sumatera Utara Medan | Universitas Islam Negeri Sumatera Utara | sufiks kota hanya di XLSX |
| 142 | Universitas Islam Negeri Sunan Ampel | Universitas Islam Negeri Sunan Ampel Surabaya | sufiks kota hanya di CSV |
| 143 | Universitas Islam Negeri Sunan Gunung Djati | Universitas Islam Negeri Sunan Gunung Djati Bandung | sufiks kota hanya di CSV |
| 144 | Universitas Islam Negeri Sunan Kalijaga | Universitas Islam Negeri Sunan Kalijaga Yogyakarta | sufiks kota hanya di CSV |

PT negeri di XLSX yang **tidak** dimasukkan karena bukan 159 PTN di
`universities.csv`: `Kelompok` Negeri punya 127 nama PT berbeda (120 cocok
ke daftar 159 termasuk 4 alias akademik; 7 di luar daftar: Akademi Komunitas
Negeri Aceh Barat, Akademi Komunitas Negeri Pacitan, Akademi Komunitas
Negeri Putra Sang Fajar Blitar, Akademi Komunitas Negeri Rejang Lebong,
Akademi Komunitas Negeri Seni dan Budaya Yogyakarta, Institut Seni Budaya
Indonesia Kalimantan Timur, Institut Seni Budaya Indonesia Sulawesi Selatan).
`Kelompok` PTA Negeri punya 87 nama PT berbeda (39 cocok ke daftar 159
termasuk 6 alias PTKIN; 48 di luar daftar, terutama IAIN/STAIN yang belum
jadi UIN, PTA Kristen/Hindu/Buddha/Katolik/Khonghucu negeri, dan Universitas
Islam Internasional Indonesia; daftar lengkapnya di lampiran kedua).
Di antara 48 itu ada sisa nama lama institusi yang penerusnya sudah
terwakili nama UIN di daftar 159, jadi sengaja tidak digabung supaya tidak
menduplikasi prodi masa transisi: IAIN Bukittinggi (5 baris), IAIN Surakarta
(5), IAIN Sumatera Utara (5, semuanya S3), Institut Agama Islam Negeri Madura
(1, Pendidikan Profesi Guru). Kalau daftar 159 nanti diperbarui (mis. ISBI
Kalimantan Timur/Sulawesi Selatan masuk), barisnya perlu diambil ulang dari
XLSX yang sama, bukan dari output ini.

## Pemetaan ke 59 kelompok prodi

Hasil: **6.500 dari 6.608 baris terpetakan (98,37%)**, 108 baris (1,63%)
`program_group_id` dan `program_group_name` kosong dengan alasan di
`mapping_note`. Per jenjang terpetakan: S1 4.756/4.852 (98,02%),
D4 769/775 (99,23%), D3 643/647 (99,38%), profesi 332/334 (99,40%).
Kelompok tanpa baris sama sekali: 8 Pertahanan, 14 Biofisika, 18 Logika,
47 Ilmu atau Sains Militer (tidak ada nama prodi 159 PTN yang menyebutnya).
Jumlah baris per kelompok ada di lampiran ketiga.

Aturan pemetaan berbasis nama prodi saja (Kepmen hanya memberi nama 59
kelompok, bukan daftar prodi per kelompok, jadi pemetaan ini interpretatif
dan setiap baris menyebut aturan yang dipakai di `mapping_note`).
Urutan aturan, yang cocok pertama menang:

1. Normalisasi untuk pemetaan saja: huruf kecil, tanda baca jadi spasi,
   sufiks kampus/PSDKU/fakultas Banyuwangi dibuang, prefiks moda
   `PJJ`/`Pendidikan Jarak Jauh` dibuang lalu subjek sesudahnya yang
   dipetakan, varian ejaan/salah ketik diseragamkan (syari'ah->syariah,
   sumberdaya->sumber daya, pendidkan->pendidikan, agribinis->agribisnis,
   kontruksi->konstruksi, qur'an->quran, dsb).
2. Nama persis/spesifik Kepmen: Studi Humanitas->59, kata kopi->58 Sains
   Perkopian (Pengelolaan Perkebunan Kopi), frasa sains data->57,
   bioteknologi/bioinformatika/rekayasa hayati->52, konservasi
   biologi/hutan/sumber daya alam->55, geografi/geomatika/penginderaan
   jauh/kartografi/survei pemetaan->53, perencanaan wilayah/tata
   ruang/planologi->24, informatika medis/manajemen informasi
   kesehatan->54, teknologi pangan/hasil pertanian-peternakan-perikanan/
   agroindustri->56 (hasil hutan->35 Kehutanan).
3. Profesi dipetakan menurut subjeknya: (Pendidikan/Program) Profesi
   Dokter->36, Dokter Gigi->37, Dokter Hewan->38, Apoteker->39, Bidan->42,
   Dietisien->40, Ners->43, Akuntan/Akuntansi->26, Arsitek->23, Guru dan
   Konselor->32, Insinyur->33 (Insinyur Kehutanan->35, Insinyur
   Peternakan->21), Psikolog/Psikologi->9, Fisioterapi->44, Kurator
   Keanekaragaman Hayati->55. Nama persis Dokter/Dokter Gigi/Dokter
   Hewan/Ners/Dietisien sama perlakuannya.
4. Pendidikan Dokter/Dokter Gigi/Dokter Hewan adalah kedokteran
   (36/37/38), bukan Pendidikan. Selain itu kata kepala
   Pendidikan/Tadris/PGSD/PGPAUD/Bimbingan Konseling, plus Teknologi
   Pendidikan, Manajemen/Administrasi/Kebijakan Pendidikan, Ilmu
   Pendidikan -> 32 Pendidikan, mengalahkan kata subjek sesudahnya
   (Pendidikan Biologi, Pendidikan Teknik Informatika, Tadris Matematika
   semuanya 32).
5. Kesehatan spesifik sebelum aturan umum: kedokteran gigi/gigi->37,
   kedokteran hewan/veteriner/kesehatan hewan->38, kedokteran/biomedis->36,
   farmasi/apoteker->39, gizi/dietisien->40, kebidanan/bidan->42,
   keperawatan/ners->43, kesehatan masyarakat/promosi kesehatan/K3/
   kesehatan lingkungan->41, fisioterapi/lab medik/radiologi/terapi
   okupasi/pengobatan tradisional/administrasi kesehatan-rumah sakit->44.
6. Kata spesifik lain: hukum/perbandingan mazhab-madzhab->46,
   psikologi->9, arsitektur->23 (arsitektur perkapalan->33), kata kepala
   desain/animasi/tata busana/batik dan fashion->25, logistik->28,
   kata kepala akuntansi->26 (Sistem Informasi Akuntansi->17),
   administrasi publik/negara/pemerintahan/ilmu pemerintahan->48 Urusan
   Publik, administrasi bisnis/niaga/perkantoran/kesekretariatan->29.
7. Bahasa: mengandung sastra->4 Susastra atau Sastra; kata kepala
   bahasa/linguistik tanpa sastra->3 Linguistik.
8. Informatika/komputer/sistem-teknologi informasi/perangkat
   lunak/keamanan siber/kecerdasan artifisial-buatan (bukan kata kepala
   Teknik/Mekatronika)/teknologi game-permainan/rekayasa internet->17
   Komputer. Komunikasi/humas/jurnalistik/penyiaran/periklanan/produksi
   media/penerbitan/film-televisi/broadcasting->31. Pariwisata/
   perhotelan/perjalanan wisata/ekowisata/konvensi-MICE/tata boga/seni
   kuliner->50. Transportasi/nautika/pelayaran niaga/perkeretaapian->51.
   Keolahragaan/olahraga/kepelatihan/masase->49.
9. Sektor terapan mengalahkan kata kepala Manajemen/Teknik/Teknologi:
   kehutanan/hutan/silvikultur->35, kelautan/oseanografi/budidaya
   laut->12, perikanan/akuakultur/budidaya perairan/sumber daya
   perairan->22, peternakan/ternak/pakan/unggas->21, pertanian/
   agribisnis/agroteknologi/perkebunan/benih/ilmu tanah->20, lingkungan
   ->34. Ekonomi/keuangan/perbankan/perpajakan/fiskal->7, kecuali kata
   kepala Manajemen/Akuntansi yang sudah ditangani aturan kepala.
   Perpustakaan/kearsipan/arsip/rekod->45 (termasuk Manajemen Rekod dan
   Arsip). Manajemen rekayasa/konstruksi->33; kata kepala
   Manajemen/Pemasaran sisanya->27; kata kepala Bisnis/Kewirausahaan/
   Entrepreneurship dan perdagangan internasional->30.
10. Humaniora/sosial/seni: sejarah/arkeologi->2, filsafat/studi
    agama-agama->5, antropologi/sosiologi/ilmu politik/hubungan
    internasional/kriminologi/kesejahteraan sosial/pembangunan
    sosial/pengembangan masyarakat/politik Islam->6 Sosial,
    seni/musik/tari/teater/karawitan/pedalangan/kriya/fotografi->1.
11. Ilmu murni, dengan varian Teknik/Teknologi/Rekayasa-nya ke Teknik:
    kimia->10, biologi/mikrobiologi/biokimia->13, astronomi/falak->16,
    matematika/statistika/aktuaria->19, geologi/geofisika/meteorologi/
    atmosfer->11 (termasuk Teknik Geologi/Geofisika), fisika->15.
12. Sisa kata kepala Teknik/Teknologi/Rekayasa/Elektronika/Instrumentasi/
    Mekatronika/Konstruksi/Manufaktur/Alat Berat/Pemeliharaan-Perawatan
    Mesin/Telekomunikasi/Metrologi -> 33 Teknik atau rekayasa.
13. Yang tidak kena aturan jelas dibiarkan kosong, tidak dipaksakan.

108 baris tidak terpetakan, menurut alasan: 92 studi keagamaan Islam yang
tidak punya kelompok agama/teologi di 59 kelompok (69 Ilmu Al-Qur'an dan
Tafsir/Ilmu Hadis/Dirasat Islamiyah/Studi Islam/Ilmu Tasawuf dan varian
ejaannya, 13 Tasawuf dan Psikoterapi yang ambigu Filsafat/Psikologi, 10
Bimbingan dan Penyuluhan Islam yang ambigu Pendidikan/Sosial; terdekat
Filsafat (5) sengaja tidak dipaksakan), 5 kecantikan/kosmetik tanpa
kelompok (Kosmetik dan Perawatan Kecantikan, Teknologi/Rekayasa Kosmetik,
Tata Rias dan Kecantikan, Tata Rias dan Busana), 2 Fisikawan Medik ambigu
Fisika/Kesehatan, 2 nama "Teknika/teknika" tidak jelas, dan masing-masing 1
Inovasi Digital, Laboratorium Sains, Perencanaan Sumber Daya Lahan,
Rekayasa Multimedia Edukasi Digital, BroadBand Multimedia, Tarjamah, Ilmu
Seni dan Arsitektur Islam. Nama berbeda yang tidak terpetakan: 37.

## Verifikasi

- Duplikat (university_id, name, degree) di XLSX tersaring: tepat 1 kunci
  ganda, Universitas Negeri Surabaya (id 48) "Ilmu Administrasi Negara" S1
  kode_prodi 63201, muncul identik di baris Excel 639 dan 29.870 (semua
  kolom sama). Satu salinan dibuang; duplikat di output akhir: nol.
- Contoh 6 baris output dicek balik ke XLSX (nama PT, npsn, kode_prodi,
  nm_prodi, nm_jenj_didik cocok):
  1. UGM (25) Kedokteran S1 kode 11201 -> baris Excel 2.295, npsn 001001.
  2. Politeknik Negeri Bandung (84) Administrasi Bisnis D4 kode 63311 ->
     baris Excel 28.570, npsn 005004.
  3. Politeknik Negeri Nunukan (104) Administrasi Bisnis D3 kode 63411 ->
     baris Excel 10.854, npsn 005044.
  4. ITS (12) Profesi Dokter profesi kode 11901 -> baris Excel 26.720,
     npsn 002002.
  5. Universitas Haluoleo (26, alias Halu Oleo) Statistika D3 kode 49401
     -> baris Excel 24.555, npsn 001029.
  6. ISBI Bandung (2) Tata Rias dan Busana D4 kode 94410, tidak terpetakan
     -> baris Excel 28.955, npsn 002010.
- Semua baris output: `code` terisi, `source_url` sama, degree hanya
  S1/D4/D3/profesi, program_group_id terisi hanya bersama
  program_group_name yang cocok dengan `program_groups.csv`.

## Hambatan dan batasan

- Data ini daftar prodi aktif tahun ajaran 2024 terbitan 2025, bukan
  penawaran SNBP tahun mana pun: ada prodi profesi, prodi kampus
  cabang/PSDKU sebagai baris terpisah, dan prodi yang mungkin tidak dibuka
  di SNBP. Jangan dipakai sebagai daftar pilihan SNBP tanpa penyaringan
  penawaran per tahun/jalur.
- Pemetaan kelompok interpretatif berbasis nama (aturan di atas), bukan
  pemetaan resmi per prodi dari Kepmendikdasmen. Kasus batas yang
  keputusannya bisa diperdebatkan dan tercatat di `mapping_note` per baris,
  antara lain: Pendidikan X selalu 32, Bahasa tanpa sastra 3 vs dengan
  sastra 4, Teknik Kelautan 12 dan Teknik Pertanian 20 (sektor) vs Teknik
  Kimia/Fisika 33, Kesehatan Lingkungan/K3 41, film-televisi 31, animasi
  25, Manajemen Bisnis 27 vs Bisnis 30 vs Administrasi Bisnis 29,
  Statistika 19 vs Sains Data 57, Pengelolaan Perkebunan Kopi 58.
  92 baris studi keagamaan Islam kosong menunggu keputusan apakah mau
  dimasukkan ke Filsafat (5) atau kelompok lain; tidak diputuskan di sini.
- Nama prodi dan nama PT di XLSX tidak bersih (sufiks kampus, varian
  ejaan syariah/mazhab, salah ketik seperti "Agribinis", "Teknika",
  "Enterpreneurship"). Nama output dipertahankan apa adanya supaya bisa
  ditelusur balik; pembersihan nama untuk tampilan adalah tahap terpisah.
- `kode_prodi` XLSX bukan kode SNPMB dan `npsn` hanya ada di lampiran
  catatan ini, bukan kolom output, sesuai format kolom yang diminta.

## Lampiran 1: NPSN dan nama PT di XLSX per PTN

| university_id | university_name (universities.csv) | nama_pt (XLSX) | npsn | baris output |
|---|---|---|---|---|

| 1 | Institut Seni Budaya Indonesia Aceh | Institut Seni Budaya Indonesia Aceh | 002011 | 9 |
| 2 | Institut Seni Budaya Indonesia Bandung | Institut Seni Budaya Indonesia Bandung | 002010 | 13 |
| 3 | Institut Seni Budaya Indonesia Tanah Papua | Institut Seni Budaya Indonesia Tanah Papua | 002012 | 5 |
| 4 | Institut Seni Indonesia Bali | Institut Seni Indonesia Bali | 002016 | 17 |
| 5 | Institut Seni Indonesia Padang Panjang | Institut Seni Indonesia Padang Panjang | 002009 | 22 |
| 6 | Institut Seni Indonesia Surakarta | Institut Seni Indonesia Surakarta | 002008 | 21 |
| 7 | Institut Seni Indonesia Yogyakarta | Institut Seni Indonesia Yogyakarta | 002005 | 26 |
| 8 | Institut Pertanian Bogor | Institut Pertanian Bogor | 002003 | 68 |
| 9 | Institut Teknologi Bacharuddin Jusuf Habibie | Institut Teknologi Bacharuddin Jusuf Habibie | 002015 | 18 |
| 10 | Institut Teknologi Bandung | Institut Teknologi Bandung | 002001 | 56 |
| 11 | Institut Teknologi Kalimantan | Institut Teknologi Kalimantan | 002013 | 22 |
| 12 | Institut Teknologi Sepuluh Nopember | Institut Teknologi Sepuluh Nopember | 002002 | 59 |
| 13 | Institut Teknologi Sumatera | Institut Teknologi Sumatera | 002014 | 41 |
| 14 | Universitas Pembangunan Nasional Veteran Jakarta | Universitas Pembangunan Nasional Veteran Jakarta | 001061 | 33 |
| 15 | Universitas Pembangunan Nasional Veteran Jawa Timur | Universitas Pembangunan Nasional Veteran Jawa Timur | 001059 | 30 |
| 16 | Universitas Pembangunan Nasional Veteran Yogyakarta | Universitas Pembangunan Nasional Veteran Yogyakarta | 001062 | 22 |
| 17 | Universitas Airlangga | Universitas Airlangga | 001004 | 77 |
| 18 | Universitas Andalas | Universitas Andalas | 001006 | 65 |
| 19 | Universitas Bangka Belitung | Universitas Bangka Belitung | 001049 | 33 |
| 20 | Universitas Bengkulu | Universitas Bengkulu | 001030 | 56 |
| 21 | Universitas Borneo Tarakan | Universitas Borneo Tarakan | 001050 | 30 |
| 22 | Universitas Brawijaya | Universitas Brawijaya | 001019 | 95 |
| 23 | Universitas Cenderawasih | Universitas Cenderawasih | 001018 | 62 |
| 24 | Universitas Diponegoro | Universitas Diponegoro | 001008 | 87 |
| 25 | Universitas Gadjah Mada | Universitas Gadjah Mada | 001001 | 107 |
| 26 | Universitas Haluoleo | Universitas Halu Oleo | 001029 | 89 |
| 27 | Universitas Hasanuddin | Universitas Hasanuddin | 001005 | 99 |
| 28 | Universitas Indonesia | Universitas Indonesia | 001002 | 89 |
| 29 | Universitas Jambi | Universitas Jambi | 001020 | 72 |
| 30 | Universitas Jember | Universitas Jember | 001025 | 76 |
| 31 | Universitas Jenderal Soedirman | Universitas Jenderal Soedirman | 001023 | 62 |
| 32 | Universitas Khairun | Universitas Khairun | 001044 | 43 |
| 33 | Universitas Lambung Mangkurat | Universitas Lambung Mangkurat | 001010 | 79 |
| 34 | Universitas Lampung | Universitas Lampung | 001026 | 84 |
| 35 | Universitas Malikussaleh | Universitas Malikussaleh | 001046 | 37 |
| 36 | Universitas Maritim Raja Ali Haji | Universitas Maritim Raja Ali Haji (UMRAH) | 001052 | 30 |
| 37 | Universitas Mataram | Universitas Mataram | 001016 | 47 |
| 38 | Universitas Mulawarman | Universitas Mulawarman | 001015 | 76 |
| 39 | Universitas Musamus Merauke | Universitas Musamus Merauke | 001051 | 32 |
| 40 | Universitas Negeri Gorontalo | Universitas Negeri Gorontalo | 001047 | 70 |
| 41 | Universitas Negeri Jakarta | Universitas Negeri Jakarta | 001037 | 79 |
| 42 | Universitas Negeri Makassar | Universitas Negeri Makassar | 001036 | 92 |
| 43 | Universitas Negeri Malang | Universitas Negeri Malang | 001033 | 95 |
| 44 | Universitas Negeri Manado | Universitas Negeri Manado | 001035 | 51 |
| 45 | Universitas Negeri Medan | Universitas Negeri Medan | 001040 | 64 |
| 46 | Universitas Negeri Padang | Universitas Negeri Padang | 001032 | 110 |
| 47 | Universitas Negeri Semarang | Universitas Negeri Semarang | 001041 | 81 |
| 48 | Universitas Negeri Surabaya | Universitas Negeri Surabaya | 001039 | 125 |
| 49 | Universitas Negeri Yogyakarta | Universitas Negeri Yogyakarta | 001038 | 85 |
| 50 | Universitas Nusa Cendana | Universitas Nusa Cendana | 001014 | 52 |
| 51 | Universitas Padjadjaran | Universitas Padjadjaran | 001007 | 82 |
| 52 | Universitas Palangka Raya | Universitas Palangka Raya | 001024 | 46 |
| 53 | Universitas Papua | Universitas Papua | 001045 | 54 |
| 54 | Universitas Pattimura | Universitas Pattimura | 001021 | 86 |
| 55 | Universitas Pendidikan Ganesha | Universitas Pendidikan Ganesha | 001048 | 56 |
| 56 | Universitas Pendidikan Indonesia | Universitas Pendidikan Indonesia | 001034 | 113 |
| 57 | Universitas Riau | Universitas Riau | 001017 | 70 |
| 58 | Universitas Sam Ratulangi | Universitas Sam Ratulangi | 001012 | 56 |
| 59 | Universitas Samudra | Universitas Samudra | 001053 | 32 |
| 60 | Universitas Sebelas Maret | Universitas Sebelas Maret | 001027 | 125 |
| 61 | Universitas Sembilan Belas November Kolaka | Universitas Sembilanbelas November Kolaka | 001055 | 30 |
| 62 | Universitas Siliwangi | Universitas Siliwangi | 001057 | 28 |
| 63 | Universitas Singaperbangsa Karawang | Universitas Singaperbangsa Karawang | 001063 | 36 |
| 64 | Universitas Sriwijaya | Universitas Sriwijaya | 001009 | 69 |
| 65 | Universitas Sulawesi Barat | Universitas Sulawesi Barat | 001054 | 45 |
| 66 | Universitas Sultan Ageng Tirtayasa | Universitas Sultan Ageng Tirtayasa | 001042 | 53 |
| 67 | Universitas Sumatera Utara | Universitas Sumatera Utara | 001003 | 83 |
| 68 | Universitas Syiah Kuala | Universitas Syiah Kuala | 001011 | 88 |
| 69 | Universitas Tadulako | Universitas Tadulako | 001028 | 70 |
| 70 | Universitas Tanjungpura | Universitas Tanjungpura | 001022 | 73 |
| 71 | Universitas Terbuka | Universitas Terbuka | 001031 | 39 |
| 72 | Universitas Teuku Umar | Universitas Teuku Umar | 001058 | 27 |
| 73 | Universitas Tidar | Universitas Tidar | 001056 | 30 |
| 74 | Universitas Timor | Universitas Timor | 001060 | 17 |
| 75 | Universitas Trunojoyo Madura | Universitas Trunodjoyo Madura | 001043 | 30 |
| 76 | Universitas Udayana | Universitas Udayana | 001013 | 65 |
| 77 | Politeknik Elektronika Negeri Surabaya | Politeknik Elektronika Negeri Surabaya | 005018 | 22 |
| 78 | Politeknik Manufaktur Bandung | Politeknik Manufaktur Bandung | 005001 | 16 |
| 79 | Politeknik Manufaktur Negeri Bangka Belitung | Politeknik Manufaktur Negeri Bangka Belitung | 005028 | 9 |
| 80 | Politeknik Maritim Negeri Indonesia | Politeknik Maritim Negeri Indonesia | 005034 | 7 |
| 81 | Politeknik Negeri Ambon | Politeknik Negeri Ambon | 005008 | 22 |
| 82 | Politeknik Negeri Bali | Politeknik Negeri Bali | 005010 | 28 |
| 83 | Politeknik Negeri Balikpapan | Politeknik Negeri Balikpapan | 005032 | 12 |
| 84 | Politeknik Negeri Bandung | Politeknik Negeri Bandung | 005004 | 37 |
| 85 | Politeknik Negeri Banjarmasin | Politeknik Negeri Banjarmasin | 005015 | 21 |
| 86 | Politeknik Negeri Banyuwangi | Politeknik Negeri Banyuwangi | 005035 | 19 |
| 87 | Politeknik Negeri Batam | Politeknik Negeri Batam | 005029 | 23 |
| 88 | Politeknik Negeri Bengkalis | Politeknik Negeri Bengkalis | 005031 | 18 |
| 89 | Politeknik Negeri Cilacap | Politeknik Negeri Cilacap | 005042 | 13 |
| 90 | Politeknik Negeri Fakfak | Politeknik Negeri Fakfak | 005037 | 8 |
| 91 | Politeknik Negeri Indramayu | Politeknik Negeri Indramayu | 005043 | 11 |
| 92 | Politeknik Negeri Jakarta | Politeknik Negeri Jakarta | 005002 | 36 |
| 93 | Politeknik Negeri Jember | Politeknik Negeri Jember | 005019 | 39 |
| 94 | Politeknik Negeri Ketapang | Politeknik Negeri Ketapang | 005041 | 9 |
| 95 | Politeknik Negeri Kupang | Politeknik Negeri Kupang | 005017 | 16 |
| 96 | Politeknik Negeri Lampung | Politeknik Negeri Lampung | 005007 | 35 |
| 97 | Politeknik Negeri Lhokseumawe | Politeknik Negeri Lhokseumawe | 005016 | 27 |
| 98 | Politeknik Negeri Madiun | Politeknik Negeri Madiun | 005036 | 15 |
| 99 | Politeknik Negeri Madura | Politeknik Negeri Madura | 005033 | 7 |
| 100 | Politeknik Negeri Malang | Politeknik Negeri Malang | 005023 | 41 |
| 101 | Politeknik Negeri Manado | Politeknik Negeri Manado | 005013 | 22 |
| 102 | Politeknik Negeri Medan | Politeknik Negeri Medan | 005003 | 26 |
| 103 | Politeknik Negeri Media Kreatif | Politeknik Negeri Media Kreatif | 005027 | 24 |
| 104 | Politeknik Negeri Nunukan | Politeknik Negeri Nunukan | 005044 | 4 |
| 105 | Politeknik Negeri Nusa Utara | Politeknik Negeri Nusa Utara | 005030 | 5 |
| 106 | Politeknik Negeri Padang | Politeknik Negeri Padang | 005009 | 33 |
| 107 | Politeknik Negeri Pontianak | Politeknik Negeri Pontianak | 005011 | 37 |
| 108 | Politeknik Negeri Samarinda | Politeknik Negeri Samarinda | 005026 | 29 |
| 109 | Politeknik Negeri Sambas | Politeknik Negeri Sambas | 005038 | 11 |
| 110 | Politeknik Negeri Semarang | Politeknik Negeri Semarang | 005005 | 26 |
| 111 | Politeknik Negeri Sriwijaya | Politeknik Negeri Sriwijaya | 005006 | 39 |
| 112 | Politeknik Negeri Subang | Politeknik Negeri Subang | 005040 | 7 |
| 113 | Politeknik Negeri Tanah Laut | Politeknik Negeri Tanah Laut | 005039 | 10 |
| 114 | Politeknik Negeri Ujung Pandang | Politeknik Negeri Ujung Pandang | 005012 | 40 |
| 115 | Politeknik Perikanan Negeri Tual | Politeknik Perikanan Negeri Tual | 005022 | 10 |
| 116 | Politeknik Perkapalan Negeri Surabaya | Politeknik Perkapalan Negeri Surabaya | 005014 | 16 |
| 117 | Politeknik Pertanian Negeri Kupang | Politeknik Pertanian Negeri Kupang | 005021 | 15 |
| 118 | Politeknik Pertanian Negeri Pangkajene Kepulauan | Politeknik Pertanian Negeri Pangkajene Kepulauan | 005020 | 20 |
| 119 | Politeknik Pertanian Negeri Payakumbuh | Politeknik Pertanian Negeri Payakumbuh | 005025 | 17 |
| 120 | Politeknik Pertanian Negeri Samarinda | Politeknik Pertanian Negeri Samarinda | 005024 | 14 |
| 121 | Universitas Islam Negeri Alauddin Makassar | Universitas Islam Negeri Alauddin Makassar | 201006 | 59 |
| 122 | Universitas Islam Negeri Antasari Banjarmasin | Universitas Islam Negeri Antasari Banjarmasin | 201017 | 33 |
| 123 | Universitas Islam Negeri Ar-Raniry Banda Aceh | Universitas Islam Negeri Ar-Raniry Banda Aceh | 201011 | 48 |
| 124 | Universitas Islam Negeri Datokarama Palu | Universitas Islam Negeri Datokarama Palu | 201025 | 28 |
| 125 | Universitas Islam Negeri Imam Bonjol Padang | Universitas Islam Negeri Imam Bonjol Padang | 201013 | 36 |
| 126 | Universitas Islam Negeri Syarif Hidayatullah Jakarta | Universitas Islam Negeri Syarif Hidayatullah | 201001 | 60 |
| 127 | Universitas Islam Negeri K.H. Abdurrahman Wahid Pekalongan | Universitas Islam Negeri K.H. Abdurrahman Wahid Pekalongan | 201028 | 26 |
| 128 | Universitas Islam Negeri Mahmud Yunus Batusangkar | Universitas Islam Negeri Mahmud Yunus Batusangkar | 201026 | 32 |
| 129 | Universitas Islam Negeri Maulana Malik Ibrahim Malang | Universitas Islam Negeri Maulana Malik Ibrahim | 201003 | 35 |
| 130 | Universitas Islam Negeri Mataram | Universitas Islam Negeri Mataram | 201015 | 28 |
| 131 | Universitas Islam Negeri Profesor Kiai Haji Saifuddin Zuhri Purwokerto | Universitas Islam Negeri Profesor Kiai Haji Saifuddin Zuhri Purwokerto | 201020 | 27 |
| 132 | Universitas Islam Negeri Raden Fatah Palembang | Universitas Islam Negeri Raden Fatah Palembang | 201009 | 39 |
| 133 | Universitas Islam Negeri Raden Intan Lampung | Universitas Islam Negeri Raden Intan Lampung | 201014 | 36 |
| 134 | Universitas Islam Negeri Raden Mas Said Surakarta | Universitas Islam Negeri Raden Mas Said Surakarta | 201021 | 37 |
| 135 | Universitas Islam Negeri Salatiga | Universitas Islam Negeri Salatiga | 201030 | 29 |
| 136 | Universitas Islam Negeri Sjech M. Djamil Djambek Bukittinggi | Universitas Islam Negeri Sjech M. Djamil Djambek Bukittinggi | 201027 | 27 |
| 137 | Universitas Islam Negeri Sultan Aji Muhammad Idris Samarinda | Universitas Islam Negeri Sultan Aji Muhammad Idris Samarinda | 201022 | 21 |
| 138 | Universitas Islam Negeri Sultan Maulana Hasanuddin Banten | Universitas Islam Negeri Sultan Maulana Hasanuddin Banten | 201012 | 29 |
| 139 | Universitas Islam Negeri Sultan Syarif Kasim Riau | Universitas Islam Negeri Sultan Syarif Kasim Riau | 201005 | 46 |
| 140 | Universitas Islam Negeri Sulthan Thaha Saifuddin Jambi | Universitas Islam Negeri Sulthan Thaha Saifuddin Jambi | 201016 | 43 |
| 141 | Universitas Islam Negeri Sumatera Utara | Universitas Islam Negeri Sumatera Utara Medan | 201008 | 45 |
| 142 | Universitas Islam Negeri Sunan Ampel Surabaya | Universitas Islam Negeri Sunan Ampel | 201007 | 51 |
| 143 | Universitas Islam Negeri Sunan Gunung Djati Bandung | Universitas Islam Negeri Sunan Gunung Djati | 201004 | 50 |
| 144 | Universitas Islam Negeri Sunan Kalijaga Yogyakarta | Universitas Islam Negeri Sunan Kalijaga | 201002 | 45 |
| 145 | Universitas Islam Negeri Syekh Ali Hasan Ahmad Addary Padangsidimpuan | Universitas Islam Negeri Syekh Ali Hasan Ahmad Addary Padangsidimpuan | 201029 | 28 |
| 146 | Universitas Islam Negeri Walisongo Semarang | Universitas Islam Negeri Walisongo Semarang | 201010 | 44 |
| 147 | Universitas Islam Negeri Sultanah Nahrasiyah Lhokseumawe | Universitas Islam Negeri Sultanah Nahrasiyah Lhokseumawe | 201037 | 21 |
| 148 | Universitas Islam Negeri Fatmawati Sukarno Bengkulu | Universitas Islam Negeri Fatmawati Sukarno Bengkulu | 201024 | 25 |
| 149 | Universitas Islam Negeri Jurai Siwo Lampung | Universitas Islam Negeri Jurai Siwo Lampung | 201033 | 22 |
| 150 | Universitas Islam Negeri Siber Syekh Nurjati Cirebon | Universitas Islam Negeri Siber Syekh Nurjati Cirebon | 201031 | 37 |
| 151 | Universitas Islam Negeri Sunan Kudus | Universitas Islam Negeri Sunan Kudus | 201040 | 26 |
| 152 | Universitas Islam Negeri Kiai Haji Achmad Siddiq Jember | Universitas Islam Negeri Kiai Haji Achmad Siddiq Jember | 201023 | 29 |
| 153 | Universitas Islam Negeri Madura | Universitas Islam Negeri Madura | 201036 | 22 |
| 154 | Universitas Islam Negeri Syekh Wasil Kediri | Universitas Islam Negeri Syekh Wasil Kediri | 201035 | 26 |
| 155 | Universitas Islam Negeri Sayyid Ali Rahmatullah Tulungagung | Universitas Islam Negeri Sayyid Ali Rahmatullah Tulungagung | 201019 | 36 |
| 156 | Universitas Islam Negeri Kiai Ageng Muhammad Besari Ponorogo | Universitas Islam Negeri Kiai Ageng Muhammad Besari Ponorogo | 201032 | 23 |
| 157 | Universitas Islam Negeri Palangka Raya | Universitas Islam Negeri Palangka Raya | 201034 | 20 |
| 158 | Universitas Islam Negeri Abdul Muthalib Sangadji Ambon | Universitas Islam Negeri Abdul Muthalib Sangadji Ambon | 201038 | 28 |
| 159 | Universitas Islam Negeri Palopo | Universitas Islam Negeri Palopo | 201039 | 19 |

## Lampiran 2: PT negeri di XLSX di luar daftar 159 (tidak dimasukkan)

Negeri: 7 nama PT, 23 baris semua jenjang: Akademi Komunitas Negeri Aceh Barat (3); Akademi Komunitas Negeri Pacitan (3); Akademi Komunitas Negeri Putra Sang Fajar Blitar (4); Akademi Komunitas Negeri Rejang Lebong (3); Akademi Komunitas Negeri Seni dan Budaya Yogyakarta (3); Institut Seni Budaya Indonesia Kalimantan Timur (4); Institut Seni Budaya Indonesia Sulawesi Selatan (3).

PTA Negeri: 48 nama PT, 672 baris semua jenjang: IAIN Bukittinggi (5); IAIN Kendari (27); IAIN Langsa (26); IAIN Manado (21); IAIN Pontianak (25); IAIN Sultan Amai Gorontalo (29); IAIN Sumatera Utara (5); IAIN Surakarta (5); IAIN Ternate (23); Institut Agama Hindu Negeri Gde Pudja Mataram (15); Institut Agama Hindu Negeri Mpu Kuturan (18); Institut Agama Hindu Negeri Tampung Penyang Palangka Raya (14); Institut Agama Islam Negeri Bone (22); Institut Agama Islam Negeri Curup (27); Institut Agama Islam Negeri Datuk Laksemana Bengkalis (15); Institut Agama Islam Negeri Fattahul Muluk Papua (14); Institut Agama Islam Negeri Kerinci (27); Institut Agama Islam Negeri Madura (1); Institut Agama Islam Negeri ParePare (34); Institut Agama Islam Negeri Sorong (12); Institut Agama Islam Negeri Syaikh Abdurrahman Siddik Bangka Belitung (16); Institut Agama Islam Negeri Takengon (23); Institut Agama Kristen Negeri Ambon (21); Institut Agama Kristen Negeri Kupang (16); Institut Agama Kristen Negeri Manado (19); Institut Agama Kristen Negeri Palangka Raya (16); Institut Agama Kristen Negeri Tarutung (19); Institut Agama Kristen Negeri Toraja (14); STAIN Malikussaleh (8); STAIN Teungku Dirundeng Meulaboh (15); STAIN Zawiyah Cot Kala Langsa (8); Sekolah Tinggi Agama Buddha Negeri Raden Wijaya (8); Sekolah Tinggi Agama Buddha Negeri Sriwijaya Tangerang (8); Sekolah Tinggi Agama Hindu Bhatara Guru Kendari Sulawesi Tenggara (2); Sekolah Tinggi Agama Hindu Dharma Nusantara Jakarta (2); Sekolah Tinggi Agama Hindu Dharma Sentana Sulawesi Tengah (4); Sekolah Tinggi Agama Hindu Lampung (2); Sekolah Tinggi Agama Hindu Negeri Jawa Dwipa Klaten Jawa Tengah (8); Sekolah Tinggi Agama Hindu Shantika Dharma Malang (1); Sekolah Tinggi Agama Islam Negeri Majene (12); Sekolah Tinggi Agama Islam Negeri Mandailing Natal (20); Sekolah Tinggi Agama Islam Negeri Sultan Abdurrahman Kepulauan Riau (12); Sekolah Tinggi Agama Katolik Negeri Pontianak (5); Sekolah Tinggi Agama Khonghucu Indonesia Negeri Bangka Belitung (2); Sekolah Tinggi Agama Kristen Negeri Mesias Sorong (4); Sekolah Tinggi Agama Kristen Protestan Negeri (STAKPN) Sentani (7); Universitas Hindu Negeri I Gusti Bagus Sugriwa Denpasar (25); Universitas Islam Internasional Indonesia (10).


## Lampiran 3: baris output per kelompok prodi

| program_group_id | program_group_name | baris |
|---|---|---|
| 1 | Seni | 81 |
| 2 | Sejarah | 50 |
| 3 | Linguistik | 43 |
| 4 | Susastra atau Sastra | 131 |
| 5 | Filsafat | 43 |
| 6 | Sosial | 194 |
| 7 | Ekonomi | 225 |
| 8 | Pertahanan | 0 |
| 9 | Psikologi | 57 |
| 10 | Kimia | 75 |
| 11 | Ilmu atau Sains Kebumian | 47 |
| 12 | Ilmu atau Sains Kelautan | 50 |
| 13 | Biologi | 73 |
| 14 | Biofisika | 0 |
| 15 | Fisika | 62 |
| 16 | Astronomi | 7 |
| 17 | Komputer | 282 |
| 18 | Logika | 0 |
| 19 | Matematika | 125 |
| 20 | Ilmu dan Sains Pertanian | 257 |
| 21 | Peternakan | 76 |
| 22 | Ilmu atau Sains Perikanan | 136 |
| 23 | Arsitektur | 78 |
| 24 | Perencanaan Wilayah | 31 |
| 25 | Desain | 74 |
| 26 | Ilmu atau Sains Akuntansi | 224 |
| 27 | Ilmu atau Sains Manajemen | 203 |
| 28 | Logistik | 12 |
| 29 | Administrasi Bisnis | 67 |
| 30 | Bisnis | 61 |
| 31 | Ilmu atau Sains Komunikasi | 146 |
| 32 | Pendidikan | 1419 |
| 33 | Teknik atau rekayasa | 861 |
| 34 | Ilmu atau Sains Lingkungan | 58 |
| 35 | Kehutanan | 41 |
| 36 | Ilmu atau Sains Kedokteran | 125 |
| 37 | Ilmu atau Sains Kedokteran Gigi | 43 |
| 38 | Ilmu atau Sains Veteriner | 36 |
| 39 | Ilmu Farmasi | 78 |
| 40 | Ilmu atau Sains Gizi | 43 |
| 41 | Kesehatan Masyarakat | 46 |
| 42 | Kebidanan | 30 |
| 43 | Keperawatan | 96 |
| 44 | Kesehatan | 21 |
| 45 | Ilmu atau Sains Informasi | 54 |
| 46 | Hukum | 221 |
| 47 | Ilmu atau Sains Militer | 0 |
| 48 | Urusan Publik | 78 |
| 49 | Ilmu atau Sains Keolahragaan | 25 |
| 50 | Pariwisata | 95 |
| 51 | Transportasi | 12 |
| 52 | Bioteknologi, Biokewirausahaan, Bioinformatika | 17 |
| 53 | Geografi, Geografi Lingkungan, Sains Informasi Geografi | 36 |
| 54 | Informatika Medis atau Informatika Kesehatan | 3 |
| 55 | Konservasi Biologi, Konservasi Hewan Liar, Konservasi Hewan Liar dan Hutan, Konservasi Hutan, Konservasi Sumber Daya Alam | 5 |
| 56 | Teknologi Pangan, Teknologi Hasil Pertanian/Peternakan/Perikanan | 123 |
| 57 | Sains Data | 20 |
| 58 | Sains Perkopian | 3 |
| 59 | Studi Humanitas | 1 |
| (kosong) | tidak terpetakan | 108 |
