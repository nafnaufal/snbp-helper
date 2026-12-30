# Pencarian statistik asal provinsi/kabupaten/jenis sekolah per PTN (SNBP)

Tanggal pencarian: 30 Desember 2026 (malam WIB). Hanya sumber resmi SNPMB/PTN/pemerintah yang dipakai untuk isi CSV; media/agregator tidak dipakai sebagai sumber angka.

## Kesimpulan

Tidak ditemukan publikasi resmi SNPMB yang sistematis soal asal provinsi/kabupaten/jenis sekolah siswa diterima SNBP **per PTN**. Yang ada hanya rilis pers PTN yang tersebar dan parsial (dimensi serta kelengkapannya beda-beda). Angka eksak dari rilis resmi itu ditulis ke `asal-provinsi-2026-12-30.csv` (10 baris, 3 PTN). Sisanya di bawah ini adalah bukti pencarian dan data resmi yang **tidak** bisa masuk CSV karena hanya persentase, hanya jumlah provinsi/kabupaten asal tanpa rincian, atau campuran jalur.

## Yang masuk CSV (angka eksak, sumber resmi PTN)

- **Universitas Brawijaya (22), SNBP 2025**, dimensi provinsi, 3 provinsi terbanyak saja: Jawa Timur 2.200, Jawa Barat 2.057, DKI Jakarta 1.192. Sumber Humas UB: https://prasetya.ub.ac.id/warna-warni-kisah-peserta-snbp-2025-ub-dari-thailand-hingga-termuda/
- **Universitas Lampung (34), SNBP 2026**, dimensi kabupaten/kota di Lampung yang disebut eksak: Kota Bandar Lampung 1.013, Lampung Tengah 258, Kota Metro 225, Pringsewu 186, Tulang Bawang 16 (terendah). `origin_schools=495`, total diterima 2.866. Sumber situs Unila (konferensi pers 31 Mar 2026): https://www.unila.ac.id/pendaftar-snbp-unila-tembus-26-ribu-2-866-lolos-dan-ribuan-berpeluang-kip-kuliah/
- **Politeknik Negeri Madura (99), SNBP 2026**, dimensi kabupaten: Sampang 120, Pamekasan 57, dari total diterima 223 (sisanya Sumenep/Bangkalan/lain tanpa angka). Sumber situs Poltera: https://www.poltera.ac.id/geliat-pendidikan-di-sampang-meningkat-poltera-jadi-magnet-utama-snbp-2026/

## Sumber resmi yang dicek, hasil

- **Paparan Hasil SNBP 2026 SNPMB** (31 Mar 2026, salinan lokal `paparan-hasil-snbp-2026.pdf`): agregat nasional per jenis PTN/jenjang/KIP/pilihan dan PTN/prodi teratas. Tidak ada rincian asal provinsi/kabupaten/jenis sekolah per PTN.
- **Kemdiktisaintek/Dikti**, rilis hasil SNBP 2026: agregat nasional saja. https://www.dikti.go.id/news/article/hasil-snbp-2026-resmi-diumumkan-kemdiktisaintek-perkuat-jaminan-kip-kuliah
- **Unila 2026** (sumber sama seperti CSV): dimensi jenis sekolah hanya persentase diterima SMA 75% / SMK 24% / MA 1% (pendaftar SMA ±65%), tanpa angka eksak, jadi tidak diturunkan jadi hitungan. Persentase asal provinsi pendaftar juga tidak konsisten internal (80,86% dari Lampung vs 31,6% dari luar Lampung "dilihat dari asal sekolah"), jadi tidak dipakai.
- **Universitas Bangka Belitung (19), SNBP 2026**: diterima 1.052 dari 17 provinsi, tanpa rincian per provinsi. https://ubb.ac.id/?page=berita_ubb&&id=2965
- **Universitas Airlangga (17), SNBP 2026**: rilis resmi hanya total peminat 29.947, diterima 2.506, berasal dari 38 provinsi dan luar negeri, tanpa rincian per provinsi/sekolah. Rincian asal (Jatim 1.754, Surabaya 483, 1.219 sekolah asal, dst.) hanya beredar lewat media, jadi **tidak** dipakai. https://unair.ac.id/hasil-snbp-2026-resmi-diumumkan-unair-terima-2-506-mahasiswa-baru/
- **Universitas Sebelas Maret, SNBP 2026**: diterima 2.432 dari 185 kabupaten/kota di 31 provinsi, tanpa rincian per provinsi. https://uns.ac.id/id/seleksi-masuk-uns/sebanyak-2-432-siswa-lolos-seleksi-snbp-uns-tahun-2026.html — SNBP 2025: 2.388 dari 111 kabupaten/kota di 20 provinsi. https://uns.ac.id/id/seleksi-masuk-uns/uns-terima-2-388-calon-mahasiswa-baru-melalui-jalur-snbp-tahun-2025.html
- **Universitas Brawijaya, SNBP 2026**: rilis resmi soal 9 siswa daerah 3T (NTT 6, Papua Barat Daya 1, Sumatera Utara 1, Papua Tengah 1) adalah subset 3T, bukan total per provinsi, jadi tidak dimasukkan sebagai baris provinsi. https://prasetya.ub.ac.id/sebanyak-9-siswa-daerah-3t-lolos-snbp-ub/
- **Universitas Tidar (73), maba 2026**: 4.181 mahasiswa baru dari 30 provinsi (Jawa Tengah 3.682, Sumatera Utara 39) tetapi campuran SNBP 876 + SNBT 2.070 + Mandiri 1.235, bukan khusus SNBP, jadi ditolak untuk CSV SNBP. https://untidar.ac.id/selamat-datang-tidar-muda-2026-4-181-maba-untidar-datang-dari-30-provinsi/
- **UGM, IPB, Undip, Unpad** (situs resmi masing-masing, pencarian 30 Des 2026): ditemukan rilis total diterima/peminat SNBP 2026 (mis. IPB diterima 3.601 dari 30.198 pendaftar) dan cerita mahasiswa, tetapi tidak ditemukan rincian asal provinsi/kabupaten/jenis sekolah yang eksak.
- **Dindik Jatim** (pemerintah provinsi): agregat asal provinsi tingkat nasional SNBP 2025 (Jatim 27.994, Jabar 18.437, Jateng 14.676, Sumut 13.510, Aceh 8.427), bukan per PTN, jadi di luar skema `university_origin_stats`. https://dindik.jatimprov.go.id/news-detail/1028/27994-siswa-jatim-lolos-snbp-2025-gubernur-khofifah-alhamdulillah-6-tahun-berturut-turut-terbanyak-nasional-diterima-ptn-tanpa-tes

## Catatan untuk koordinator

- CSV asal provinsi bersifat parsial dan tidak sebanding antar-PTN (UB top-3 provinsi 2025; Unila 5 kabupaten/kota Lampung 2026; Poltera 2 kabupaten 2026). Jangan dijumlahkan jadi total PTN atau dibandingkan seolah lengkap.
- Kolom `applicants` kosong semua: tidak ada rilis resmi yang memberi pendaftar per dimensi yang sama dengan angka diterima di atas.
