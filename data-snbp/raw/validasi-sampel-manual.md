# Validasi sampel manual riwayat SNBP 2021–2026

Dicek 27 Desember 2026 malam WIB (halaman ter-crawl 23.44–23.46 WIB) terhadap halaman publik penyalin dan paparan resmi lokal. Database `~/workspace/snbp/data/snbp.db` dibaca read-only dan tidak diubah.

## Metode dan batas

- Sampel berstrata **32 prodi, 149 baris prodi-tahun** dari `program_offerings` (26.612 baris): akademik besar/kecil, vokasi, PTKIN, ketat/longgar, plus anomali `accepted > capacity` besar, `accepted = 0`, `applicants = 0`, baris cekdaya-only (capacity kosong 2026), dan baris junio-only 2025 (UT).
- Satu halaman publik per prodi, total **32 request** (sofyan 11, junio 13, cekdayatampung 8), sekuensial. URL sofyan/cekdayatampung adalah `source_url` di CSV mentah; URL junio adalah pola halaman prodi `/data-metodologi/prodi/<kode>` dari `riwayat-junio-notes.md` (CSV junio menyimpan URL halaman daftar).
- Robots dihormati sesuai notes pengambilan hari yang sama: API `/be/` sofyan dan `/api/` junio yang di-disallow **tidak dipakai**; yang dibuka hanya halaman prodi publik. Tanpa login/bypass.
- Format angka di tabel: `daya tampung/peminat/diterima`. `—` = kosong/tidak tercantum di DB.
- Batas tampilan sumber (bukan ketidakcocokan): sofyan tidak menampilkan peminat/diterima 2026 (`belum ada`); cekdayatampung tidak pernah menampilkan diterima dan tidak menampilkan peminat 2026. Sel yang tidak ditampilkan ditandai `parsial` dan tidak dihitung sebagai terverifikasi dari halaman itu. Dari 149×3=447 sel sampel, **386 sel ditampilkan dan dicek** (daya tampung 149, peminat 130, diterima 107); 61 sel tidak ditampilkan sumber terpilih (peminat 19, diterima 42).
- Tahun yang absen di DB juga absen di halaman untuk prodi sampel yang riwayatnya berlubang (mis. Ilmu Keolahragaan Cenderawasih tanpa 2022; Nutrisi Pakan Ternak Univ. Papua dan Peternakan PSDKU Pattimura tanpa 2025).

## Hasil ringkas

- **Sampel penyalin: 32/32 prodi cocok, 149/149 baris prodi-tahun cocok pada semua sel yang ditampilkan, 386/386 sel cocok. Tidak ditemukan ketidakcocokan angka.**
- Anomali terkonfirmasi apa adanya di halaman sumber, bukan salah salin DB: mis. Sistem Informasi UIN Raden Intan Lampung 2023 `12/119/109`, Manajemen Univ. Sulawesi Barat 2021 `40/308/160`, Farmasi USN Kolaka 2023 `18/82/65`, Teknik Produksi Migas Polnam 2022 `8/39/34`; `applicants=0/accepted=0` mis. Senjata Tradisional Keris ISI Surakarta 2023 `6/0/0` dan Peternakan PSDKU Pattimura 2021/2023/2024.
- **20 prodi terlaris 2026 vs paparan resmi: 20/20 cocok** untuk peminat (`Pendaftar` di paparan) dan diterima. Daya tampung tidak tercantum di paparan, jadi tidak terverifikasi dari PDF itu.
- Catatan provenance kecil: baris junio-only Sistem Informasi (UT Bogor) 2025 di halaman junio menautkan sumber `www.ut.ac.id`, bukan `www.snpmb.id` seperti baris lain; angkanya cocok dengan DB.
- Ini validasi DB terhadap halaman penyalin + paparan resmi untuk 20 terlaris. Ini **bukan** verifikasi terhadap SNPMB langsung untuk seluruh riwayat (halaman daya tampung resmi sudah tidak tersedia menurut laporan riwayat), dan sel `parsial` di atas belum terverifikasi dari halaman terpilih.

## Tabel sampel per prodi-tahun

| Kode | Prodi — PTN (jenjang) | Strata | Sumber cek (bukti URL) | Tahun | DB daya/peminat/diterima | Hasil vs halaman |
|---|---|---|---|---|---|---|
| 13211001 | Pendidikan Dokter — Universitas Indonesia (S1) | akademik besar ketat | [sofyan](https://snbp.sofyanbimbel.com/daya-tampung/universitas-indonesia/pendidikan-dokter-s1) | 2021 | 36/1.189/36 | Cocok |
|  |  |  |  | 2022 | 36/1.242/36 | Cocok |
|  |  |  |  | 2023 | 50/1.854/50 | Cocok |
|  |  |  |  | 2024 | 55/1.720/55 | Cocok |
|  |  |  |  | 2025 | 60/2.056/60 | Cocok |
|  |  |  |  | 2026 | 60/1.943/60 | Cocok (parsial: peminat/diterima 2026 tidak ditampilkan sofyan) |
| 13611006 | Kedokteran — Universitas Gadjah Mada (S1) | akademik besar ketat | [junio](https://snbp.junio.id/data-metodologi/prodi/13611006) | 2021 | 44/1.588/44 | Cocok |
|  |  |  |  | 2022 | 53/1.704/53 | Cocok |
|  |  |  |  | 2023 | 54/2.193/54 | Cocok |
|  |  |  |  | 2024 | 54/2.159/54 | Cocok |
|  |  |  |  | 2025 | 53/1.979/53 | Cocok |
|  |  |  |  | 2026 | 53/1.899/53 | Cocok |
| 13321021 | Sekolah Teknik Elektro Dan Informatika - Komputasi (Stei-K) — Institut Teknologi Bandung (S1) | akademik besar ketat | [cekdayatampung](https://cekdayatampung.my.id/ptn/institut-teknologi-bandung/sekolah-teknik-elektro-dan-informatika-komputasi-stei-k-s1/) | 2022 | 100/1.487/110 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2023 | 112/2.574/133 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2024 | 118/2.402/126 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2025 | 90/2.381/90 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2026 | 45/1.847/52 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung; peminat 2026 tidak ditampilkan) |
| 13532098 | Keperawatan Anestesiologi — Universitas Sebelas Maret (D4) | akademik besar sangat ketat D4 | [sofyan](https://snbp.sofyanbimbel.com/daya-tampung/universitas-sebelas-maret/keperawatan-anestesiologi-d4) | 2024 | 12/812/12 | Cocok |
|  |  |  |  | 2025 | 12/1.279/12 | Cocok |
|  |  |  |  | 2026 | 15/—/— | Cocok (parsial: peminat/diterima 2026 `belum ada`, sama-sama kosong) |
| 11711052 | Pgsd — Universitas Sriwijaya (S1) | akademik ketat | [junio](https://snbp.junio.id/data-metodologi/prodi/11711052) | 2021 | 16/1.365/16 | Cocok |
|  |  |  |  | 2022 | 20/1.231/22 | Cocok |
|  |  |  |  | 2023 | 20/1.610/22 | Cocok |
|  |  |  |  | 2024 | 22/1.664/23 | Cocok |
|  |  |  |  | 2025 | 24/1.744/24 | Cocok |
|  |  |  |  | 2026 | 26/—/— | Cocok |
| 13411001 | Agribisnis — Institut Pertanian Bogor (S1) | akademik besar menengah | [cekdayatampung](https://cekdayatampung.my.id/ptn/institut-pertanian-bogor/agribisnis-s1/) | 2021 | 54/833/56 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2022 | 54/780/69 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2023 | 53/804/58 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2024 | 72/776/79 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2025 | 72/892/82 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2026 | 60/—/— | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
| 11221058 | Statistika — Universitas Negeri Medan (S1) | akademik menengah | [sofyan](https://snbp.sofyanbimbel.com/daya-tampung/universitas-negeri-medan/statistika-s1) | 2023 | 26/198/26 | Cocok |
|  |  |  |  | 2024 | 35/308/35 | Cocok |
|  |  |  |  | 2025 | 44/330/44 | Cocok |
|  |  |  |  | 2026 | 41/—/— | Cocok (parsial: peminat/diterima 2026 `belum ada`, sama-sama kosong) |
| 19211049 | Teknologi Hasil Hutan — Universitas Papua (S1) | akademik longgar ekstrem | [junio](https://snbp.junio.id/data-metodologi/prodi/19211049) | 2025 | 36/1/1 | Cocok |
|  |  |  |  | 2026 | 18/—/— | Cocok |
| 19111021 | Ilmu Keolahragaan — Universitas Cenderawasih (S1) | akademik longgar | [cekdayatampung](https://cekdayatampung.my.id/ptn/universitas-cenderawasih/ilmu-keolahragaan-s1/) | 2021 | 60/6/5 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2023 | 50/1/1 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2024 | 50/1/0 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2025 | 50/2/2 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2026 | 37/—/— | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
| 11151003 | Seni Teater — Isbi Aceh (S1) | akademik kecil accepted=0 | [sofyan](https://snbp.sofyanbimbel.com/daya-tampung/isbi-aceh/seni-teater-s1) | 2021 | 8/1/0 | Cocok |
|  |  |  |  | 2022 | 9/1/1 | Cocok |
|  |  |  |  | 2023 | 9/5/4 | Cocok |
|  |  |  |  | 2024 | 14/1/1 | Cocok |
|  |  |  |  | 2025 | 14/5/5 | Cocok |
|  |  |  |  | 2026 | 15/—/— | Cocok (parsial: peminat/diterima 2026 `belum ada`, sama-sama kosong) |
| 13542012 | Senjata Tradisional Keris — Isi Surakarta (D4) | akademik kecil applicants=0/accepted=0 | [junio](https://snbp.junio.id/data-metodologi/prodi/13542012) | 2021 | 6/3/0 | Cocok |
|  |  |  |  | 2022 | 6/1/1 | Cocok |
|  |  |  |  | 2023 | 6/0/0 | Cocok |
|  |  |  |  | 2024 | 8/2/2 | Cocok |
|  |  |  |  | 2025 | 8/3/3 | Cocok |
|  |  |  |  | 2026 | 10/—/— | Cocok |
| 17531014 | Farmasi — Universitas Sembilan Belas November Kolaka (S1) | akademik kecil accepted>>capacity | [sofyan](https://snbp.sofyanbimbel.com/daya-tampung/universitas-sembilan-belas-november-kolaka/farmasi-s1) | 2021 | 30/44/38 | Cocok |
|  |  |  |  | 2022 | 30/48/30 | Cocok |
|  |  |  |  | 2023 | 18/82/65 | Cocok |
|  |  |  |  | 2024 | 25/97/25 | Cocok |
|  |  |  |  | 2025 | 27/92/27 | Cocok |
|  |  |  |  | 2026 | 28/—/— | Cocok (parsial: peminat/diterima 2026 `belum ada`, sama-sama kosong) |
| 17411019 | Manajemen — Universitas Sulawesi Barat (S1) | akademik accepted>>capacity | [junio](https://snbp.junio.id/data-metodologi/prodi/17411019) | 2021 | 40/308/160 | Cocok |
|  |  |  |  | 2022 | 63/476/187 | Cocok |
|  |  |  |  | 2023 | 56/479/140 | Cocok |
|  |  |  |  | 2024 | 80/410/80 | Cocok |
|  |  |  |  | 2025 | 74/355/74 | Cocok |
|  |  |  |  | 2026 | 98/—/— | Cocok |
| 11931002 | Sistem Informasi — Uin Raden Intan Lampung (S1) | PTKIN anomali accepted>>capacity ekstrem | [sofyan](https://snbp.sofyanbimbel.com/daya-tampung/uin-raden-intan-lampung/sistem-informasi-s1) | 2023 | 12/119/109 | Cocok |
|  |  |  |  | 2024 | 20/148/47 | Cocok |
|  |  |  |  | 2025 | 45/114/50 | Cocok |
|  |  |  |  | 2026 | 60/—/— | Cocok (parsial: peminat/diterima 2026 `belum ada`, sama-sama kosong) |
| 24212008 | Teknik Informatika — Politeknik Negeri Jakarta (D4) | vokasi besar ketat D4 | [junio](https://snbp.junio.id/data-metodologi/prodi/24212008) | 2021 | 18/657/18 | Cocok |
|  |  |  |  | 2022 | 24/526/24 | Cocok |
|  |  |  |  | 2023 | 24/829/24 | Cocok |
|  |  |  |  | 2024 | 36/1.076/36 | Cocok |
|  |  |  |  | 2025 | 27/1.008/27 | Cocok |
|  |  |  |  | 2026 | 18/527/18 | Cocok |
| 24313025 | Teknik Informatika — Politeknik Negeri Bandung (D3) | vokasi ketat D3 accepted>capacity 2026 | [sofyan](https://snbp.sofyanbimbel.com/daya-tampung/politeknik-negeri-bandung/teknik-informatika-d3) | 2023 | 24/408/24 | Cocok |
|  |  |  |  | 2024 | 20/469/20 | Cocok |
|  |  |  |  | 2025 | 13/335/13 | Cocok |
|  |  |  |  | 2026 | 13/474/26 | Cocok (parsial: peminat/diterima 2026 tidak ditampilkan sofyan) |
| 24823012 | Teknologi Multimedia Broadcasting (Kampus Kab Lamongan) — Politeknik Elektronika Negeri Surabaya (Pens) (D3) | vokasi longgar D3 | [cekdayatampung](https://cekdayatampung.my.id/ptn/politeknik-elektronika-negeri-surabaya-pens/teknologi-multimedia-broadcasting-kampus-kab-lamongan-d3/) | 2023 | 11/8/4 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2024 | 9/18/9 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2025 | 9/12/8 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2026 | 13/—/— | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
| 22913023 | Hortikultura — Politeknik Negeri Lampung (D3) | vokasi longgar D3 | [junio](https://snbp.junio.id/data-metodologi/prodi/22913023) | 2023 | 42/10/4 | Cocok |
|  |  |  |  | 2024 | 42/4/2 | Cocok |
|  |  |  |  | 2025 | 42/2/1 | Cocok |
|  |  |  |  | 2026 | 42/—/— | Cocok |
| 28312013 | Akuntansi Sektor Publik — Politeknik Negeri Ambon (D4) | vokasi timur longgar D4 | [cekdayatampung](https://cekdayatampung.my.id/ptn/politeknik-negeri-ambon/akuntansi-sektor-publik-d4/) | 2023 | 20/7/5 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2024 | 50/8/7 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2025 | 36/1/1 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2026 | 36/—/— | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
| 28312004 | Teknik Produksi Migas — Politeknik Negeri Ambon (D4) | vokasi anomali accepted>>capacity | [sofyan](https://snbp.sofyanbimbel.com/daya-tampung/politeknik-negeri-ambon/teknik-produksi-migas-d4) | 2021 | 23/40/23 | Cocok |
|  |  |  |  | 2022 | 8/39/34 | Cocok |
|  |  |  |  | 2023 | 20/56/20 | Cocok |
|  |  |  |  | 2024 | 20/37/20 | Cocok |
|  |  |  |  | 2025 | 18/26/14 | Cocok |
|  |  |  |  | 2026 | 18/—/— | Cocok (parsial: peminat/diterima 2026 `belum ada`, sama-sama kosong) |
| 25632002 | Akuntansi Perpajakan — Politeknik Negeri Balikpapan (D4) | vokasi anomali accepted>>capacity | [junio](https://snbp.junio.id/data-metodologi/prodi/25632002) | 2021 | 32/132/42 | Cocok |
|  |  |  |  | 2022 | 16/80/16 | Cocok |
|  |  |  |  | 2023 | 23/128/23 | Cocok |
|  |  |  |  | 2024 | 20/131/70 | Cocok |
|  |  |  |  | 2025 | 31/144/31 | Cocok |
|  |  |  |  | 2026 | 48/—/— | Cocok |
| 24213036 | Akuntansi — Politeknik Negeri Jakarta (D3) | vokasi D3 riwayat mulai 2023 | [cekdayatampung](https://cekdayatampung.my.id/ptn/politeknik-negeri-jakarta/akuntansi-d3/) | 2023 | 24/176/24 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2024 | 24/186/24 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2025 | 18/281/18 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2026 | 12/—/— | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
| 13221009 | Farmasi — Uin Jakarta (S1) | PTKIN ketat | [sofyan](https://snbp.sofyanbimbel.com/daya-tampung/uin-jakarta/farmasi-s1) | 2021 | 32/803/32 | Cocok |
|  |  |  |  | 2022 | 33/811/33 | Cocok |
|  |  |  |  | 2023 | 33/869/33 | Cocok |
|  |  |  |  | 2024 | 30/1.016/30 | Cocok |
|  |  |  |  | 2025 | 31/891/31 | Cocok |
|  |  |  |  | 2026 | 31/—/— | Cocok (parsial: peminat/diterima 2026 `belum ada`, sama-sama kosong) |
| 11321010 | Gizi — Uin Sultan Syarif Kasim (S1) | PTKIN ketat | [junio](https://snbp.junio.id/data-metodologi/prodi/11321010) | 2021 | 12/189/12 | Cocok |
|  |  |  |  | 2022 | 6/203/6 | Cocok |
|  |  |  |  | 2023 | 4/313/6 | Cocok |
|  |  |  |  | 2024 | 10/278/10 | Cocok |
|  |  |  |  | 2025 | 11/321/11 | Cocok |
|  |  |  |  | 2026 | 12/—/— | Cocok |
| 11931004 | Kimia — Uin Raden Intan Lampung (S1) | PTKIN longgar | [cekdayatampung](https://cekdayatampung.my.id/ptn/uin-raden-intan-lampung/kimia-s1/) | 2025 | 100/11/7 | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
|  |  |  |  | 2026 | 80/—/— | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
| 15321001 | Teknologi Informasi — Uin Antasari Banjarmasin (S1) | PTKIN kecil | [sofyan](https://snbp.sofyanbimbel.com/daya-tampung/uin-antasari-banjarmasin/teknologi-informasi-s1) | 2023 | 12/85/12 | Cocok |
|  |  |  |  | 2024 | 18/91/18 | Cocok |
|  |  |  |  | 2025 | 36/134/36 | Cocok |
|  |  |  |  | 2026 | 36/—/— | Cocok (parsial: peminat/diterima 2026 `belum ada`, sama-sama kosong) |
| 11941003 | Sistem Informasi — Uin Mahmud Yunus Batusangkar (S1) | PTKIN terkecil 1 prodi | [junio](https://snbp.junio.id/data-metodologi/prodi/11941003) | 2024 | 36/56/39 | Cocok |
|  |  |  |  | 2025 | 45/53/17 | Cocok |
|  |  |  |  | 2026 | 54/—/— | Cocok |
| 19211021 | Nutrisi Dan Teknologi Pakan Ternak — Universitas Papua (S1) | anomali applicants=0/accepted=0 | [sofyan](https://snbp.sofyanbimbel.com/daya-tampung/universitas-papua/nutrisi-dan-teknologi-pakan-ternak-s1) | 2021 | 12/1/0 | Cocok |
|  |  |  |  | 2022 | 18/1/1 | Cocok |
|  |  |  |  | 2023 | 36/1/1 | Cocok |
|  |  |  |  | 2024 | 36/0/0 | Cocok |
|  |  |  |  | 2026 | 18/—/— | Cocok (parsial: peminat/diterima 2026 `belum ada`, sama-sama kosong) |
| 18111031 | Peternakan (Psdku Kab. Mbd) — Universitas Pattimura (S1) | anomali applicants=0 PSDKU | [junio](https://snbp.junio.id/data-metodologi/prodi/18111031) | 2021 | 10/0/0 | Cocok |
|  |  |  |  | 2022 | 8/1/0 | Cocok |
|  |  |  |  | 2023 | 5/0/0 | Cocok |
|  |  |  |  | 2024 | 6/0/0 | Cocok |
|  |  |  |  | 2026 | 9/—/— | Cocok |
| 18211021 | Ilmu Tanah — Universitas Khairun (S1) | anomali accepted=0 applicants>0 | [junio](https://snbp.junio.id/data-metodologi/prodi/18211021) | 2021 | 15/7/0 | Cocok |
|  |  |  |  | 2022 | 18/6/2 | Cocok |
|  |  |  |  | 2023 | 18/8/2 | Cocok |
|  |  |  |  | 2024 | 18/4/1 | Cocok |
|  |  |  |  | 2025 | 15/12/7 | Cocok |
|  |  |  |  | 2026 | 15/—/— | Cocok |
| 11421103 | Kedokteran Gigi — Universitas Negeri Padang (S1) | cekdaya-only capacity kosong 2026 | [cekdayatampung](https://cekdayatampung.my.id/ptn/universitas-negeri-padang/kedokteran-gigi-s1/) | 2026 | —/—/— | Cocok (parsial: diterima tidak ditampilkan cekdayatampung) |
| 13291028 | Sistem Informasi (Ut Bogor) — Universitas Terbuka (S1) | junio-only 2025 UT | [junio](https://snbp.junio.id/data-metodologi/prodi/13291028) | 2025 | 25/312/25 | Cocok |
|  |  |  |  | 2026 | 37/—/— | Cocok |

## 20 prodi terlaris 2026 vs paparan resmi

Sumber resmi lokal: `raw/paparan-hasil-snbp-2026.pdf`, halaman 15 (`10 Prodi di PTN Akademik Dengan Pendaftar Terbanyak`) dan halaman 16 (`10 Prodi di PTN Vokasi Dengan Pendaftar Terbanyak`). Urutan di bawah mengikuti paparan (akademik 1–10 lalu vokasi 1–10), yang sama dengan urutan `applicants` menurun di DB. Paparan hanya memuat pendaftar dan diterima, tanpa daya tampung dan tanpa kode prodi; pemadanan lewat nama prodi + PTN.

| # | Kode DB | Prodi — PTN (jenjang) | DB daya tampung 2026 | DB peminat/diterima 2026 | Paparan pendaftar/diterima | Hasil |
|---|---|---|---|---|---|---|
| Akademik 1 | 13321002 | Fakultas Teknik Pertambangan Dan Perminyakan (Fttm) — Institut Teknologi Bandung (S1) | 80 | 2.022/95 | 2.022/95 | Cocok |
| Akademik 2 | 13211001 | Pendidikan Dokter — Universitas Indonesia (S1) | 60 | 1.943/60 | 1.943/60 | Cocok |
| Akademik 3 | 13611006 | Kedokteran — Universitas Gadjah Mada (S1) | 53 | 1.899/53 | 1.899/53 | Cocok |
| Akademik 4 | 13321021 | Sekolah Teknik Elektro Dan Informatika - Komputasi (Stei-K) — Institut Teknologi Bandung (S1) | 45 | 1.847/52 | 1.847/52 | Cocok |
| Akademik 5 | 13321009 | Fakultas Teknik Mesin Dan Dirgantara (Ftmd) — Institut Teknologi Bandung (S1) | 70 | 1.621/76 | 1.621/76 | Cocok |
| Akademik 6 | 13331016 | Farmasi — Universitas Padjadjaran (S1) | 50 | 1.621/50 | 1.621/50 | Cocok |
| Akademik 7 | 13331012 | Ilmu Keperawatan — Universitas Padjadjaran (S1) | 58 | 1.603/58 | 1.603/58 | Cocok |
| Akademik 8 | 13811001 | Kedokteran — Universitas Airlangga (S1) | 60 | 1.546/63 | 1.546/63 | Cocok |
| Akademik 9 | 13551040 | Hukum — Universitas Diponegoro (S1) | 184 | 1.530/184 | 1.530/184 | Cocok |
| Akademik 10 | 13211033 | Ilmu Hukum — Universitas Indonesia (S1) | 114 | 1.420/114 | 1.420/114 | Cocok |
| Vokasi 1 | 24812001 | Teknik Keselamatan Dan Kesehatan Kerja — Politeknik Perkapalan Negeri Surabaya (D4) | 94 | 599/94 | 599/94 | Cocok |
| Vokasi 2 | 24212008 | Teknik Informatika — Politeknik Negeri Jakarta (D4) | 18 | 527/18 | 527/18 | Cocok |
| Vokasi 3 | 24212022 | Administrasi Bisnis Terapan — Politeknik Negeri Jakarta (D4) | 18 | 492/18 | 492/18 | Cocok |
| Vokasi 4 | 22312007 | Administrasi Bisnis Terapan — Politeknik Negeri Batam (D4) | 30 | 480/30 | 480/30 | Cocok |
| Vokasi 5 | 24313025 | Teknik Informatika — Politeknik Negeri Bandung (D3) | 13 | 474/26 | 474/26 | Cocok |
| Vokasi 6 | 24212017 | Akuntansi Keuangan — Politeknik Negeri Jakarta (D4) | 12 | 380/12 | 380/12 | Cocok |
| Vokasi 7 | 22312009 | Logistik Perdagangan Internasional — Politeknik Negeri Batam (D4) | 30 | 375/30 | 375/30 | Cocok |
| Vokasi 8 | 24732001 | Perkeretaapian — Politeknik Negeri Madiun (D4) | 36 | 321/36 | 321/36 | Cocok |
| Vokasi 9 | 24313035 | Teknik Elektronika — Politeknik Negeri Bandung (D3) | 13 | 315/20 | 315/20 | Cocok |
| Vokasi 10 | 24313026 | Administrasi Bisnis — Politeknik Negeri Bandung (D3) | 13 | 308/13 | 308/13 | Cocok |

## Kesimpulan

Sampel manual tidak menemukan salah salin dari halaman penyalin ke DB: 149/149 baris prodi-tahun cocok pada sel yang ditampilkan (386 sel), termasuk baris anomali dan baris sumber-tunggal, dan 20/20 prodi terlaris 2026 cocok dengan paparan resmi untuk peminat/diterima. Yang belum terbukti dari cek ini: 61 sel sampel yang tidak ditampilkan sumber terpilih (terutama diterima di cekdayatampung dan peminat/diterima 2026 di sofyan/cekdayatampung, kecuali yang tertutup paparan resmi), daya tampung 20 terlaris dari paparan (tidak tercantum), dan kebenaran angka penyalin terhadap SNPMB langsung di luar paparan resmi tersebut.
