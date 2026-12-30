# Laporan kelengkapan data SNBP selain UKT, 30 Desember 2026

Status istilah hanya: sudah ada / belum ada. Semua angka dari sumber resmi. Backup sebelum import: `backup-snbp-pra-kelengkapan-2026-12-30-1236.db`. Script: `import_kelengkapan_2026_12_30.py`, verifikasi `raw/import-kelengkapan-verify.json`. FK bersih, integrity ok. Pekerjaan UKT paralel selesai lebih dulu (35.756 baris/4.496 prodi, commit lokal 51682ed) dan field ukt di data.json dipertahankan persis.

## 1. Akreditasi institusi
- Sebelum: peringkat 145/159, SK+masa berlaku 5, kosong 14, Unila kedaluwarsa 2026-12-21.
- Sesudah: **sudah ada 159/159 peringkat, 158 nomor SK + masa berlaku**. Terverifikasi SK 155, kedaluwarsa perlu cek 3 (UNIMED s.d. 2026-12-21, UNNES dan UNPATTI s.d. 2026-12-28 dengan catatan BAN-PT sedang proses perpanjangan), peringkat saja 1 (POLINES A, nomor SK belum ada di sumber resmi terbuka).
- Unila sudah ada SK baru 1080/SK/BAN-PT/Ak.S/2.0/PT/XII/2026, Unggul s.d. 2027-12-22.
- 21 PTN peringkatnya "Terakreditasi" skema baru Permendiktisaintek 39/2025, apa adanya dari BAN-PT.
- Sumber: direktori BAN-PT bisa diakses normal hari ini (endpoint datanya sendiri, tanpa bypass), UNIMED/POLINES situs resmi PTN. Raw: `raw/akreditasi-institusi-2026-12-30.csv`.

## 2. Akreditasi prodi
- Sebelum: 0/6.608. Sesudah: **sudah ada 6.462/6.608 (97,8%)**, belum ada 146 prodi.
- Terverifikasi SK 6.427, kedaluwarsa perlu cek 12, peringkat saja 23.
- Sumber: direktori prodi BAN-PT (37.716 baris, diambil sekali), LAMDIK, LAMINFOKOM, LAM Teknik. Per prodi dipilih SK terbaru. Raw: `raw/akreditasi-prodi-*-2026-12-30.csv`, tak terpadan dipisah dengan alasan (209 jenjang relevan BAN-PT tanpa prodi sepadan di DB, mayoritas prodi baru/tertutup).

## 3. Syarat khusus prodi
- Sebelum: 105 catatan. Sesudah: **481 catatan** (+376 dari 39 PTN, sumber resmi PTN), tampil di web untuk 366 prodi.
- Cakupan pencarian 159 PTN di `raw/syarat-khusus-2026-12-30-cakupan.csv`: dicek ada syarat 46, dicek tidak ada pengumuman 3, belum dicek tuntas 110 (alasan per baris). Jadi "belum ada data syarat" di web belum berarti prodi tidak punya syarat.
- USK: lampiran 80 prodi di Peraturan Rektor 4/2026 teks PDF teracak, belum terverifikasi per prodi, belum dimasukkan.

## 4. Persebaran diterima per sekolah
- Sebelum: 432 catatan. Sesudah: **671 catatan** (+239 terimport, 4 belum terpasang karena NPSN tidak yakin, tersimpan di raw), baris total 528 sekolah.
- Ini data tidak terpusat dan bias ke sekolah yang mengumumkan/daftar top-N. **Belum ada kelengkapan nasional** dan tidak diklaim lengkap. Purity/caveat mengikuti pola lama, tanpa nama siswa.

## 5. Statistik asal provinsi per PTN
- Sebelum: kosong. Sesudah: **10 baris, 3 PTN** dari rilis resmi (UB 2025 top-3 provinsi, Unila 2026 kabupaten/kota Lampung, Poltera 2026 kabupaten).
- Belum ada publikasi resmi SNPMB sistematis per PTN. Bukti pencarian: `raw/asal-provinsi-2026-12-30-pencarian.md`. Baris parsial, tidak sebanding antar-PTN.

## 6. Pemetaan 94 prodi program_group_id NULL
- Tetap **94 belum terpetakan**, 0 dipaksakan. Dominan prodi keislaman UIN tanpa kelompok agama/teologi di 59 kelompok Kepmendikdasmen 102/M/2025, sisanya ambigu. Alasan per baris: `raw/pemetaan-94-2026-12-30.csv`.

## 7. Daya Tampung dan 13 PTKIN
- Daya Tampung SNBP **belum tampil** di snpmb.id per 30 Des 2026 19.28 WIB (menu SNBP hanya Informasi Umum, Kuota Sekolah 2027, Pengumuman SNBP). URL tidak ditebak.
- 13 PTKIN peserta 2027 **belum terverifikasi** per nama. Ambil ulang + cek daya tampung tetap terjadwal 16 Jan 2027, tidak dibuat jadwal baru.

## 8. Kuota sekolah 29 kab/kota
- Retry sekali sopan: **27 berhasil** (+1.638 sekolah, +2.567 baris), cakupan naik 497 menjadi 524 dari 526 kab/kota. Snapshot announced sekarang 42.634 sekolah/67.840 baris. Sekolah master 43.346 (+109 baru).
- Belum ada: Kab. Sukabumi dan Kab. Ponorogo, masih error server SNPMB yang sama SQLSTATE[22P02] (nama sekolah mengandung tanda kutip). Berhenti, tidak retry beruntun.
- Bonus e-Rapor +5%: belum ada sumber resmi per sekolah, persen tampil tetap persen dasar, erapor_bonus_pct 0.

## Web lokal
- data.json diekspor ulang dari DB (generated 2026-12-30): akreditasi kampus berubah 1.069 prodi, status 6.291, syarat 320, field baru progAccred/progAccredStatus/progAccredUntil terisi 6.462 prodi, ukt tetap 4.496 prodi.
- Baris "Akreditasi prodi" di tabel banding sekarang menampilkan data asli + masa berlaku + badge SK. AboutData diperbarui.
- Build Next.js lolos. Commit lokal `730fadc` di atas commit UKT `51682ed`, main ahead 2 dari origin. **Tanpa push, tanpa deploy.**
