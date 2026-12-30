# Raw direktori prodi BAN-PT, 30 Des 2026

- Halaman: https://www.banpt.or.id/direktori/prodi/pencarian_prodi.php
  (diambil sekali, `pencarian_prodi.html`; DataTables client-side di halaman itu
  memuat data dari endpoint di bawah)
- Endpoint data halaman itu sendiri:
  https://www.banpt.or.id/direktori/model/dir_prodi/get_hasil_pencariannew.php
  (diambil sekali, `get_hasil_pencariannew.json`, 5.992.975 byte,
  md5 1f870309318435d3fe3861a04ca9c653; tanpa captcha/WAF/proxy bypass,
  respons 200 normal)
- Isi: 37.716 baris x 9 kolom (Perguruan Tinggi, Program Studi, Strata, Wilayah,
  No. SK, Tahun SK, Peringkat, Tanggal Kedaluwarsa, Status Kedaluwarsa).
  Direktori ini kini juga memuat SK LAM (LAMDIK/LAMINFOKOM/LAM Teknik/LAMEMBA dll).
- Pemadanan ke snbp.db (baca saja): `pemadanan.py` di folder ini.
  Keluaran di folder induk: `akreditasi-prodi-banpt-2026-12-30.csv` (6.040 baris)
  dan `akreditasi-prodi-banpt-2026-12-30-tak-terpadan.csv` (4.047 baris).
- DB/data.json tidak ditulis.
