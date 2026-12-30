#!/usr/bin/env python3
"""Rakit riwayat SNBP/SNMPTN 2021-2026 dari 3 penyalin ke program_offerings.
Verifikasi silang per (kode_prodi, tahun); konflik ditandai, tidak dipilih diam-diam.
Nilai kanonis = mayoritas sumber; seri -> sofyan (paling lengkap diterima).
"""
import csv, re, sqlite3, shutil, hashlib, collections, datetime, os, sys

BASE = os.path.dirname(os.path.abspath(__file__))
DB = os.path.join(BASE, 'snbp.db')
TODAY = '2026-12-27'
FETCHED = '2026-12-27T15:30:00+00:00'

SOURCES = {
    'sofyan': ('raw/riwayat-sofyan.csv',
               'snbp.sofyanbimbel.com (salinan daya tampung SNPMB, versi situs 25 Okt 2026)',
               'https://snbp.sofyanbimbel.com'),
    'junio': ('raw/riwayat-junio.csv',
              'snbp.junio.id (salinan Portal Daya Tampung SNPMB 2021-2026 + Paparan Hasil SNBP 2026)',
              'https://snbp.junio.id'),
    'cekdaya': ('raw/riwayat-cekdayatampung.csv',
                'cekdayatampung.my.id (salinan SNPMB, versi situs 14 Nov 2026; tanpa kolom diterima)',
                'https://cekdayatampung.my.id'),
}

def norm(s):
    s = (s or '').upper()
    s = re.sub(r'[^A-Z0-9 ]', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()

UNI_ALIAS = {
    'ISBI ACEH': 'INSTITUT SENI BUDAYA INDONESIA ACEH',
    'ISBI BANDUNG': 'INSTITUT SENI BUDAYA INDONESIA BANDUNG',
    'ISBI TANAH PAPUA': 'INSTITUT SENI BUDAYA INDONESIA TANAH PAPUA',
    'ISI BALI': 'INSTITUT SENI INDONESIA BALI',
    'ISI PADANG PANJANG': 'INSTITUT SENI INDONESIA PADANG PANJANG',
    'ISI SURAKARTA': 'INSTITUT SENI INDONESIA SURAKARTA',
    'ISI YOGYAKARTA': 'INSTITUT SENI INDONESIA YOGYAKARTA',
    'IPB UNIVERSITY': 'INSTITUT PERTANIAN BOGOR',
    'UNIVERSITAS ISLAM NEGERI SYARIF HIDAYATULLAH JAKARTA': 'UNIVERSITAS ISLAM NEGERI SYARIF HIDAYATULLAH',
    'UIN SULTAN THAHA SAIFUDDIN JAMBI': 'UNIVERSITAS ISLAM NEGERI SULTHAN THAHA SAIFUDDIN JAMBI',
    'UIN JAKARTA': 'UNIVERSITAS ISLAM NEGERI SYARIF HIDAYATULLAH JAKARTA',
    'UIN MALANG': 'UNIVERSITAS ISLAM NEGERI MAULANA MALIK IBRAHIM MALANG',
    'UNIVERSITAS PALANGKARAYA': 'UNIVERSITAS PALANGKA RAYA',
    'INSTITUT TEKNOLOGI BJ HABIBIE SULAWESI SELATAN': 'INSTITUT TEKNOLOGI BACHARUDDIN JUSUF HABIBIE',
}

def load():
    data = {}  # (kode,tahun) -> {src: row}
    meta = {}  # kode -> (ptn, prodi, jenjang)
    for src, (path, _, _) in SOURCES.items():
        with open(os.path.join(BASE, path), newline='', encoding='utf-8') as f:
            for r in csv.DictReader(f):
                kode, tahun = r['kode_prodi'].strip(), int(r['tahun'])
                def num(k):
                    v = (r.get(k) or '').strip()
                    return int(v) if v not in ('', '-') else None
                data.setdefault((kode, tahun), {})[src] = {
                    'capacity': num('daya_tampung'), 'applicants': num('peminat'),
                    'accepted': num('diterima'), 'url': r.get('source_url', '')}
                meta.setdefault(kode, (r['nama_ptn'].strip(), r['nama_prodi'].strip(),
                                       r['jenjang'].strip().upper()))
    return data, meta

def canonical(vals):
    """vals: {src: value|None} -> (value, conflict_bool, detail)"""
    present = {s: v for s, v in vals.items() if v is not None}
    if not present:
        return None, False, ''
    counts = collections.Counter(present.values())
    if len(counts) == 1:
        return next(iter(counts)), False, ''
    top = counts.most_common()
    if len(top) > 1 and top[0][1] == top[1][1]:
        # seri: sofyan > junio > cekdaya
        for pref in ('sofyan', 'junio', 'cekdaya'):
            if pref in present:
                chosen = present[pref]; break
    else:
        chosen = top[0][0]
    detail = '/'.join(f'{s}={present[s]}' for s in sorted(present))
    return chosen, True, detail

def main():
    dry = '--dry' in sys.argv
    data, meta = load()
    print(f'kunci (kode,tahun) union: {len(data)}, kode unik: {len(meta)}')
    per_src = collections.Counter()
    for v in data.values():
        for s in v: per_src[s] += 1
    print('baris per sumber:', dict(per_src))

    rows, conflicts = [], []
    for (kode, tahun), srcs in sorted(data.items()):
        rec = {'kode': kode, 'tahun': tahun,
               'pathway': 'SNMPTN' if tahun <= 2022 else 'SNBP',
               'ptn': meta[kode][0], 'prodi': meta[kode][1], 'jenjang': meta[kode][2],
               'sources_present': ','.join(sorted(srcs))}
        notes = []
        for field in ('capacity', 'applicants', 'accepted'):
            val, conf, detail = canonical({s: r[field] for s, r in srcs.items()})
            rec[field] = val
            if conf:
                notes.append(f'{field} konflik: {detail} -> kanonis {val}')
                conflicts.append((kode, tahun, field, detail, val))
        rec['conflict'] = 1 if notes else 0
        rec['note'] = '; '.join(notes)
        rows.append(rec)
    print(f'baris kanonis: {len(rows)}, baris konflik: {sum(r["conflict"] for r in rows)}, '
          f'field konflik: {len(conflicts)}')
    for y in range(2021, 2027):
        yr = [r for r in rows if r['tahun'] == y]
        print(y, 'baris', len(yr),
              'kapasitas', sum(r['capacity'] or 0 for r in yr),
              'peminat', sum(r['applicants'] or 0 for r in yr),
              'diterima', sum(r['accepted'] or 0 for r in yr),
              'peminat_terisi', sum(1 for r in yr if r['applicants'] is not None),
              'diterima_terisi', sum(1 for r in yr if r['accepted'] is not None),
              'konflik', sum(r['conflict'] for r in yr))

    # --- pemadanan ke DB ---
    con = sqlite3.connect(f'file:{DB}?mode=ro', uri=True)
    uni_rows = list(con.execute('SELECT id,name FROM universities'))
    unis = {norm(n): i for i, n in uni_rows}
    def progkey(s):
        s = norm(s)
        s = re.sub(r'\bPEND\b', 'PENDIDIKAN', s)
        s = re.sub(r'\bDAN\b', ' ', s)
        return re.sub(r'\s+', '', s)
    progs = collections.defaultdict(list)
    for pid, uid, name, deg in con.execute(
            'SELECT id,university_id,name,degree FROM study_programs'):
        progs[(uid, progkey(name))].append((pid, deg))
    con.close()
    def match_uni(raw):
        n = UNI_ALIAS.get(norm(raw), norm(raw))
        n = re.sub(r'^UIN\b', 'UNIVERSITAS ISLAM NEGERI', n)
        n = re.sub(r'^UPN\b', 'UNIVERSITAS PEMBANGUNAN NASIONAL', n)
        n = re.sub(r'\bPENS\b', '', n).strip()
        if n in unis:
            return unis[n]
        toks = set(n.split())
        cands = [i for i, name in uni_rows
                 if toks <= set(norm(name).split()) or set(norm(name).split()) <= toks]
        return cands[0] if len(cands) == 1 else None

    unmatched_uni, unmatched_prog, matched = collections.Counter(), [], 0
    for r in rows:
        uid = match_uni(r['ptn'])
        r['university_id'] = uid
        r['study_program_id'] = None
        if uid is None:
            unmatched_uni[r['ptn']] += 1
            r['match_status'] = 'ptn_tidak_terpadankan'
            continue
        cands = progs.get((uid, progkey(r['prodi'])), [])
        exact = [p for p, d in cands if d == r['jenjang']]
        if len(exact) == 1:
            r['study_program_id'] = exact[0]; r['match_status'] = 'cocok_nama_jenjang'
        elif len(cands) == 1:
            r['study_program_id'] = cands[0][0]; r['match_status'] = 'cocok_nama_jenjang_beda'
        elif len(cands) > 1:
            r['match_status'] = 'ambigu_nama_sama'
        else:
            r['match_status'] = 'prodi_tidak_terpadankan'
        if r['study_program_id']:
            matched += 1
        else:
            unmatched_prog.append(r)
    print(f'terpadankan ke study_programs: {matched}/{len(rows)}')
    print('PTN tak terpadankan:', dict(unmatched_uni))
    print('status padan:', dict(collections.Counter(r['match_status'] for r in rows)))
    kode_unmatched = {(r['kode'], r['ptn'], r['prodi'], r['jenjang']) for r in unmatched_prog}
    print(f'kode prodi tak terpadankan unik: {len(kode_unmatched)}')
    for k in sorted(kode_unmatched)[:40]:
        print('  UNMATCHED', k)
    # duplikat padanan: dua kode -> study_program sama tahun sama
    seen = collections.Counter((r['study_program_id'], r['tahun'], r['pathway'])
                               for r in rows if r['study_program_id'])
    dups = {k: v for k, v in seen.items() if v > 1}
    print(f'duplikat (study_program,tahun,pathway): {len(dups)}', list(dups.items())[:10])
    if dups:
        for r in rows:
            if (r['study_program_id'], r['tahun'], r['pathway']) in dups:
                r['study_program_id'] = None
                r['match_status'] = 'ambigu_dua_kode_satu_prodi_db'
        print('baris ambigu duplikat dinullkan study_program_id-nya')

    if dry:
        return rows, conflicts
    write(rows, conflicts)
    return rows, conflicts

def write(rows, conflicts):
    backup = os.path.join(BASE, f'backup-snbp-pra-riwayat-{TODAY}.db')
    if not os.path.exists(backup):
        shutil.copy2(DB, backup)
        print('backup:', backup)
    con = sqlite3.connect(DB)
    cur = con.cursor()
    cur.execute('PRAGMA foreign_keys=ON')
    # migrasi program_offerings
    cur.executescript('''
    DROP VIEW IF EXISTS v_competition;
    DROP TABLE IF EXISTS program_offerings_new;
    CREATE TABLE program_offerings_new (
      id                INTEGER PRIMARY KEY,
      study_program_id  INTEGER REFERENCES study_programs(id),
      university_id     INTEGER REFERENCES universities(id),
      year              INTEGER NOT NULL,
      pathway           TEXT NOT NULL CHECK (pathway IN ('SNBP','SNBT','MANDIRI','SNMPTN')),
      code_in_year      TEXT,
      university_name_raw TEXT,
      program_name_raw  TEXT,
      degree_raw        TEXT,
      capacity          INTEGER,
      applicants        INTEGER,
      applicants_1      INTEGER,
      applicants_2      INTEGER,
      accepted          INTEGER,
      accepted_1        INTEGER,
      accepted_2        INTEGER,
      match_status      TEXT,
      conflict_flag     INTEGER NOT NULL DEFAULT 0,
      note              TEXT NOT NULL DEFAULT '',
      source_id         INTEGER REFERENCES sources(id),
      scrape_run_id     INTEGER REFERENCES scrape_runs(id),
      fetched_at        TEXT,
      raw_hash          TEXT,
      UNIQUE (code_in_year, year, pathway)
    );
    DROP TABLE program_offerings;
    ALTER TABLE program_offerings_new RENAME TO program_offerings;
    CREATE INDEX idx_offerings_year_pathway ON program_offerings(year, pathway);
    CREATE UNIQUE INDEX idx_offerings_prog_year ON program_offerings(study_program_id, year, pathway)
      WHERE study_program_id IS NOT NULL;
    CREATE VIEW v_competition AS
    SELECT o.year, o.pathway, u.name AS university, p.name AS program, p.degree,
           o.capacity, o.applicants, o.accepted,
           CASE WHEN o.applicants > 0 THEN ROUND(100.0*o.accepted/o.applicants,2) END AS pct_accepted,
           CASE WHEN o.capacity > 0 THEN ROUND(1.0*o.applicants/o.capacity,2) END AS applicants_per_seat
    FROM program_offerings o
    LEFT JOIN study_programs p ON p.id = o.study_program_id
    LEFT JOIN universities u ON u.id = o.university_id;
    ''')
    # provenance: satu source gabungan + scrape_run
    cur.execute("INSERT INTO sources(name,base_url,kind,notes) VALUES (?,?,?,?)",
                ('Riwayat daya tampung SNPMB 2021-2026 via 3 penyalin (sofyan/junio/cekdayatampung)',
                 'https://snpmb.id/snbp/daya-tampung-snbp', 'media',
                 'Halaman resmi daya tampung sudah 404 per 27 Des 2026; angka dari salinan pihak ketiga '
                 'yang mengklaim sumber SNPMB, diverifikasi silang antar penyalin + agregat resmi. '
                 '2021-2022 era SNMPTN. Peminat/diterima 2026 hanya 20 prodi terlaris (junio, dari paparan resmi).'))
    source_id = cur.lastrowid
    cur.execute("INSERT INTO scrape_runs(source_id,started_at,finished_at,status,rows_seen,rows_changed,error)"
                " VALUES (?,?,?,?,?,?,?)",
                (source_id, '2026-12-27T13:51:00+00:00', FETCHED, 'ok', len(rows), len(rows), None))
    run_id = cur.lastrowid
    for r in rows:
        raw = f"{r['kode']}|{r['tahun']}|{r['capacity']}|{r['applicants']}|{r['accepted']}|{r['sources_present']}"
        cur.execute('''INSERT INTO program_offerings
          (study_program_id,university_id,year,pathway,code_in_year,university_name_raw,
           program_name_raw,degree_raw,capacity,applicants,accepted,match_status,conflict_flag,
           note,source_id,scrape_run_id,fetched_at,raw_hash)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)''',
          (r['study_program_id'], r['university_id'], r['tahun'], r['pathway'], r['kode'],
           r['ptn'], r['prodi'], r['jenjang'], r['capacity'], r['applicants'], r['accepted'],
           r['match_status'], r['conflict'],
           (r['note'] + ('; ' if r['note'] else '') + f"sumber: {r['sources_present']}"),
           source_id, run_id, FETCHED, hashlib.sha256(raw.encode()).hexdigest()))
    con.commit()
    print('FK check:', cur.execute('PRAGMA foreign_key_check').fetchall())
    print('integrity:', cur.execute('PRAGMA integrity_check').fetchone())
    # ekspor CSV
    cols = [d[1] for d in cur.execute('PRAGMA table_info(program_offerings)')]
    with open(os.path.join(BASE, 'program_offerings.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f); w.writerow(cols)
        w.writerows(cur.execute('SELECT * FROM program_offerings ORDER BY year, code_in_year'))
    with open(os.path.join(BASE, 'raw/riwayat-konflik.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f); w.writerow(['kode_prodi', 'tahun', 'field', 'nilai_per_sumber', 'kanonis'])
        w.writerows(conflicts)
    con.close()
    print('tertulis', len(rows), 'baris; CSV program_offerings.csv + raw/riwayat-konflik.csv')

if __name__ == '__main__':
    main()
