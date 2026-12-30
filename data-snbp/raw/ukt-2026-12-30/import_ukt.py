#!/usr/bin/env python3
"""Import batch UKT 2026-12-30 ke snbp.db. Idempoten: kunci unik
(study_program_id, academic_year, pathway, group_no); baris yang sudah ada
dengan nominal sama dilewati, nominal beda dilaporkan dan TIDAK ditimpa."""
import csv, glob, os, sqlite3, sys, collections, datetime

BASE = os.path.expanduser('~/workspace/snbp/data/raw/ukt-2026-12-30')
DB = os.path.expanduser('~/workspace/snbp/data/snbp.db')
DRY = '--dry-run' in sys.argv

def rows():
    out = []
    for f in sorted(glob.glob(BASE + '/batch-*/ukt.csv')):
        with open(f, newline='', encoding='utf-8-sig') as fh:
            for r in csv.DictReader(fh):
                r['_file'] = f
                out.append(r)
    return out

def clean(v):
    v = (v or '').strip()
    return v or None

def main():
    data = rows()
    print('raw rows', len(data))
    # validasi dasar
    seen = {}
    bad = []
    for r in data:
        try:
            sp = int(r['study_program_id']); g = int(r['group_no']); amt = int(r['amount_idr'])
        except Exception:
            bad.append(('parse', r)); continue
        key = (sp, clean(r['academic_year']), clean(r['pathway']), g)
        if key in seen and seen[key] != amt:
            bad.append(('dup-conflict', key, seen[key], amt, r['_file']))
        seen[key] = amt
        if amt < 0: bad.append(('neg', r))
        if not clean(r['source_url']): bad.append(('no-url', r))
    print('unique keys', len(seen), 'bad', len(bad))
    for b in bad[:30]: print('BAD', b)
    if bad and not DRY:
        print('berhenti: perbaiki bad dulu'); return 1
    con = sqlite3.connect(DB); con.row_factory = sqlite3.Row
    # cek study_program_id milik university_id yang diklaim
    mism = 0
    for r in data:
        row = con.execute('select university_id from study_programs where id=?', (r['study_program_id'],)).fetchone()
        if not row or str(row[0]) != str(r['university_id']).strip():
            mism += 1
            if mism <= 20: print('MISMATCH uni', r['university_id'], r['study_program_id'], r['program_name_raw'], r['_file'])
    print('uni mismatch', mism)
    if mism and not DRY: return 1
    if DRY:
        # konflik vs DB existing
        conf = same = new = 0
        for r in data:
            ex = con.execute('select amount_idr from tuition_fees where study_program_id=? and academic_year is ? and pathway is ? and group_no=?',
                             (r['study_program_id'], clean(r['academic_year']), clean(r['pathway']), r['group_no'])).fetchone()
            if ex is None: new += 1
            elif ex[0] == int(r['amount_idr']): same += 1
            else: conf += 1
        print(f'dry: new={new} same={same} conflict={conf}')
        return 0
    now = datetime.datetime.now(datetime.timezone.utc).isoformat()
    cur = con.cursor()
    # source baru
    cur.execute("insert into sources(name,base_url,kind,notes) values(?,?,?,?)",
                ('Situs PTN resmi - UKT batch 2026-12-30', 'raw/ukt-2026-12-30/', 'ptn',
                 'Pengumpulan UKT 149 PTN + UI parsial, 18 batch, sumber resmi per PTN di source_url tiap baris'))
    sid = cur.lastrowid
    cur.execute("insert into scrape_runs(source_id,started_at,status,rows_seen) values(?,?,?,?)",
                (sid, now, 'running', len(data)))
    run = cur.lastrowid
    ins = same = conf = 0
    for r in data:
        ex = cur.execute('select amount_idr from tuition_fees where study_program_id=? and academic_year is ? and pathway is ? and group_no=?',
                         (r['study_program_id'], clean(r['academic_year']), clean(r['pathway']), r['group_no'])).fetchone()
        if ex:
            if ex[0] == int(r['amount_idr']): same += 1
            else: conf += 1; print('CONFLICT skip', r['study_program_id'], r['program_name_raw'], ex[0], r['amount_idr'])
            continue
        cur.execute("""insert into tuition_fees(study_program_id,academic_year,year_label_raw,year_basis,pathway,pathway_detail,also_applies_to,group_no,group_kind,amount_idr,ipi_min_idr,ipi_max_idr,ipi_status,source_id,source_url,fetched_at,note)
                       values(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
                    (int(r['study_program_id']), clean(r['academic_year']), clean(r['year_label_raw']), clean(r['year_basis']),
                     clean(r['pathway']), clean(r['pathway_detail']), clean(r['also_applies_to']), int(r['group_no']),
                     clean(r['group_kind']) or 'golongan', int(r['amount_idr']),
                     int(r['ipi_min_idr']) if clean(r['ipi_min_idr']) else None,
                     int(r['ipi_max_idr']) if clean(r['ipi_max_idr']) else None,
                     clean(r['ipi_status']), sid, clean(r['source_url']), clean(r['fetched_at']) or '2026-12-30',
                     clean(r['note'])))
        ins += 1
    cur.execute("update scrape_runs set finished_at=?,status=?,rows_changed=? where id=?",
                (datetime.datetime.now(datetime.timezone.utc).isoformat(), 'ok' if conf == 0 else 'partial', ins, run))
    con.commit()
    print(f'inserted={ins} same={same} conflict={conf} source_id={sid}')
    return 0

if __name__ == '__main__':
    sys.exit(main())
