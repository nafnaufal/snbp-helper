# Banding Prodi SNBP

Alat bantu membandingkan program studi untuk SNBP: tren daya tampung, peminat, diterima, dan peminat per kursi 2021–2026, mata pelajaran pendukung, UKT dan syarat khusus bila datanya tersedia.

Angka yang ditampilkan adalah data historis, bukan peluang lolos pribadi dan bukan passing grade. Data yang belum tersedia ditandai apa adanya di halaman.

## Menjalankan lokal

Butuh Node.js 20+.

```bash
npm install
npm run dev      # http://localhost:3000
```

Build produksi:

```bash
npm run build && npm start
```

## Struktur

- `data/data.json` — sumber data tunggal. Ganti file ini untuk memperbarui data.
- `scripts/prepare-data.mjs` — dijalankan otomatis sebelum `dev`/`build`. Memecah data menjadi `src/generated/meta.json` (ringkasan & jadwal, dirender statis di server) dan `public/data.json` (daftar prodi, dimuat di peramban). Keduanya file turunan dan tidak di-commit.
- `src/app/` — layout dan halaman (Next.js App Router, halaman sepenuhnya statis).
- `src/components/` — komponen UI. `Workbench` memegang state pilihan prodi; pilihan disimpan di URL (`?p=1316,317`) sehingga perbandingan bisa dibagikan.
- `src/lib/` — tipe data, formatter angka/tanggal, dan helper prodi.

Centang jadwal dan provinsi sekolah disimpan di `localStorage` peramban saja.

Bukan layanan resmi SNPMB.
