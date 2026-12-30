# Banding Prodi SNBP

Alat bantu membandingkan program studi untuk SNBP: tren daya tampung, peminat, diterima, dan peminat per kursi 2021–2026, mata pelajaran pendukung, akreditasi, UKT per golongan, syarat khusus, kuota sekolah 2027, dan angka nasional SNBP.

Angka yang ditampilkan adalah data historis, bukan peluang lolos pribadi dan bukan passing grade. Data yang belum tersedia ditandai "Belum ada data".

## Arsitektur

Satu Cloudflare Worker (`wrangler.jsonc`):

- **Halaman**: Next.js `output: 'export'` → folder `out/`, dilayani sebagai static assets.
- **Data**: Cloudflare D1 (SQLite) berisi seluruh `data-snbp/snbp.db`. Worker (`worker/index.ts`) menjawab `/api/*`:
  - `GET /api/meta` — ringkasan, total kursi per tahun, jadwal, dokumen, angka nasional
  - `GET /api/programs?q=&degree=&province=&limit=&offset=` — pencarian prodi (FTS5)
  - `GET /api/programs/detail?ids=1316,317` — detail untuk perbandingan (maks. 3)
  - `GET /api/schools?q=` — pencarian sekolah (nama atau NPSN)
  - `GET /api/schools/:id` — kuota 2027, status PDSS, laporan siswa diterima

Jawaban API di-cache di edge 10 menit supaya D1 tidak dibaca berulang.

`scripts/build-d1.mjs` mengubah `data-snbp/snbp.db` menjadi `.d1/snbp.sql`: semua tabel asli ditambah tabel baca untuk web (`program_card`, `program_fts`, `school_fts`, `site_meta`). Jalankan ulang setiap kali `snbp.db` diperbarui.

## Menjalankan lokal

Butuh Node.js 22+ (skrip memakai `node:sqlite`).

```bash
npm install
npm run d1:local     # isi D1 lokal dari snbp.db (ulangi setiap data berubah, lalu restart dev:api)
npm run dev:api      # Worker + D1 lokal di http://localhost:8787
npm run dev          # Next.js di http://localhost:3000, memanggil API di :8787
```

Atau sekaligus seperti produksi: `npm run preview` (build statis lalu `wrangler dev`, buka http://localhost:8787).

## Deploy pertama

```bash
npx wrangler login
npx wrangler d1 create snbp          # salin database_id ke d1_databases di wrangler.jsonc
npm run d1:remote                     # impor data ke D1
npm run deploy                        # build + wrangler deploy
```

Memperbarui data nanti cukup `npm run d1:remote`. Cache edge habis sendiri dalam 10 menit.

## Struktur

- `data-snbp/` — database sumber (`snbp.db`), CSV, arsip mentah, laporan, dan skrip pengumpul data.
- `scripts/build-d1.mjs` — `snbp.db` → SQL untuk D1.
- `worker/` — Worker API.
- `src/app/` — layout dan halaman (statis).
- `src/components/` — komponen UI. `Workbench` memegang pilihan prodi; pilihan disimpan di URL (`?p=1316,317`) sehingga perbandingan bisa dibagikan.
- `src/lib/` — tipe data, klien API, formatter, dan helper prodi.

Centang jadwal, provinsi, dan sekolah yang dipilih disimpan di `localStorage` peramban saja.

Bukan layanan resmi SNPMB.
