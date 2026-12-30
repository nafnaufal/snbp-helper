# Cek endpoint SNPMB, 21 Desember 2026

Dicek langsung dari snpmb.id tanpa login.

## Daya Tampung SNBP
Menu belum tampil di navigasi, walau halaman Informasi Umum menyebut menu itu. URL, kolom, dan filter belum bisa diverifikasi. Cek ulang menjelang pendaftaran Februari 2027.

## Kuota Sekolah
Menu belum tampil. FAQ menjelaskan pencarian per lokasi (provinsi, kabupaten/kota, sekolah) atau per NPSN. Pengumuman kuota 29 Desember 2026, cek ulang sesudah tanggal itu.

## Monitoring PDSS
- URL: https://www.snpmb.id/snbp/viewer-data-sekolah
- Terbuka tanpa login. Data yang tampil masih siklus 2026 (finalisasi nilai 25.679 sekolah).
- Aplikasi tertanam dalam iframe, data dimuat asinkron, filter provinsi tidak mengubah URL, semua baris satu provinsi dirender sekaligus tanpa paginasi.
- Kolom: nama sekolah, NPSN, provinsi, kabupaten/kota, status pengisian, memakai e-Rapor atau tidak.
- Filter: nama sekolah, provinsi, kabupaten/kota, status, jenis sekolah, e-Rapor.
- Alamat iframe dan endpoint API di baliknya belum teridentifikasi dari tampilan halaman.

## Kesimpulan
Situs sedang transisi ke siklus 2027. Endpoint daya tampung dan kuota belum bisa dipetakan sekarang; jadwalkan pemetaan ulang 29 Desember 2026 dan menjelang Februari 2027. Monitoring PDSS terbukti publik dan polanya konsisten dengan API terpisah yang difilter di sisi klien.
