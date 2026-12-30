#!/usr/bin/env python3
"""Normalisasi mekanis CSV batch: group_no kosong tarif tunggal -> 1,
group_kind ke golongan/tarif_tunggal/spp, subjalur pembeda masuk pathway
agar kunci unik DB tidak tabrakan, UT Non-SIPAS per-SKS pindah ke sisa.
Idempoten. Mencatat perubahan ke normalize.log."""
import csv, glob, os, re
BASE = os.path.expanduser('~/workspace/snbp/data/raw/ukt-2026-12-30')
log = []
def slug(s):
    return re.sub(r'[^A-Z0-9]+','_',s.upper()).strip('_')
for f in sorted(glob.glob(BASE+'/batch-*/ukt.csv')):
    rows = list(csv.DictReader(open(f, encoding='utf-8-sig')))
    if not rows: continue
    fields = list(rows[0].keys())
    keep, move = [], []
    for r in rows:
        gk = (r['group_kind'] or '').strip()
        low = gk.lower()
        if 'tarif_tunggal' in low: r['group_kind'] = 'tarif_tunggal'
        elif low == 'spp': r['group_kind'] = 'spp'
        elif low: r['group_kind'] = 'golongan'
        if not (r['group_no'] or '').strip():
            r['group_no'] = '1'; log.append(f"{f} group_no kosong->1 {r['university_name']} {r['program_name_raw']}")
        # subjalur pembeda
        det = (r['pathway_detail'] or '').strip()
        if r['university_id'] == '70' and r['pathway'] == 'MANDIRI' and det:
            r['pathway'] = 'MANDIRI' if det == 'Mandiri' else 'MANDIRI_' + slug(det)
        if r['university_id'] == '70' and r['pathway'] == 'MANDIRI_KELAS_KERJASAMA':
            pass
        if r['university_id'] == '76' and r['pathway'] == 'KELAS_INTERNASIONAL' and det:
            r['pathway'] = 'KELAS_INTERNASIONAL_' + ('WNA' if 'WNA' in det else 'WNI')
        if r['university_id'] == '71' and 'Non-SIPAS' in det:
            r2 = dict(r); r2['alasan_sisa'] = 'SPP Non-SIPAS per SKS, bukan UKT per semester; tidak masuk tuition_fees agar tidak mengotori ringkasan per semester'
            move.append(r2); continue
        if r['university_id'] == '71':
            r['group_kind'] = 'spp_sipas'
            if 'In Service' in det: r['pathway'] = 'SPP_SIPAS_IN_SERVICE'
            elif 'Pre Service' in det: r['pathway'] = 'SPP_SIPAS_PRE_SERVICE'
            else: r['pathway'] = 'SPP_SIPAS'
        keep.append(r)
    with open(f,'w',newline='',encoding='utf-8') as fh:
        w = csv.DictWriter(fh, fieldnames=fields); w.writeheader(); w.writerows(keep)
    if move:
        sf = f.replace('ukt.csv','sisa.csv')
        srows = list(csv.DictReader(open(sf, encoding='utf-8-sig'))) if os.path.exists(sf) else []
        sfields = list(srows[0].keys()) if srows else fields+['alasan_sisa']
        # hindari dobel saat rerun
        exist = {(x['study_program_id'],x['pathway_detail'],x['amount_idr']) for x in srows}
        add = [m for m in move if (m['study_program_id'],m['pathway_detail'],m['amount_idr']) not in exist]
        with open(sf,'w',newline='',encoding='utf-8') as fh:
            w = csv.DictWriter(fh, fieldnames=sfields, extrasaction='ignore'); w.writeheader(); w.writerows(srows+add)
        log.append(f"{f} UT Non-SIPAS pindah sisa: {len(add)}")
open(BASE+'/normalize.log','w').write('\n'.join(log)+'\n')
print(len(log),'catatan'); print('\n'.join(log[-5:]))
