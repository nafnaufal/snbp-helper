#!/usr/bin/env python3
"""Padankan raw direktori prodi BAN-PT (get_hasil_pencariannew.json, diambil 2026-12-30)
ke study_programs di snbp.db (baca saja). Keluaran: dua CSV raw di ../ .
Tidak menulis DB/data.json."""
import json, sqlite3, re, collections, unicodedata, html
def norm(s):
    s=html.unescape(s or '')
    s=unicodedata.normalize('NFKD',s).lower().replace('&',' dan ')
    s=re.sub(r'[^a-z0-9 ]',' ',s)
    return re.sub(r'\s+',' ',s).strip()
rows=json.load(open('/home/hatch/workspace/snbp/data/raw/banpt-prodi-2026-12-30/get_hasil_pencariannew.json'))['data']
con=sqlite3.connect('file:///home/hatch/workspace/snbp/data/snbp.db?mode=ro',uri=True)
unis=con.execute('SELECT id,name,short_name,kind FROM universities').fetchall()
our={norm(n):(i,n,sh) for i,n,sh,k in unis}
our_nospace={norm(n).replace(' ',''):(i,n,sh) for i,n,sh,k in unis}
ALIAS={  # norm nama BAN-PT (nama lama/typo) -> university_id
 'institut agama islam negeri kudus':151,'institut agama islam negeri kediri':154,
 'sekolah tinggi agama islam negeri kediri':154,'institut agama islam negeri ponorogo':156,
 'institut agama islam negeri madura':153,'institut agama islam negeri lhokseumawe':147,
 'institut agama islam negeri syekh nurjati cirebon':150,'institut seni indonesia denpasar':4,
 'institut agama islam negeri metro':149,
 'universitas islam negeri syekh aii hasan ahmad addary padangsidimpuan':145,
 'universitas islam negeri syekh ali hasan ahmad addary padangsidempuan':145,
 'institut agama islam negeri padangsidimpuan':145,
 'institut agama islam negeri ambon':158,'institut agama islam negeri palangkaraya':157,
 'institut agama islam negeri palangka raya':157,'institut agama islam negeri palu':124,
 'universitas trunodjoyo madura':75,'institut agama islam negeri palopo':159,
 'institut agama islam negeri batusangkar':128,
 'institut agama islam negeri mahmud yunus batusangkar':128,
 'universitas islam negeri sultan thaha saifuddin jambi':140,
 'uiniversitas islam negeri sulthan thaha saifuddin jambi':140,
 'institut agama islam negeri samarinda':137,'institut agama islam negeri bukittinggi':136,
 'institut agama islam negeri bukit tinggi':136,'institut agama islam negeri surakarta':134,
 'institut agama islam negeri jember':152,'institut agama islam negeri salatiga':135,
 'institut agama islam negeri pekalongan':127,'institut agama islam negeri bengkulu':148,
 'institut agama islam negeri tulungagung':155,'universitas islam negeri suinan kalijaga':144,
 'universitas isluniversitas islam negeri syekh wasil kediri':154,
 'institut teknologi sepuluh november':12,'universitas hasanudin':27,
}
uni_by_id={i:(i,n,sh) for i,n,sh,k in unis}
def variants(raw):
    s=html.unescape(raw); out=set()
    for p in [s, s.split(',')[0]]:
        for q in (p, re.sub(r'\([^)]*\)',' ',p)):
            n=re.sub(r'^(\d+ )+','',norm(q)); out.add(n)
            t=n.split()
            if t and t[0]=='uin': out.add('universitas islam negeri '+' '.join(t[1:]))
            if t and t[0]=='iain': out.add('institut agama islam negeri '+' '.join(t[1:]))
    return out
def map_uni(raw, wilayah):
    vs=variants(raw)
    for v in vs:
        if v in ALIAS: return uni_by_id[ALIAS[v]],'alias-nama-lama/typo'
    for v in vs:
        if v in our: return our[v],'exact'
    if wilayah not in ('PTN','PTAN'): return None,None
    for v in vs:
        if v.replace(' ','') in our_nospace: return our_nospace[v.replace(' ','')],'nospace'
    cand={}
    for v in vs:
        for on,info in our.items():
            if on.startswith(v+' ') or v.startswith(on+' '): cand[info[0]]=info
    if len(cand)==1: return list(cand.values())[0],'prefix'
    return None,('ambig' if cand else None)
DEG={'S1':'S1','Sarjana':'S1','D-III':'D3','D3':'D3','Diploma-III':'D3','D-IV':'D4','D4':'D4',
     'Sarjana Terapan':'D4','Profesi':'profesi','Pro.':'profesi'}
def prog_keys(name, degree):
    base=norm(re.sub(r'\([^)]*\)',' ',html.unescape(name or '')))
    keys={base, base.replace(' ','')}
    toks=base.split()
    # profesi core
    core=base
    for p in ('pendidikan profesi ','program profesi ','profesi '):
        if core.startswith(p): core=core[len(p):]
    keys.add('core:'+core); keys.add('core:'+core.replace(' ',''))
    # dan-insensitive
    nodan=' '.join(t for t in toks if t!='dan')
    keys.add(nodan); keys.add(nodan.replace(' ',''))
    # tadris<->pendidikan
    if toks and toks[0]=='tadris': keys.add('pendidikan '+' '.join(toks[1:]))
    if toks and toks[0]=='pendidikan': keys.add('tadris '+' '.join(toks[1:]))
    # ipa/ips expansion
    exp=base.replace('ilmu pengetahuan alam','ipa').replace('ilmu pengetahuan sosial','ips')
    keys.add(exp)
    exp2=re.sub(r'\bipa\b','ilmu pengetahuan alam',base); exp2=re.sub(r'\bips\b','ilmu pengetahuan sosial',exp2)
    keys.add(exp2)
    # combined tadris+ipa
    if exp.split()[:1]==['tadris']: keys.add('pendidikan '+' '.join(exp.split()[1:]))
    if exp.split()[:1]==['pendidikan']: keys.add('tadris '+' '.join(exp.split()[1:]))
    return keys
progs=con.execute('SELECT id,university_id,name,degree FROM study_programs').fetchall()
prog_by_id={p[0]:p for p in progs}
TYPO={'pendidkan':'pendidikan','pendikan':'pendidikan','instrumetasi':'instrumentasi',
 'manajamen':'manajemen','agribinis':'agribisnis','kontruksi':'konstruksi','robotik':'robotika',
 'kuna':'kuno','falaq':'falak','eknomi':'ekonomi','argoindustri':'agroindustri',
 'nustrisi':'nutrisi','holtikultura':'hortikultura','tekn':'teknologi','psikolog':'psikologi'}
RENAME_PAIRS=[('keperawatan','ilmu keperawatan'),('kedokteran','pendidikan dokter'),
 ('kedokteran gigi','pendidikan dokter gigi'),('ilmu sejarah','sejarah'),
 ('ilmu hubungan internasional','hubungan internasional'),('ilmu aktuaria','aktuaria'),
 ('ilmu administrasi negara','administrasi publik'),('administrasi bisnis','ilmu administrasi bisnis'),
 ('pendidikan luar sekolah','pendidikan masyarakat'),
 ('teknik pertanian','teknik pertanian dan biosistem'),
 ('keteknikan pertanian','teknik pertanian dan biosistem'),
 ('teknologi pangan dan hasil pertanian','teknologi hasil pertanian'),
 ('ilmu dan teknologi pangan','teknologi pangan'),('seni musik','musik'),('seni tari','tari'),
 ('pendidikan bahasa dan sastra indonesia','pendidikan bahasa indonesia'),
 ('pendidikan bahasa sastra indonesia dan daerah','pendidikan bahasa dan sastra indonesia'),
 ('perpustakaan dan ilmu informasi','perpustakaan dan sains informasi'),
 ('ilmu perpustakaan','ilmu perpustakaan dan informasi'),
 ('aqidah dan filsafat','aqidah dan filsafat islam'),
 ('teknik perancangan jalan dan jembatan','perancangan jalan dan jembatan'),
 ('pengobatan tradisional','pengobatan tradisional indonesia'),
 ('kepelatihan olahraga','pendidikan kepelatihan olahraga'),
 ('ilmu ekonomi islam','ekonomi islam'),('teknik robotika','teknologi rekayasa robotika'),
 ('manufaktur','teknologi rekayasa manufaktur'),
 ('teknik produksi minyak dan gas','teknik produksi migas'),
 ('pendidikan profesi dokter fakultas ilmu kesehatan kedokteran dan ilmu alam banyuwangi',
  'pendidikan profesi kedokteran fakultas ilmu kesehatan kedokteran dan ilmu alam banyuwangi')]
RENAME={}
for a,b in RENAME_PAIRS: RENAME.setdefault(a,set()).add(b); RENAME.setdefault(b,set()).add(a)
def _clean_tokens(name):
    base=norm(name)
    toks=[TYPO.get(t,t) for t in base.split()]
    toks=[t for t in toks if t not in ('kampus','kota','kab','kabupaten','k')]
    while toks and toks[-1] in ('d4','d3','s1','program'): toks.pop()
    if toks[:1]==['pjj']: toks=['pendidikan','jarak','jauh']+toks[1:]
    return ' '.join(toks)
def _keys_full(name):
    raw=html.unescape(name or '')
    bases={norm(raw), _clean_tokens(raw)}
    if '/' in raw:
        for part in raw.split('/'): bases.add(norm(part)); bases.add(_clean_tokens(part))
    # SIKIA Banyuwangi = Fakultas Ilmu Kesehatan, Kedokteran, dan Ilmu Alam Banyuwangi (UNAIR)
    bases={b.replace('sikia banyuwangi','fakultas ilmu kesehatan kedokteran dan ilmu alam banyuwangi') for b in bases}
    keys=set()
    for base in list(bases):
        if base in RENAME: bases|=RENAME[base]
    for base in bases:
        keys.add(base); keys.add(base.replace(' ',''))
        toks=base.split(); core=base
        for p in ('pendidikan profesi ','program profesi ','profesi '):
            if core.startswith(p): core=core[len(p):]
        keys.add('core:'+core); keys.add('core:'+core.replace(' ',''))
        nodan=' '.join(t for t in toks if t!='dan'); keys.add(nodan); keys.add(nodan.replace(' ',''))
        if toks[:1]==['tadris']: keys.add('pendidikan '+' '.join(toks[1:]))
        if toks[:1]==['pendidikan']: keys.add('tadris '+' '.join(toks[1:]))
        exp=base.replace('ilmu pengetahuan alam','ipa').replace('ilmu pengetahuan sosial','ips'); keys.add(exp)
        if exp.split()[:1]==['tadris']: keys.add('pendidikan '+' '.join(exp.split()[1:]))
        if exp.split()[:1]==['pendidikan']: keys.add('tadris '+' '.join(exp.split()[1:]))
        keys.add(re.sub(r'\bipa\b','ilmu pengetahuan alam',re.sub(r'\bips\b','ilmu pengetahuan sosial',base)))
    return keys
_idx_exact={}; _idx_var={}; _idx_strip={}
for pid,uid,name,deg in progs:
    _idx_exact.setdefault((uid,deg,norm(name)),set()).add(pid)
    for k in _keys_full(name): _idx_var.setdefault((uid,deg,k),set()).add(pid)
    stripped=re.sub(r'\([^)]*\)',' ',html.unescape(name))
    for k in _keys_full(stripped): _idx_strip.setdefault((uid,deg,k),set()).add(pid)
def match_prog(uid,deg,raw_name):
    cand=_idx_exact.get((uid,deg,norm(raw_name)),set())
    if len(cand)==1: return list(cand)[0],'exact',cand
    if len(cand)>1: return None,'ambigu-exact',cand
    cand=set()
    for k in _keys_full(raw_name): cand|=_idx_var.get((uid,deg,k),set())
    if len(cand)==1: return list(cand)[0],'varian-nama',cand
    if len(cand)>1:
        # prefer non-campus DB entry when BANPT name has no campus marker
        if '(' not in raw_name:
            main={p for p in cand if '(' not in prog_by_id[p][2]}
            if len(main)==1: return list(main)[0],'varian-nama-kampus-utama',cand
        return None,'ambigu-varian',cand
    stripped=re.sub(r'\([^)]*\)',' ',html.unescape(raw_name))
    cand=set()
    for k in _keys_full(stripped): cand|=_idx_strip.get((uid,deg,k),set())
    if len(cand)==1: return list(cand)[0],'tanpa-keterangan-kampus',cand
    if len(cand)>1:
        if '(' not in raw_name:
            main={p for p in cand if '(' not in prog_by_id[p][2]}
            if len(main)==1: return list(main)[0],'tanpa-keterangan-kampus-utama',cand
        return None,'ambigu-kampus',cand
    return None,'tidak-ada-sepadan',cand
import sys; sys.path.insert(0,'/tmp/banpt')
def row_class(r,pid,method):
    if norm(r[1])==norm(prog_by_id[pid][2]): return 0
    if re.search(r'kampus|\bk\.',r[1],re.I): return 2
    return 1
def sel_key(x):
    r,info,pid,method=x
    vu=r[7] if r[7] and r[7]!='-' else '0000-00-00'
    return (-row_class(r,pid,method), vu, int(r[5]) if str(r[5]).isdigit() else 0)
def select(matched):
    bypid=collections.defaultdict(list)
    for x in matched: bypid[x[2]].append(x)
    return {pid:max(v,key=sel_key) for pid,v in bypid.items()}, bypid

import csv, difflib, os
RAW_DIR='/home/hatch/workspace/snbp/data/raw'
SRC_URL='https://www.banpt.or.id/direktori/model/dir_prodi/get_hasil_pencariannew.php'
FETCHED='2026-12-30'
ours=[]
for r in rows:
    info,m=map_uni(r[0],r[3])
    if info: ours.append((r,info,m))
matched=[]; unmatched=[]
for r,info,m in ours:
    if r[2] not in DEG:
        unmatched.append((r,info,f"jenjang {r[2]} di luar study_programs (hanya S1/D3/D4/profesi)",''))
        continue
    pid,method,cand=match_prog(info[0],DEG[r[2]],r[1])
    if pid: matched.append((r,info,pid,method))
    else:
        cands=[(difflib.SequenceMatcher(None,norm(r[1]),norm(p[2])).ratio(),p[2]) for p in progs if p[1]==info[0] and p[3]==DEG[r[2]]]
        cands.sort(reverse=True)
        nearest='; '.join(f"{n} ({s:.2f})" for s,n in cands[:2])
        unmatched.append((r,info,'tidak ada prodi sepadan di study_programs untuk PTN+jenjang ini (kemungkinan prodi baru/belum masuk daftar SNBP atau sudah ditutup)',nearest))
sel,bypid=select(matched)
lam={int(x['study_program_id']):x for x in csv.DictReader(open(f'{RAW_DIR}/akreditasi-prodi-2026-12-30.csv'))}
def grade_norm(g):
    g=' '.join((g or '').split())
    return g if g in ('A','B','C') else g.title()
out=[]; excluded_lam=0
for pid in sorted(sel):
    r,info,_,method=sel[pid]
    db=prog_by_id[pid]
    notes=[f"BAN-PT direktori prodi terkini; status: {r[8]}"]
    if norm(r[0])!=norm(info[1]): notes.append(f"nama PT di BAN-PT: {r[0]}")
    if norm(r[1])!=norm(db[2]): notes.append(f"nama prodi di DB: {db[2]} (padanan {method})")
    n=len(bypid[pid])
    if n>1:
        nkampus=sum(1 for x in bypid[pid] if row_class(x[0],pid,x[3])==2)
        notes.append(f"{n} baris BAN-PT untuk prodi ini, dipilih baris kampus utama/SK terbaru"+(f" (termasuk {nkampus} baris kampus daerah)" if nkampus else ""))
    if r[3] not in ('PTN','PTAN'): notes.append(f"wilayah BAN-PT: {r[3]}")
    vu=r[7] if r[7] and r[7]!='-' else ''
    if not vu: notes.append('tanggal kedaluwarsa tidak tercantum di BAN-PT')
    if not (r[4] or '').strip(): notes.append('nomor SK tidak tercantum di BAN-PT')
    if pid in lam:
        x=lam[pid]; ly,lvu=int(x['year']),x['valid_until']
        if int(r[5])>ly or (vu and lvu and vu>lvu):
            notes.append(f"sudah ada di akreditasi-prodi-2026-12-30.csv (SK {ly} s.d. {lvu or '-'}), baris BAN-PT ini lebih baru")
        elif not x['decree_no'] and r[4]:
            notes.append('sudah ada di akreditasi-prodi-2026-12-30.csv tanpa nomor SK, baris BAN-PT ini lebih lengkap')
        else:
            excluded_lam+=1; continue
    out.append({'study_program_id':pid,'university_short':info[2],'program_name_raw':' '.join(html.unescape(r[1]).split()),
      'degree':db[3],'grade':grade_norm(r[6]),'decree_no':html.unescape(r[4] or '').strip(),
      'year':r[5],'valid_until':vu,'source_url':SRC_URL,'fetched_at':FETCHED,'note':'; '.join(notes)})
cols=['study_program_id','university_short','program_name_raw','degree','grade','decree_no','year','valid_until','source_url','fetched_at','note']
with open(f'{RAW_DIR}/akreditasi-prodi-banpt-2026-12-30.csv','w',newline='') as f:
    w=csv.DictWriter(f,fieldnames=cols); w.writeheader(); w.writerows(out)
ucols=['university_name_raw','university_short','program_name_raw','strata_raw','wilayah','decree_no','year','grade','valid_until','status','alasan','kandidat_terdekat_db','source_url','fetched_at']
with open(f'{RAW_DIR}/akreditasi-prodi-banpt-2026-12-30-tak-terpadan.csv','w',newline='') as f:
    w=csv.DictWriter(f,fieldnames=ucols); w.writeheader()
    for r,info,alasan,nearest in sorted(unmatched,key=lambda x:(x[1][2],x[0][2],x[0][1])):
        w.writerow({'university_name_raw':r[0],'university_short':info[2],'program_name_raw':' '.join(html.unescape(r[1]).split()),
          'strata_raw':r[2],'wilayah':r[3],'decree_no':html.unescape(r[4] or '').strip(),'year':r[5],
          'grade':grade_norm(r[6]),'valid_until':r[7] if r[7] and r[7]!='-' else '','status':r[8],
          'alasan':alasan,'kandidat_terdekat_db':nearest,'source_url':SRC_URL,'fetched_at':FETCHED})
# ringkasan
print('total baris endpoint',len(rows))
print('baris 159 PTN kita',len(ours),'PTN terwakili',len(set(i[0] for _,i,_ in ours)))
print('baris jenjang relevan',len(matched)+sum(1 for _,_,a,_ in unmatched if a.startswith('tidak ada')))
print('baris terpadan',len(matched),'prodi unik terpadan',len(sel),'dari',len(progs),'study_programs')
print('duplikat baris per prodi (tidak ditulis, ada di raw JSON)',len(matched)-len(sel))
print('dikeluarkan karena duplikat LAM identik/lebih lama',excluded_lam)
print('CSV BAN-PT ditulis',len(out))
print('tak terpadan ditulis',len(unmatched),
      'jenjang di luar DB',sum(1 for _,_,a,_ in unmatched if a.startswith('jenjang')),
      'relevan tanpa sepadan',sum(1 for _,_,a,_ in unmatched if a.startswith('tidak ada')))
per_uni=collections.Counter(prog_by_id[pid][1] for pid in sel)
db_per_uni=collections.Counter(p[1] for p in progs)
cov=sorted(((per_uni.get(uid,0),db_per_uni[uid],sh) for uid,n,sh,k in unis),key=lambda x:x[0]/x[1])
print('cakupan per PTN terendah:',[(sh,f"{a}/{b}") for a,b,sh in cov[:10]])
print('PTN cakupan 100%:',sum(1 for a,b,sh in cov if a==b),'/159')
