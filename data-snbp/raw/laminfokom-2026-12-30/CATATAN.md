# LAMINFOKOM raw — 30 Desember 2026

Sumber resmi: https://laminfokom.or.id/official/data-akreditasi-1.html
(Direktori Hasil Akreditasi Program Studi LAM INFOKOM)

- Fetch langsung dari VM (curl, 3x sopan: UA riset, UA browser http1.1, TLS1.2)
  semuanya ditutup server: "Empty reply from server" (http=000). Tidak di-bypass.
  headers*.txt di folder ini adalah sisa percobaan itu.
- Isi direktori dibaca dari fetch teks halaman yang sama (crawl 2026-12-30
  08:06 UTC, 5.285 baris teks), dicari per nama PTN (159 PTN di snbp.db):
  "Politeknik Negeri" (99 kecocokan, diambil semua termasuk sisa 20 sesudah
  potongan batch sebelumnya), "Universitas Negeri", "Universitas Islam
  Negeri", politeknik non-"Negeri" (Elektronika/Manufaktur/Pertanian;
  Maritim/Perkapalan/Perikanan Tual tidak ada), institut (Teknologi
  Bandung/Sepuluh Nopember/Kalimantan/Sumatera/Bacharuddin Jusuf Habibie,
  Pertanian Bogor, Seni), UPN Veteran, Universitas Pendidikan, dan token
  nama khas tiap PTN akademik lain (termasuk varian "Halu Oleo" dan
  "Sembilanbelas November"). "Institut Agama Islam Negeri" tidak ada.
- `ekstrak-ptn.csv` = transkripsi baris PTN kita yang statusnya
  "Masih Berlaku" dan jenjang S1/D3/D4 saja. Baris "Tidak Berlaku",
  S2/S3/D1/D2/S2 Terapan disaring sebelum transkrip.
- Transkripsi manual dari teks direktori; sampel-cek no SK/tanggal sebelum
  import, terutama baris yang tidak terpadan ke study_programs.
