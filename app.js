(function () {
  'use strict';

  const YEARS = [2021, 2022, 2023, 2024, 2025, 2026];
  const MAX_SELECTED = 3;
  const INITIAL_RESULTS = 5;
  const MOBILE_INITIAL_RESULTS = 3;
  const RESULTS_STEP = 5;
  const STORAGE_KEY_CHECKLIST = 'banding_snbp_schedule_v1';

  const SERIES_STYLES = [
    { color: '#1d4ed8', bg: '#f1f5ff', shape: 'circle', cls: 'series-0' },
    { color: '#c2410c', bg: '#fff6ef', shape: 'square', cls: 'series-1' },
    { color: '#6d28d9', bg: '#f7f3ff', shape: 'diamond', cls: 'series-2' }
  ];

  const ACCRED_STATUS_MAP = {
    terverifikasi_sk: { label: 'terverifikasi SK', cls: 'badge-ok' },
    peringkat_saja: { label: 'peringkat saja belum SK', cls: 'badge-warn' },
    kosong: { label: 'belum ada', cls: 'badge-neutral' },
    kedaluwarsa_perlu_cek: { label: 'perlu cek', cls: 'badge-warn' }
  };

  const CAVEAT_LABELS = {
    diterima_melebihi_daya_tampung: 'Diterima melebihi daya tampung',
    diterima_jauh_di_atas_daya_tampung: 'Diterima jauh di atas daya tampung',
    lubang_tahun_riwayat: 'Ada tahun kosong pada riwayat',
    diterima_nol: 'Tercatat 0 diterima',
    peminat_nol: 'Tercatat 0 peminat',
    peminat_diterima_2026_paparan_resmi: 'Peminat & diterima 2026 dari paparan resmi SNPMB',
    kapasitas_kosong_tidak_membuka_snbp: 'Daya tampung kosong / tidak membuka SNBP'
  };

  const METRIC_META = {
    ratio: {
      label: 'Peminat per kursi',
      unit: 'peminat/kursi',
      detail: 'Peminat per kursi = jumlah peminat dibagi daya tampung pada tahun yang sama (mis. 30 berarti rata-rata 30 pendaftar per 1 kursi daya tampung). Angka historis ini bukan peluang lolos pribadi.'
    },
    capacity: {
      label: 'Daya tampung',
      unit: 'kursi',
      detail: 'Daya tampung adalah jumlah kursi SNMPTN/SNBP yang dibuka program studi pada tahun tersebut. Sebagai pengingat: metrik utama perbandingan tetap peminat per kursi (jumlah peminat dibagi daya tampung).'
    },
    applicants: {
      label: 'Peminat',
      unit: 'pendaftar',
      detail: 'Peminat adalah jumlah pendaftar yang memilih program studi ini pada tahun tersebut. Data peminat 2026 di dataset ini baru tersedia untuk 17 prodi terlaris dari paparan resmi SNPMB.'
    },
    accepted: {
      label: 'Diterima',
      unit: 'peserta',
      detail: 'Diterima adalah jumlah peserta yang dinyatakan lulus pada tahun tersebut (bukan persentase peluang pribadi). Pada beberapa prodi, jumlah diterima dapat sedikit melebihi daya tampung awal.'
    }
  };

  const state = {
    data: null,
    programs: [],
    byId: new Map(),
    provinces: [],
    degrees: [],
    selectedIds: [],
    metric: 'ratio',
    query: '',
    filterDegree: '',
    filterProvince: '',
    schoolProvince: '',
    schedFilter: 'all',
    checkedSchedule: new Set(),
    usingDefaults: false,
    resultLimit: INITIAL_RESULTS
  };

  const el = {
    datasetMeta: document.getElementById('dataset-meta'),
    datasetDetails: document.getElementById('dataset-details'),
    footerMeta: document.getElementById('footer-meta'),
    loadStatus: document.getElementById('load-status'),
    selectedCount: document.getElementById('selected-count'),
    selectedLimitMsg: document.getElementById('selected-limit-msg'),
    scrollToComparison: document.getElementById('scroll-to-comparison'),
    selectedChips: document.getElementById('selected-chips'),
    exampleNote: document.getElementById('example-note'),
    filterDetails: document.getElementById('filter-details'),
    searchForm: document.getElementById('search-form'),
    searchInput: document.getElementById('search-input'),
    filterDegree: document.getElementById('filter-degree'),
    filterProvince: document.getElementById('filter-province'),
    resetFilters: document.getElementById('reset-filters'),
    searchSummary: document.getElementById('search-summary'),
    searchResults: document.getElementById('search-results'),
    searchMore: document.getElementById('search-more'),
    compareContainer: document.getElementById('compare-container'),
    metricTabs: Array.from(document.querySelectorAll('.metric-tab')),
    metricDefinition: document.getElementById('metric-definition'),
    chartLegend: document.getElementById('chart-legend'),
    chartStage: document.getElementById('chart-stage'),
    chartWrap: document.getElementById('chart-wrap'),
    chartTooltip: document.getElementById('chart-tooltip'),
    historyTableWrap: document.getElementById('history-table-wrap'),
    unknownsContent: document.getElementById('unknowns-content'),
    schoolProvince: document.getElementById('school-province'),
    ruleResult: document.getElementById('rule-result'),
    scheduleProgress: document.getElementById('schedule-progress'),
    resetChecklist: document.getElementById('reset-checklist'),
    schedFilterBtns: Array.from(document.querySelectorAll('[data-sched-filter]')),
    scheduleList: document.getElementById('schedule-list')
  };

  const nfInt = new Intl.NumberFormat('id-ID');
  const nfDec = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const nfDate = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatInt(val) {
    if (val === null || val === undefined || Number.isNaN(val)) return '-';
    return nfInt.format(val);
  }

  function formatRatio(val) {
    if (val === null || val === undefined || Number.isNaN(val)) return '-';
    return nfDec.format(val);
  }

  const NA_HTML = '<span class="na-label">data tidak tersedia</span>';

  function isMissing(val) {
    return val === null || val === undefined || Number.isNaN(val);
  }

  // HTML for numeric cells: null/undefined becomes a small label, never a bare dash
  function numCellHtml(val, isRatio) {
    if (isMissing(val)) return NA_HTML;
    return escapeHtml(isRatio ? formatRatio(val) : formatInt(val));
  }

  function formatRupiah(val) {
    if (val === null || val === undefined) return '-';
    return 'Rp' + nfInt.format(val);
  }

  function formatDegree(deg) {
    if (!deg) return '-';
    if (deg === 'profesi') return 'Profesi';
    return deg;
  }

  function formatIsoDate(iso) {
    if (!iso) return '-';
    const parts = iso.split('-').map(Number);
    if (parts.length !== 3) return iso;
    const dt = new Date(parts[0], parts[1] - 1, parts[2]);
    return nfDate.format(dt);
  }

  function formatDateRange(start, end) {
    if (!start && !end) return '-';
    if (!end || start === end) return formatIsoDate(start);
    return formatIsoDate(start) + ' – ' + formatIsoDate(end);
  }

  function getHistMap(program) {
    const map = new Map();
    const hist = program.hist || [];
    for (let i = 0; i < hist.length; i++) {
      const row = hist[i];
      map.set(row[0], {
        year: row[0],
        pathway: row[1],
        capacity: row[2],
        applicants: row[3],
        accepted: row[4],
        caveat: row[5] || ''
      });
    }
    return map;
  }

  function computeRatio(row) {
    if (!row) return null;
    if (row.applicants === null || row.applicants === undefined) return null;
    if (row.capacity === null || row.capacity === undefined || row.capacity <= 0) return null;
    return row.applicants / row.capacity;
  }

  function getMetricValue(row, metric) {
    if (!row) return null;
    if (metric === 'ratio') return computeRatio(row);
    const v = row[metric];
    return (v === null || v === undefined) ? null : v;
  }

  function getCapacity2026(program) {
    const hist = program.hist || [];
    for (let i = hist.length - 1; i >= 0; i--) {
      if (hist[i][0] === 2026) return hist[i][2];
    }
    return null;
  }

  function getSelectedPrograms() {
    return state.selectedIds
      .map(id => state.byId.get(id))
      .filter(Boolean);
  }

  function uniDisplay(p) {
    if (p.uniShort && p.uniShort.toLowerCase() !== p.uni.toLowerCase()) {
      return p.uni + ' (' + p.uniShort + ')';
    }
    return p.uni;
  }

  function loadChecklistFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CHECKLIST);
      if (!raw) return;
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        state.checkedSchedule = new Set(arr.map(String));
      }
    } catch (_) {
      // Ignore storage access errors
    }
  }

  function saveChecklistToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY_CHECKLIST, JSON.stringify(Array.from(state.checkedSchedule)));
    } catch (_) {
      // Ignore storage access errors
    }
  }

  function pickDefaultPrograms(programs) {
    // Prefer Pendidikan Dokter UI (1316) and Teknik Informatika ITS (317)
    const defaults = [];
    const uiMed = programs.find(p => p.id === 1316) ||
      programs.find(p => /pendidikan dokter/i.test(p.name) && p.uniShort === 'UI');
    const itsTi = programs.find(p => p.id === 317) ||
      programs.find(p => /teknik informatika/i.test(p.name) && (p.uniShort === 'ITS' || p.uniShort === 'ITB'));

    if (uiMed) defaults.push(uiMed.id);
    if (itsTi && !defaults.includes(itsTi.id)) defaults.push(itsTi.id);

    // Fallback to any 2 programs with full history if not found
    if (defaults.length < 2) {
      for (let i = 0; i < programs.length && defaults.length < 2; i++) {
        if ((programs[i].hist || []).length >= 4 && !defaults.includes(programs[i].id)) {
          defaults.push(programs[i].id);
        }
      }
    }
    return defaults;
  }

  function populateFilters() {
    const degreeOrder = ['S1', 'D4', 'D3', 'profesi'];
    const degSet = new Set(state.programs.map(p => p.degree).filter(Boolean));
    state.degrees = Array.from(degSet).sort((a, b) => {
      const ia = degreeOrder.indexOf(a);
      const ib = degreeOrder.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b, 'id');
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });

    const provSet = new Set(state.programs.map(p => p.province).filter(Boolean));
    state.provinces = Array.from(provSet).sort((a, b) => a.localeCompare(b, 'id'));

    el.filterDegree.innerHTML = '<option value="">Semua jenjang</option>' +
      state.degrees.map(d => '<option value="' + escapeHtml(d) + '">' + escapeHtml(formatDegree(d)) + '</option>').join('');

    const provOptions = state.provinces
      .map(p => '<option value="' + escapeHtml(p) + '">' + escapeHtml(p) + '</option>')
      .join('');

    el.filterProvince.innerHTML = '<option value="">Semua provinsi (' + state.provinces.length + ')</option>' + provOptions;
    el.schoolProvince.innerHTML = '<option value="">Pilih provinsi sekolah...</option>' + provOptions;
  }

  /* ---------- RENDER: SELECTED CHIPS ---------- */
  function compactChipProgramName(name) {
    return String(name || '').replace(/^(Pendidikan|Teknik)\s+/i, '');
  }

  function renderSelectedTray() {
    const selected = getSelectedPrograms();
    el.selectedCount.textContent = selected.length + '/' + MAX_SELECTED;
    el.exampleNote.hidden = true;
    el.exampleNote.open = false;

    if (selected.length >= MAX_SELECTED) {
      el.selectedLimitMsg.textContent = 'Batas 3 prodi tercapai. Hapus salah satu untuk mengganti. Urutan 1 & 2 dicek pada aturan provinsi.';
    } else {
      el.selectedLimitMsg.textContent = 'Urutan 1 & 2 dipakai pada pemeriksa aturan provinsi.';
    }

    el.scrollToComparison.disabled = selected.length === 0;

    if (selected.length === 0) {
      el.selectedChips.innerHTML = '<p class="empty-chips-note">Belum ada prodi dipilih. Pilih dari hasil pencarian.</p>';
      return;
    }

    el.selectedChips.innerHTML = selected.map((p, idx) => {
      const s = SERIES_STYLES[idx];
      const orderLabel = idx < 2 ? ('Pil. ' + (idx + 1)) : 'Pembanding 3';
      const canMoveLeft = idx > 0;
      const canMoveRight = idx < selected.length - 1;
      return (
        '<div class="selected-chip ' + s.cls + '">' +
          '<span class="chip-swatch shape-' + s.shape + '" style="background:' + s.color + '" aria-hidden="true"></span>' +
          '<span class="chip-order">' + orderLabel + '</span>' +
          '<span class="chip-text" title="' + escapeHtml(p.name + ' (' + formatDegree(p.degree) + '), ' + p.uni) + '">' +
            '<span class="chip-name-full">' + escapeHtml(p.name) + '</span>' +
            '<span class="chip-name-compact">' + escapeHtml(compactChipProgramName(p.name)) + '</span>' +
            ' · ' + escapeHtml(p.uniShort || p.uni) +
          '</span>' +
          '<span class="chip-actions">' +
            (canMoveLeft
              ? '<button type="button" class="chip-btn" data-move-left="' + p.id + '" title="Geser ke kiri (ubah urutan pilihan)" aria-label="Geser ' + escapeHtml(p.name) + ' ke kiri">&larr;</button>'
              : '') +
            (canMoveRight
              ? '<button type="button" class="chip-btn" data-move-right="' + p.id + '" title="Geser ke kanan (ubah urutan pilihan)" aria-label="Geser ' + escapeHtml(p.name) + ' ke kanan">&rarr;</button>'
              : '') +
            '<button type="button" class="chip-btn chip-btn-remove" data-remove-id="' + p.id + '" title="Hapus dari perbandingan" aria-label="Hapus ' + escapeHtml(p.name) + '">&times;</button>' +
          '</span>' +
        '</div>'
      );
    }).join('');
  }

  /* ---------- RENDER: SEARCH ---------- */
  function initialResultLimit() {
    return window.matchMedia && window.matchMedia('(max-width: 639px)').matches
      ? MOBILE_INITIAL_RESULTS
      : INITIAL_RESULTS;
  }

  function filterPrograms() {
    const q = state.query.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    const deg = state.filterDegree;
    const prov = state.filterProvince;

    const matches = [];
    for (let i = 0; i < state.programs.length; i++) {
      const p = state.programs[i];
      if (deg && p.degree !== deg) continue;
      if (prov && p.province !== prov) continue;
      if (tokens.length > 0) {
        let ok = true;
        for (let t = 0; t < tokens.length; t++) {
          if (p._search.indexOf(tokens[t]) === -1) {
            ok = false;
            break;
          }
        }
        if (!ok) continue;
      }
      matches.push(p);
    }

    // Prioritize exact/prefix match on name or uniShort when searching
    if (q) {
      matches.sort((a, b) => {
        const aNameStart = a.name.toLowerCase().startsWith(q) ? 0 : 1;
        const bNameStart = b.name.toLowerCase().startsWith(q) ? 0 : 1;
        if (aNameStart !== bNameStart) return aNameStart - bNameStart;
        const aShort = (a.uniShort || '').toLowerCase() === q ? 0 : 1;
        const bShort = (b.uniShort || '').toLowerCase() === q ? 0 : 1;
        if (aShort !== bShort) return aShort - bShort;
        return a.name.localeCompare(b.name, 'id');
      });
    }

    return matches;
  }

  function renderSearch() {
    const matches = filterPrograms();
    const total = matches.length;
    const shown = matches.slice(0, state.resultLimit);
    const atLimit = state.selectedIds.length >= MAX_SELECTED;

    if (total === 0) {
      el.searchSummary.textContent = 'Tidak ada prodi yang cocok dengan filter saat ini.';
      el.searchResults.innerHTML = '<div class="empty-state">Coba ubah kata kunci atau reset filter jenjang/provinsi.</div>';
      el.searchMore.hidden = true;
      el.searchMore.innerHTML = '';
      return;
    }

    if (total > shown.length) {
      el.searchSummary.textContent = 'Menampilkan ' + formatInt(shown.length) + ' dari ' + formatInt(total) + ' prodi cocok.';
    } else {
      el.searchSummary.textContent = 'Menampilkan ' + formatInt(total) + ' prodi cocok.';
    }

    el.searchResults.innerHTML = shown.map(p => {
      const isSelected = state.selectedIds.includes(p.id);
      const cap2026 = getCapacity2026(p);
      const capText = (cap2026 !== null && cap2026 !== undefined)
        ? ('Daya tampung 2026: ' + formatInt(cap2026) + ' kursi')
        : 'Daya tampung 2026: belum tersedia';

      const ptkinBadge = p.uniStatus === 'inferensi_ptkin_belum_terverifikasi'
        ? '<span class="badge badge-warn">PTKIN inferensi</span>'
        : '';

      const btnLabel = isSelected ? 'Terpilih (Hapus)' : 'Pilih';
      const btnCls = isSelected ? 'btn btn-sm btn-selected' : 'btn btn-sm btn-ghost';
      const disabledAttr = (!isSelected && atLimit) ? ' disabled title="Maksimal 3 prodi"' : '';

      return (
        '<div class="result-row' + (isSelected ? ' is-selected' : '') + '">' +
          '<div class="result-main">' +
            '<div class="result-title-line">' +
              '<span class="result-name">' + escapeHtml(p.name) + '</span>' +
              '<span class="result-degree">' + escapeHtml(formatDegree(p.degree)) + '</span>' +
              ptkinBadge +
            '</div>' +
            '<div class="result-sub">' + escapeHtml(uniDisplay(p)) + '</div>' +
            '<div class="result-meta">' +
              '<span>' + escapeHtml(p.province) + '</span>' +
              '<span class="num">' + escapeHtml(capText) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="result-cta">' +
            '<button type="button" class="' + btnCls + '" data-toggle-id="' + p.id + '"' + disabledAttr + '>' + btnLabel + '</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    if (total > shown.length) {
      el.searchMore.hidden = false;
      el.searchMore.innerHTML = '<button type="button" class="btn btn-ghost" id="show-more-results">Tampilkan hasil lainnya</button>';
    } else {
      el.searchMore.hidden = true;
      el.searchMore.innerHTML = '';
    }
  }

  /* ---------- RENDER: COMPARISON TABLE ---------- */
  function renderAccredCell(p) {
    const st = ACCRED_STATUS_MAP[p.accredStatus] || { label: p.accredStatus || 'belum ada', cls: 'badge-neutral' };
    const grade = p.accred ? ('<strong>' + escapeHtml(p.accred) + '</strong>') : '<span class="muted-note">Belum tercatat</span>';
    return (
      '<div class="cell-stack">' +
        '<div>' + grade + '</div>' +
        '<div><span class="badge ' + st.cls + '">' + escapeHtml(st.label) + '</span></div>' +
        '<span class="muted-note">Akreditasi institusi PTN, bukan akreditasi prodi</span>' +
      '</div>'
    );
  }

  function renderProdiAccredCell() {
    return (
      '<div class="cell-stack">' +
        '<div><span class="badge badge-neutral">belum tersedia</span></div>' +
        '<span class="muted-note">Akreditasi program studi (BAN-PT / LAM) belum masuk dataset</span>' +
      '</div>'
    );
  }

  function renderUktCell(p) {
    if (!p.ukt) {
      return '<span class="muted-note">Belum tersedia</span>';
    }
    const range = '<strong class="num">' + formatRupiah(p.ukt.mn) + ' – ' + formatRupiah(p.ukt.mx) + '</strong>';
    const metaParts = [];
    if (p.ukt.n) metaParts.push(p.ukt.n + ' golongan');
    metaParts.push(p.ukt.yrs ? ('Tahun ' + p.ukt.yrs) : 'Tahun rujukan belum tercantum');
    return (
      '<div class="cell-stack">' +
        '<div>' + range + '</div>' +
        '<span class="muted-note">' + escapeHtml(metaParts.join(' · ')) + '</span>' +
      '</div>'
    );
  }

  function renderSubjectsCell(p) {
    const subj = p.subjects || {};
    const merdeka = Array.isArray(subj.merdeka) ? subj.merdeka : [];
    const mainHtml = merdeka.length > 0
      ? '<ul class="subject-list">' + merdeka.map(s => '<li>' + escapeHtml(s) + '</li>').join('') + '</ul>'
      : '<span class="muted-note">Belum ada data mapel pendukung</span>';

    const otherKeys = [
      ['k13_ipa', 'K13 IPA'],
      ['k13_ips', 'K13 IPS'],
      ['k13_bahasa', 'K13 Bahasa'],
      ['smk', 'SMK']
    ].filter(([k]) => Array.isArray(subj[k]) && subj[k].length > 0);

    if (otherKeys.length === 0) return mainHtml;

    const detailsHtml =
      '<details class="cell-details">' +
        '<summary>Kurikulum lain (K13 / SMK)</summary>' +
        '<dl>' +
          otherKeys.map(([k, lbl]) => '<dt>' + lbl + '</dt><dd>' + escapeHtml(subj[k].join(', ')) + '</dd>').join('') +
        '</dl>' +
      '</details>';

    return mainHtml + detailsHtml;
  }

  function renderReqsCell(p) {
    const reqs = Array.isArray(p.reqs) ? p.reqs : [];
    if (reqs.length === 0) {
      return '<span class="muted-note">Tidak tercatat di dataset. Cek laman resmi PTN.</span>';
    }
    return '<ul class="req-list">' + reqs.map(r => {
      const pathBadge = r.pathway ? (' <span class="req-path">(' + escapeHtml(r.pathway) + ')</span>') : '';
      return '<li>' + escapeHtml(r.description || r.kind || 'Syarat khusus') + pathBadge + '</li>';
    }).join('') + '</ul>';
  }

  function renderComparisonTable() {
    const selected = getSelectedPrograms();
    if (selected.length === 0) {
      el.compareContainer.innerHTML = '<div class="empty-state">Pilih minimal 1 prodi dari kotak pencarian di atas untuk melihat tabel perbandingan.</div>';
      return;
    }

    const headerCols = selected.map((p, idx) => {
      const s = SERIES_STYLES[idx];
      const orderLabel = idx < 2 ? ('Pilihan ' + (idx + 1)) : 'Pembanding 3';
      return (
        '<th scope="col" class="' + s.cls + '">' +
          '<div class="col-head-top">' +
            '<span class="chip-swatch shape-' + s.shape + '" style="background:' + s.color + '" aria-hidden="true"></span>' +
            '<span class="chip-order">' + orderLabel + '</span>' +
          '</div>' +
          '<span class="col-prodi-name">' + escapeHtml(p.name) + '</span>' +
          '<span class="col-prodi-uni">' + escapeHtml(p.uniShort || p.uni) + ' · ' + escapeHtml(formatDegree(p.degree)) + '</span>' +
        '</th>'
      );
    }).join('');

    const rows = [
      {
        group: 'Identitas prodi',
        label: 'PTN',
        render: p => {
          const ptkin = p.uniStatus === 'inferensi_ptkin_belum_terverifikasi'
            ? '<div><span class="badge badge-warn">PTKIN inferensi, belum terverifikasi</span></div>'
            : '';
          const city = p.city ? ('<span class="muted-note">Kota/Kab.: ' + escapeHtml(p.city) + '</span>') : '';
          return '<div class="cell-stack"><strong>' + escapeHtml(uniDisplay(p)) + '</strong>' + city + ptkin + '</div>';
        }
      },
      {
        group: 'Identitas prodi',
        label: 'Provinsi',
        render: p => escapeHtml(p.province || 'Belum tercatat')
      },
      {
        group: 'Identitas prodi',
        label: 'Jenjang',
        render: p => escapeHtml(formatDegree(p.degree))
      },
      {
        group: 'Identitas prodi',
        label: 'Kelompok ilmu',
        render: p => escapeHtml(p.group || 'Belum tercatat')
      },
      {
        group: 'Data penerimaan',
        label: 'Portofolio',
        render: p => p.portfolio === 1
          ? '<span class="badge badge-warn">Ya, wajib portofolio</span>'
          : 'Tidak'
      },
      {
        group: 'Biaya dan status',
        label: 'Akreditasi institusi',
        render: p => renderAccredCell(p)
      },
      {
        group: 'Biaya dan status',
        label: 'Akreditasi prodi',
        cls: 'row-prodi-accred',
        render: () => renderProdiAccredCell()
      },
      {
        group: 'Biaya dan status',
        label: 'UKT per semester',
        render: p => renderUktCell(p)
      },
      {
        group: 'Mapel dan syarat',
        label: 'Mapel pendukung (Kurikulum Merdeka)',
        render: p => renderSubjectsCell(p)
      },
      {
        group: 'Mapel dan syarat',
        label: 'Syarat khusus',
        render: p => renderReqsCell(p)
      }
    ];

    let lastGroup = '';
    const bodyHtml = rows.map(row => {
      const groupHtml = row.group !== lastGroup
        ? '<tr class="compare-group"><th colspan="' + (selected.length + 1) + '">' + escapeHtml(row.group) + '</th></tr>'
        : '';
      lastGroup = row.group;
      return groupHtml +
        '<tr' + (row.cls ? ' class="' + row.cls + '"' : '') + '>' +
          '<th scope="row" class="attr-col">' + escapeHtml(row.label) + '</th>' +
          selected.map(p => '<td>' + row.render(p) + '</td>').join('') +
        '</tr>';
    }).join('');

    const groups = [];
    rows.forEach(row => {
      let group = groups.find(item => item.name === row.group);
      if (!group) {
        group = { name: row.group, rows: [] };
        groups.push(group);
      }
      group.rows.push(row);
    });
    const mobileAccordionHtml = groups.map((group, groupIndex) => {
      const programNames = selected.map((p, idx) =>
        '<span class="compare-mobile-program"><strong>Pilihan ' + (idx + 1) + '</strong><span>' +
        escapeHtml(p.name) + ' · ' + escapeHtml(p.uniShort || p.uni) + '</span></span>'
      ).join('');
      const groupRows = group.rows.map(row =>
        '<div class="compare-mobile-row' + (row.cls ? ' ' + row.cls : '') + '">' +
          '<div class="compare-mobile-label">' + escapeHtml(row.label) + '</div>' +
          '<div class="compare-mobile-values">' + selected.map((p, idx) =>
            '<div class="compare-mobile-value"><span class="compare-mobile-value-order">Pilihan ' + (idx + 1) + '</span><div>' + row.render(p) + '</div></div>'
          ).join('') + '</div>' +
        '</div>'
      ).join('');
      return '<details class="compare-mobile-group"' + (groupIndex === 0 ? ' open' : '') + '>' +
        '<summary>' + escapeHtml(group.name) + '</summary>' +
        '<div class="compare-mobile-programs">' + programNames + '</div>' +
        '<div class="compare-mobile-rows">' + groupRows + '</div>' +
      '</details>';
    }).join('');

    el.compareContainer.innerHTML =
      '<div class="table-scroll compare-desktop" tabindex="0" aria-label="Tabel perbandingan program studi">' +
        '<table class="compare-table">' +
          '<thead><tr><th scope="col" class="attr-col">Atribut</th>' + headerCols + '</tr></thead>' +
          '<tbody>' + bodyHtml + '</tbody>' +
        '</table>' +
      '</div>' +
      '<div class="compare-mobile-accordion" aria-label="Kelompok perbandingan program studi">' +
        mobileAccordionHtml +
      '</div>';
  }

  /* ---------- RENDER: SVG TREND CHART ---------- */
  function computeNiceScale(maxVal, isRatio) {
    if (!Number.isFinite(maxVal) || maxVal <= 0) {
      return { max: isRatio ? 10 : 100, ticks: isRatio ? [0, 5, 10] : [0, 50, 100] };
    }
    const targetTicks = 4;
    const rawStep = maxVal / targetTicks;
    const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const residual = rawStep / magnitude;
    let niceStep;
    if (residual <= 1) niceStep = 1 * magnitude;
    else if (residual <= 2) niceStep = 2 * magnitude;
    else if (residual <= 2.5) niceStep = 2.5 * magnitude;
    else if (residual <= 5) niceStep = 5 * magnitude;
    else niceStep = 10 * magnitude;

    const niceMax = Math.ceil((maxVal * 1.08) / niceStep) * niceStep;
    const ticks = [];
    for (let v = 0; v <= niceMax + niceStep * 0.001; v += niceStep) {
      ticks.push(Math.round(v * 1000) / 1000);
    }
    return { max: niceMax, ticks };
  }

  function markerSvg(shape, cx, cy, color) {
    if (shape === 'square') {
      return '<rect x="' + (cx - 4.5) + '" y="' + (cy - 4.5) + '" width="9" height="9" fill="' + color + '" stroke="#ffffff" stroke-width="1.8" />';
    }
    if (shape === 'diamond') {
      const pts = [
        cx + ',' + (cy - 5.5),
        (cx + 5.5) + ',' + cy,
        cx + ',' + (cy + 5.5),
        (cx - 5.5) + ',' + cy
      ].join(' ');
      return '<polygon points="' + pts + '" fill="' + color + '" stroke="#ffffff" stroke-width="1.6" />';
    }
    return '<circle cx="' + cx + '" cy="' + cy + '" r="4.6" fill="' + color + '" stroke="#ffffff" stroke-width="1.8" />';
  }

  function renderMetricDefinition() {
    const meta = METRIC_META[state.metric];
    if (state.metric === 'ratio') {
      el.metricDefinition.innerHTML =
        '<p><strong>Definisi peminat per kursi:</strong> ' + escapeHtml(meta.detail) + '</p>';
    } else {
      el.metricDefinition.innerHTML =
        '<p><strong>' + escapeHtml(meta.label) + ':</strong> ' + escapeHtml(meta.detail) + '</p>' +
        '<p><strong>Catatan metrik utama:</strong> Peminat per kursi = jumlah peminat dibagi daya tampung tahun yang sama (bukan peluang lolos pribadi).</p>';
    }
  }

  function renderChartAndHistory() {
    renderMetricDefinition();
    const selected = getSelectedPrograms();

    if (selected.length === 0) {
      el.chartLegend.innerHTML = '';
      el.chartWrap.innerHTML = '<div class="empty-state">Pilih minimal 1 prodi untuk menampilkan grafik tren 2021–2026.</div>';
      el.historyTableWrap.innerHTML = '<div class="empty-state">Belum ada data historis untuk ditampilkan.</div>';
      return;
    }

    // Legend
    el.chartLegend.innerHTML = selected.map((p, idx) => {
      const s = SERIES_STYLES[idx];
      return (
        '<span class="legend-item">' +
          '<span class="chip-swatch shape-' + s.shape + '" style="background:' + s.color + '" aria-hidden="true"></span>' +
          '<span>' + escapeHtml(p.name) + ' (' + escapeHtml(p.uniShort || p.uni) + ')</span>' +
        '</span>'
      );
    }).join('') +
      '<span class="legend-item legend-era">' +
        '<span class="legend-era-swatch" aria-hidden="true"></span>' +
        '<span>Era SNMPTN (2021–2022)</span>' +
      '</span>';

    // Prepare series points
    const seriesList = selected.map((p, idx) => {
      const hMap = getHistMap(p);
      const pts = YEARS.map(yr => {
        const row = hMap.get(yr) || null;
        return {
          year: yr,
          row: row,
          value: getMetricValue(row, state.metric)
        };
      });
      return { program: p, style: SERIES_STYLES[idx], points: pts };
    });

    let maxVal = 0;
    let hasAnyValue = false;
    seriesList.forEach(s => {
      s.points.forEach(pt => {
        if (pt.value !== null && Number.isFinite(pt.value)) {
          hasAnyValue = true;
          if (pt.value > maxVal) maxVal = pt.value;
        }
      });
    });

    if (!hasAnyValue) {
      el.chartWrap.innerHTML = '<div class="empty-state">Tidak ada data ' + escapeHtml(METRIC_META[state.metric].label.toLowerCase()) + ' yang tersedia pada 2021–2026 untuk prodi terpilih.</div>';
      renderHistoryTable(selected);
      return;
    }

    // Responsive 1:1 coordinate width so labels remain legible on 360px phones
    const containerWidth = Math.max(320, Math.floor(el.chartWrap.clientWidth || 720));
    const width = Math.min(960, containerWidth);
    const isNarrow = width < 480;
    const height = isNarrow ? 310 : 350;
    const pad = {
      top: 44,
      right: isNarrow ? 30 : 40,
      bottom: 42,
      left: isNarrow ? 48 : 62
    };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const isRatio = state.metric === 'ratio';
    const scale = computeNiceScale(maxVal, isRatio);

    const xForIndex = idx => pad.left + (idx / (YEARS.length - 1)) * plotW;
    const yForVal = val => pad.top + plotH - (val / scale.max) * plotH;

    // Shaded SNMPTN era band: covers 2021 (idx 0) through halfway between 2022 (idx 1) and 2023 (idx 2)
    const stepX = plotW / (YEARS.length - 1);
    const snmptnEndX = xForIndex(1) + stepX * 0.5;
    const snmptnBandX = Math.max(pad.left, xForIndex(0) - stepX * 0.25);
    const snmptnBandW = snmptnEndX - snmptnBandX;

    let svgParts = [];
    svgParts.push(
      '<svg class="chart-svg" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Grafik tren ' +
      escapeHtml(METRIC_META[state.metric].label) + ' tahun 2021 hingga 2026">'
    );

    // Era SNMPTN band (arsir)
    svgParts.push(
      '<defs><pattern id="era-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
      '<rect width="6" height="6" fill="#f3f2ee" /><line x1="0" y1="0" x2="0" y2="6" stroke="#c4c0b3" stroke-width="1.2" />' +
      '</pattern></defs>'
    );
    svgParts.push(
      '<rect x="' + snmptnBandX.toFixed(1) + '" y="' + pad.top + '" width="' + snmptnBandW.toFixed(1) +
      '" height="' + plotH + '" fill="url(#era-hatch)" />'
    );
    svgParts.push(
      '<line x1="' + snmptnEndX.toFixed(1) + '" y1="' + (pad.top - 14) + '" x2="' + snmptnEndX.toFixed(1) +
      '" y2="' + (pad.top + plotH) + '" stroke="#8d8a7e" stroke-dasharray="4 3" stroke-width="1" />'
    );
    svgParts.push(
      '<text x="' + (snmptnBandX + 4).toFixed(1) + '" y="' + (pad.top - 18) +
      '" font-size="' + (isNarrow ? 10 : 12) + '" font-weight="600" fill="#4a4741">' +
      (isNarrow ? 'SNMPTN 21–22' : 'Era SNMPTN (2021–2022)') + '</text>'
    );
    svgParts.push(
      '<text x="' + (snmptnEndX + 8).toFixed(1) + '" y="' + (pad.top - 18) +
      '" font-size="' + (isNarrow ? 10 : 12) + '" font-weight="600" fill="#4a4741">' +
      (isNarrow ? 'SNBP 23–26' : 'Era SNBP (2023–2026)') + '</text>'
    );

    // Horizontal gridlines & Y labels
    scale.ticks.forEach(tickVal => {
      const y = yForVal(tickVal);
      const tickText = isRatio ? (Number.isInteger(tickVal) ? nfInt.format(tickVal) : formatRatio(tickVal)) : formatInt(tickVal);
      svgParts.push(
        '<line x1="' + pad.left + '" y1="' + y.toFixed(1) + '" x2="' + (width - pad.right) + '" y2="' + y.toFixed(1) +
        '" stroke="' + (tickVal === 0 ? '#a1a1aa' : '#e4e2db') + '" stroke-width="' + (tickVal === 0 ? '1.2' : '1') + '" />'
      );
      svgParts.push(
        '<text x="' + (pad.left - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="' + (isNarrow ? 11 : 12) +
        '" fill="#52525b">' + escapeHtml(tickText) + '</text>'
      );
    });

    // X-axis year ticks
    YEARS.forEach((yr, idx) => {
      const x = xForIndex(idx);
      svgParts.push(
        '<line x1="' + x.toFixed(1) + '" y1="' + (pad.top + plotH) + '" x2="' + x.toFixed(1) + '" y2="' + (pad.top + plotH + 5) +
        '" stroke="#a1a1aa" stroke-width="1" />'
      );
      svgParts.push(
        '<text x="' + x.toFixed(1) + '" y="' + (pad.top + plotH + 22) + '" text-anchor="middle" font-size="' + (isNarrow ? 12 : 13) +
        '" font-weight="600" fill="#27272a">' + yr + '</text>'
      );
    });

    // Draw line segments per series, STRICTLY breaking across nulls
    seriesList.forEach(s => {
      const segments = [];
      let currentSeg = [];
      s.points.forEach((pt, idx) => {
        if (pt.value === null) {
          if (currentSeg.length >= 2) segments.push(currentSeg);
          currentSeg = [];
          return;
        }
        currentSeg.push({ x: xForIndex(idx), y: yForVal(pt.value) });
      });
      if (currentSeg.length >= 2) segments.push(currentSeg);

      if (segments.length > 0) {
        const pathD = segments.map(seg =>
          seg.map((pt, i) => (i === 0 ? 'M ' : 'L ') + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1)).join(' ')
        ).join(' ');
        svgParts.push(
          '<path d="' + pathD + '" fill="none" stroke="' + s.style.color +
          '" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" />'
        );
      }
    });

    // Collect label placements per year column to prevent overlapping text labels
    const labelPlacements = [];
    YEARS.forEach((yr, yearIdx) => {
      const colLabels = [];
      seriesList.forEach((s, sIdx) => {
        const pt = s.points[yearIdx];
        if (pt.value === null) return;
        const x = xForIndex(yearIdx);
        const y = yForVal(pt.value);
        colLabels.push({
          x,
          y,
          labelY: Math.max(pad.top + 10, y - 10),
          text: isRatio ? formatRatio(pt.value) : formatInt(pt.value),
          color: s.style.color,
          seriesIdx: sIdx
        });
      });

      // Sort top-to-bottom by raw y and separate overlapping labels cleanly
      colLabels.sort((a, b) => a.y - b.y);
      const minGap = isNarrow ? 13 : 14;
      if (colLabels.length === 2 && (colLabels[1].labelY - colLabels[0].labelY < minGap)) {
        colLabels[0].labelY = Math.max(pad.top + 10, colLabels[0].y - 11);
        colLabels[1].labelY = Math.min(pad.top + plotH - 4, colLabels[1].y + 17);
      } else {
        for (let i = 1; i < colLabels.length; i++) {
          if (colLabels[i].labelY - colLabels[i - 1].labelY < minGap) {
            colLabels[i].labelY = Math.min(pad.top + plotH - 4, colLabels[i - 1].labelY + minGap);
          }
        }
      }
      colLabels.forEach(item => labelPlacements.push(item));
    });

    // Draw markers and interactive hit targets
    seriesList.forEach((s, sIdx) => {
      s.points.forEach((pt, yearIdx) => {
        if (pt.value === null) return;
        const x = xForIndex(yearIdx);
        const y = yForVal(pt.value);
        svgParts.push(markerSvg(s.style.shape, x, y, s.style.color));
        svgParts.push(
          '<circle class="chart-point-hit" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) +
          '" r="13" fill="transparent" tabindex="0" data-sidx="' + sIdx + '" data-yidx="' + yearIdx + '"' +
          ' aria-label="' + escapeHtml(s.program.name + ' ' + pt.year + ': ' + (isRatio ? formatRatio(pt.value) : formatInt(pt.value)) + ' ' + METRIC_META[state.metric].unit) + '" />'
        );
      });
    });

    // Draw value labels with subtle white halo for readability
    labelPlacements.forEach(lbl => {
      svgParts.push(
        '<text x="' + lbl.x.toFixed(1) + '" y="' + lbl.labelY.toFixed(1) +
        '" text-anchor="middle" font-size="' + (isNarrow ? 11 : 12) + '" font-weight="700" fill="' + lbl.color +
        '" stroke="#ffffff" stroke-width="3" paint-order="stroke">' + escapeHtml(lbl.text) + '</text>'
      );
    });

    svgParts.push('</svg>');
    el.chartWrap.innerHTML = svgParts.join('');

    // Wire hover/focus tooltip on points
    const hits = el.chartWrap.querySelectorAll('.chart-point-hit');
    hits.forEach(hit => {
      const showTip = () => {
        const sIdx = Number(hit.getAttribute('data-sidx'));
        const yIdx = Number(hit.getAttribute('data-yidx'));
        const s = seriesList[sIdx];
        const pt = s.points[yIdx];
        const r = pt.row;
        const ratioVal = computeRatio(r);

        el.chartTooltip.innerHTML =
          '<strong>' + escapeHtml(s.program.name) + ' (' + escapeHtml(s.program.uniShort || s.program.uni) + ')</strong>' +
          '<div>' + pt.year + ' · ' + escapeHtml(r ? r.pathway : '') + '</div>' +
          '<div class="num">Daya tampung: ' + numCellHtml(r && r.capacity) + '</div>' +
          '<div class="num">Peminat: ' + numCellHtml(r && r.applicants) + '</div>' +
          '<div class="num">Diterima: ' + numCellHtml(r && r.accepted) + '</div>' +
          '<div class="num">Peminat per kursi: ' + numCellHtml(ratioVal, true) + '</div>';

        el.chartTooltip.hidden = false;

        const stageRect = el.chartStage.getBoundingClientRect();
        const hitRect = hit.getBoundingClientRect();
        const tipW = el.chartTooltip.offsetWidth || 210;
        const tipH = el.chartTooltip.offsetHeight || 110;
        let left = (hitRect.left - stageRect.left) + hitRect.width / 2 - tipW / 2;
        left = Math.max(8, Math.min(stageRect.width - tipW - 8, left));
        let top = (hitRect.top - stageRect.top) - tipH - 8;
        if (top < 6) top = (hitRect.bottom - stageRect.top) + 8;
        el.chartTooltip.style.left = left + 'px';
        el.chartTooltip.style.top = top + 'px';
      };

      const hideTip = () => {
        el.chartTooltip.hidden = true;
      };

      hit.addEventListener('mouseenter', showTip);
      hit.addEventListener('focus', showTip);
      hit.addEventListener('mouseleave', hideTip);
      hit.addEventListener('blur', hideTip);
    });

    renderHistoryTable(selected);
  }

  function decodeCaveats(caveatStr) {
    if (!caveatStr) return [];
    return caveatStr.split(';').map(k => k.trim()).filter(Boolean).map(k => CAVEAT_LABELS[k] || k);
  }

  function renderHistoryTable(selected) {
    let tbody = '';
    selected.forEach((p, idx) => {
      const s = SERIES_STYLES[idx];
      const hMap = getHistMap(p);
      tbody +=
        '<tr class="history-group-head">' +
          '<td colspan="7"><span class="group-label">' +
            '<span class="chip-swatch shape-' + s.shape + '" style="background:' + s.color + ';margin-right:0.45rem;vertical-align:middle" aria-hidden="true"></span>' +
            escapeHtml(p.name) + ' (' + escapeHtml(formatDegree(p.degree)) + '), ' + escapeHtml(uniDisplay(p)) +
          '</span></td>' +
        '</tr>';

      YEARS.forEach(yr => {
        const row = hMap.get(yr) || null;
        const pathway = row ? row.pathway : (yr <= 2022 ? 'SNMPTN' : 'SNBP');
        const ratio = computeRatio(row);
        const caveats = row ? decodeCaveats(row.caveat) : ['Tidak ada data pada tahun ini'];
        const caveatHtml = caveats.length
          ? '<ul class="caveat-list">' + caveats.map(c => '<li>' + escapeHtml(c) + '</li>').join('') + '</ul>'
          : '<span class="muted-note">Tidak ada catatan</span>';

        tbody +=
          '<tr class="' + (yr <= 2022 ? 'era-snmptn' : 'era-snbp') + '">' +
            '<td class="num"><strong>' + yr + '</strong><span class="year-path">' + escapeHtml(pathway) + '</span></td>' +
            '<td>' + escapeHtml(pathway) + '</td>' +
            '<td class="num">' + numCellHtml(row ? row.capacity : null) + '</td>' +
            '<td class="num">' + numCellHtml(row ? row.applicants : null) + '</td>' +
            '<td class="num">' + numCellHtml(row ? row.accepted : null) + '</td>' +
            '<td class="num">' + numCellHtml(ratio, true) + '</td>' +
            '<td>' + caveatHtml + '</td>' +
          '</tr>';
      });
    });

    el.historyTableWrap.innerHTML =
      '<div class="table-scroll" tabindex="0" aria-label="Tabel angka historis 2021 sampai 2026">' +
        '<table class="history-table">' +
          '<thead>' +
            '<tr>' +
              '<th scope="col">Tahun</th>' +
              '<th scope="col">Jalur</th>' +
              '<th scope="col" class="num">Daya tampung</th>' +
              '<th scope="col" class="num">Peminat</th>' +
              '<th scope="col" class="num">Diterima</th>' +
              '<th scope="col" class="num">Peminat / kursi</th>' +
              '<th scope="col">Catatan data</th>' +
            '</tr>' +
          '</thead>' +
          '<tbody>' + tbody + '</tbody>' +
        '</table>' +
      '</div>';
  }

  /* ---------- RENDER: UNKNOWNS PANEL ---------- */
  function renderUnknowns() {
    const selected = getSelectedPrograms();

    const generalBox =
      '<div class="unknown-box">' +
        '<h3>Batasan umum SNBP dan dataset</h3>' +
        '<details class="note-details"><summary>Lihat catatan</summary><ul>' +
          '<li><strong>Peminat dan diterima 2026 sangat terbatas:</strong> angka peminat dan diterima 2026 hanya tersedia untuk sekitar 20 prodi terlaris yang dirilis pada paparan resmi SNPMB (17 prodi di dataset ini). Sebagian besar prodi 2026 baru memuat daya tampung.</li>' +
          '<li><strong>Bobot penilaian PTN tidak diumumkan:</strong> rasio nilai rapor umum, bobot 2 mapel pendukung, indeks sekolah, prestasi, dan rekam jejak alumni bersifat tertutup di tiap PTN.</li>' +
          '<li><strong>Riwayat bukan prediksi:</strong> tren 2021–2026 (termasuk era SNMPTN 2021–2022 yang aturan pilihannya berbeda) tidak menjamin tingkat persaingan atau hasil seleksi 2027.</li>' +
          '<li><strong>Belum ada kuota sekolah 2027 dan akreditasi prodi:</strong> kelayakan siswa bergantung pada kuota sekolah 2027 (terbit 29 Des 2026), dan akreditasi yang tampil masih tingkat institusi PTN.</li>' +
        '</ul></details>' +
      '</div>';

    let specificItems = [];
    if (selected.length === 0) {
      specificItems.push('Pilih 1 sampai 3 prodi untuk melihat celah data tiap program studi.');
    } else {
      selected.forEach(p => {
        const label = p.name + ' (' + (p.uniShort || p.uni) + ')';
        const hMap = getHistMap(p);
        const h2026 = hMap.get(2026);
        const gaps = [];

        if (!h2026 || h2026.applicants === null) {
          gaps.push('data tidak tersedia: peminat/diterima 2026 (hanya 20 prodi terlaris yang punya angkanya)');
        }
        const missingYears = YEARS.filter(y => !hMap.has(y));
        if (missingYears.length > 0) {
          gaps.push('tidak ada catatan riwayat pada tahun ' + missingYears.join(', '));
        }
        if (!p.ukt) {
          gaps.push('belum ada data UKT');
        } else if (!p.ukt.yrs) {
          gaps.push('tahun rujukan UKT belum tercantum');
        }
        if (p.accredStatus && p.accredStatus !== 'terverifikasi_sk') {
          const stLabel = (ACCRED_STATUS_MAP[p.accredStatus] || {}).label || p.accredStatus;
          gaps.push('status akreditasi institusi: ' + stLabel);
        }
        if (p.uniStatus === 'inferensi_ptkin_belum_terverifikasi') {
          gaps.push('keikutsertaan PTKIN masih berupa inferensi belum terverifikasi');
        }
        if (!p.reqs || p.reqs.length === 0) {
          gaps.push('syarat khusus tidak tercatat di dataset (perlu verifikasi langsung ke PTN)');
        }

        const exceedYears = (p.hist || [])
          .filter(r => r[5] && r[5].indexOf('diterima_melebihi_daya_tampung') !== -1)
          .map(r => r[0]);
        if (exceedYears.length > 0) {
          gaps.push('diterima tercatat melebihi daya tampung pada ' + exceedYears.join(', '));
        }

        specificItems.push(
          '<strong>' + escapeHtml(label) + ':</strong> ' + escapeHtml(gaps.join('; ')) + '.'
        );
      });
    }

    const specificBox =
      '<div class="unknown-box">' +
        '<h3>Catatan untuk prodi yang dibandingkan</h3>' +
        '<details class="note-details"><summary>Lihat catatan</summary><ul>' + specificItems.map(item => '<li>' + item + '</li>').join('') + '</ul></details>' +
      '</div>';

    el.unknownsContent.innerHTML = generalBox + specificBox;
  }

  /* ---------- RENDER: PROVINCE RULE CHECKER ---------- */
  function renderRuleChecker() {
    const selected = getSelectedPrograms();
    const schoolProv = state.schoolProvince;
    const pil1 = selected[0] || null;
    const pil2 = selected[1] || null;

    let bannerHtml = '';
    if (!schoolProv) {
      bannerHtml =
        '<div class="rule-banner is-neutral">' +
          '<p class="rule-banner-title">Pilih provinsi sekolah asal dulu</p>' +
          '<p>Pilih provinsi tempat sekolah Anda berada, lalu aturan lokasi PTN untuk Pilihan 1 dan 2 akan dicek.</p>' +
        '</div>';
    } else if (!pil1) {
      bannerHtml =
        '<div class="rule-banner is-neutral">' +
          '<p class="rule-banner-title">Belum ada prodi dipilih</p>' +
          '<p>Tambahkan 1 atau 2 prodi dari pencarian untuk mengecek aturan provinsi.</p>' +
        '</div>';
    } else if (!pil2) {
      bannerHtml =
        '<div class="rule-banner is-ok">' +
          '<p class="rule-banner-title">Sesuai aturan provinsi (1 pilihan)</p>' +
          '<p>Dengan 1 pilihan prodi saja, peserta bebas memilih PTN di provinsi mana pun. Pilihan 1 berada di <strong>' + escapeHtml(pil1.province) + '</strong> (sekolah asal: <strong>' + escapeHtml(schoolProv) + '</strong>).</p>' +
        '</div>';
    } else {
      const match1 = pil1.province === schoolProv;
      const match2 = pil2.province === schoolProv;

      if (match1 || match2) {
        const matchedLabels = [];
        if (match1) matchedLabels.push('Pilihan 1 (' + (pil1.uniShort || pil1.uni) + ')');
        if (match2) matchedLabels.push('Pilihan 2 (' + (pil2.uniShort || pil2.uni) + ')');

        bannerHtml =
          '<div class="rule-banner is-ok">' +
            '<p class="rule-banner-title">Sesuai aturan provinsi</p>' +
            '<p>' + escapeHtml(matchedLabels.join(' dan ')) + ' berada di provinsi yang sama dengan sekolah asal Anda (<strong>' + escapeHtml(schoolProv) + '</strong>). Ini pemeriksaan aturan administratif, bukan penilaian kelulusan.</p>' +
          '</div>';
      } else {
        bannerHtml =
          '<div class="rule-banner is-danger">' +
            '<p class="rule-banner-title">Peringatan aturan provinsi</p>' +
            '<p>Kedua pilihan berada di luar provinsi sekolah asal (<strong>' + escapeHtml(schoolProv) + '</strong>): Pilihan 1 di <strong>' + escapeHtml(pil1.province) + '</strong> dan Pilihan 2 di <strong>' + escapeHtml(pil2.province) + '</strong>. Jika mendaftar 2 prodi di SNBP, minimal satu PTN harus seprovinsi dengan sekolah asal. Alternatifnya, pilih 1 prodi saja.</p>' +
          '</div>';
      }
    }

    const extraNote = selected.length > 2
      ? '<p class="muted-note">SNBP hanya membolehkan maksimal 2 pilihan. Prodi ke-3 ("' + escapeHtml(selected[2].name) + '") hanya untuk perbandingan. Pakai tombol panah di daftar atas untuk menukarnya ke Pilihan 1 atau 2.</p>'
      : '';

    const cardsHtml =
      '<div class="rule-choices-grid">' +
        renderChoiceCard('Pilihan 1 (dicek)', pil1, schoolProv) +
        renderChoiceCard('Pilihan 2 (dicek)', pil2, schoolProv) +
      '</div>';

    el.ruleResult.innerHTML = bannerHtml + cardsHtml + extraNote;
  }

  function renderChoiceCard(title, prog, schoolProv) {
    if (!prog) {
      return (
        '<div class="rule-choice-card">' +
          '<div class="rule-choice-label">' + escapeHtml(title) + '</div>' +
          '<div class="muted-note">Belum diisi</div>' +
        '</div>'
      );
    }
    let matchBadge = '';
    if (schoolProv) {
      matchBadge = prog.province === schoolProv
        ? ' <span class="rule-match is-same">(seprovinsi sekolah)</span>'
        : ' <span class="rule-match is-other">(luar provinsi sekolah)</span>';
    }
    return (
      '<div class="rule-choice-card">' +
        '<div class="rule-choice-label">' + escapeHtml(title) + '</div>' +
        '<div class="rule-choice-name">' + escapeHtml(prog.name) + ' (' + escapeHtml(formatDegree(prog.degree)) + ')</div>' +
        '<div class="rule-choice-prov">' + escapeHtml(uniDisplay(prog)) + '</div>' +
        '<div class="rule-choice-prov">Provinsi PTN: <strong>' + escapeHtml(prog.province) + '</strong>' + matchBadge + '</div>' +
      '</div>'
    );
  }

  /* ---------- RENDER: SCHEDULE CHECKLIST ---------- */
  function classifyScheduleItem(item) {
    const text = ((item.stage || '') + ' ' + (item.note || '')).toLowerCase();
    const isSnbt = text.indexOf('utbk') !== -1 || text.indexOf('snbt') !== -1;
    const isSnbp =
      text.indexOf('snbp') !== -1 ||
      text.indexOf('kuota') !== -1 ||
      text.indexOf('pdss') !== -1 ||
      (text.indexOf('sanggah') !== -1 && !isSnbt) ||
      (text.indexOf('registrasi akun snpmb siswa') !== -1 && !isSnbt);
    if (isSnbt && !isSnbp) return 'snbt';
    if (isSnbp && !isSnbt) return 'snbp';
    return 'umum';
  }

  function scheduleItemKey(item, idx) {
    return idx + '|' + (item.stage || '') + '|' + (item.starts_on || '');
  }

  function renderSchedule() {
    const schedule = (state.data && state.data.schedule) ? state.data.schedule : [];
    const total = schedule.length;
    const checkedCount = schedule.reduce((acc, item, idx) => acc + (state.checkedSchedule.has(scheduleItemKey(item, idx)) ? 1 : 0), 0);
    el.scheduleProgress.textContent = checkedCount + '/' + total + ' ditandai';

    const itemsWithIdx = schedule.map((item, idx) => ({
      item,
      idx,
      key: scheduleItemKey(item, idx),
      cat: classifyScheduleItem(item)
    })).filter(entry => {
      if (state.schedFilter === 'all') return true;
      if (state.schedFilter === 'snbp') return entry.cat === 'snbp' || entry.cat === 'umum';
      if (state.schedFilter === 'snbt') return entry.cat === 'snbt' || entry.cat === 'umum';
      return true;
    });

    if (itemsWithIdx.length === 0) {
      el.scheduleList.innerHTML = '<div class="empty-state">Tidak ada jadwal pada filter ini.</div>';
      return;
    }

    el.scheduleList.innerHTML = itemsWithIdx.map(({ item, key, cat }) => {
      const done = state.checkedSchedule.has(key);
      const catLabel = cat === 'snbp' ? 'SNBP' : (cat === 'snbt' ? 'UTBK-SNBT' : 'Umum');
      return (
        '<div class="schedule-item' + (done ? ' is-done' : '') + '">' +
          '<input type="checkbox" class="schedule-checkbox" data-sched-key="' + escapeHtml(key) + '"' + (done ? ' checked' : '') + ' aria-label="Tandai ' + escapeHtml(item.stage) + '">' +
          '<span class="schedule-body">' +
            '<span class="schedule-top">' +
              '<span class="schedule-stage">' + escapeHtml(item.stage) + '<span class="schedule-track">' + catLabel + '</span></span>' +
              '<span class="schedule-date num">' + escapeHtml(formatDateRange(item.starts_on, item.ends_on)) + '</span>' +
            '</span>' +
            (item.note ? '<details class="schedule-details"><summary>Lihat catatan</summary><p class="schedule-note">' + escapeHtml(item.note) + '</p></details>' : '') +
          '</span>' +
        '</div>'
      );
    }).join('');
  }

  /* ---------- SELECTION MUTATIONS ---------- */
  function toggleProgram(id) {
    state.usingDefaults = false;
    const idx = state.selectedIds.indexOf(id);
    if (idx !== -1) {
      state.selectedIds.splice(idx, 1);
    } else {
      if (state.selectedIds.length >= MAX_SELECTED) return;
      state.selectedIds.push(id);
    }
    renderAllDependent();
  }

  function moveProgram(id, delta) {
    state.usingDefaults = false;
    const idx = state.selectedIds.indexOf(id);
    const nextIdx = idx + delta;
    if (idx === -1 || nextIdx < 0 || nextIdx >= state.selectedIds.length) return;
    const tmp = state.selectedIds[idx];
    state.selectedIds[idx] = state.selectedIds[nextIdx];
    state.selectedIds[nextIdx] = tmp;
    renderAllDependent();
  }

  function renderAllDependent() {
    renderSelectedTray();
    renderSearch();
    renderComparisonTable();
    renderChartAndHistory();
    renderUnknowns();
    renderRuleChecker();
  }

  /* ---------- EVENT LISTENERS ---------- */
  function bindEvents() {
    el.searchForm.addEventListener('submit', e => e.preventDefault());
    if (el.filterDetails) {
      el.filterDetails.open = !(window.matchMedia && window.matchMedia('(max-width: 639px)').matches);
    }
    if (el.datasetDetails) {
      el.datasetDetails.open = !(window.matchMedia && window.matchMedia('(max-width: 639px)').matches);
    }

    let searchTimer = null;
    el.searchInput.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        state.query = el.searchInput.value;
        state.resultLimit = initialResultLimit();
        renderSearch();
      }, 90);
    });

    el.filterDegree.addEventListener('change', () => {
      state.filterDegree = el.filterDegree.value;
      state.resultLimit = initialResultLimit();
      renderSearch();
    });

    el.filterProvince.addEventListener('change', () => {
      state.filterProvince = el.filterProvince.value;
      state.resultLimit = initialResultLimit();
      renderSearch();
    });

    el.resetFilters.addEventListener('click', () => {
      state.query = '';
      state.filterDegree = '';
      state.filterProvince = '';
      state.resultLimit = initialResultLimit();
      el.searchInput.value = '';
      el.filterDegree.value = '';
      el.filterProvince.value = '';
      renderSearch();
    });

    el.searchResults.addEventListener('click', e => {
      const btn = e.target.closest('[data-toggle-id]');
      if (!btn) return;
      toggleProgram(Number(btn.getAttribute('data-toggle-id')));
    });

    el.searchMore.addEventListener('click', e => {
      if (!e.target.closest('#show-more-results')) return;
      state.resultLimit += window.matchMedia && window.matchMedia('(max-width: 639px)').matches ? MOBILE_INITIAL_RESULTS : RESULTS_STEP;
      renderSearch();
    });

    el.scrollToComparison.addEventListener('click', () => {
      document.getElementById('bandingkan').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    el.selectedChips.addEventListener('click', e => {
      const rm = e.target.closest('[data-remove-id]');
      if (rm) {
        toggleProgram(Number(rm.getAttribute('data-remove-id')));
        return;
      }
      const left = e.target.closest('[data-move-left]');
      if (left) {
        moveProgram(Number(left.getAttribute('data-move-left')), -1);
        return;
      }
      const right = e.target.closest('[data-move-right]');
      if (right) {
        moveProgram(Number(right.getAttribute('data-move-right')), 1);
      }
    });

    el.metricTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const nextMetric = tab.getAttribute('data-metric');
        if (!METRIC_META[nextMetric]) return;
        state.metric = nextMetric;
        el.metricTabs.forEach(t => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderChartAndHistory();
      });
    });

    el.schoolProvince.addEventListener('change', () => {
      state.schoolProvince = el.schoolProvince.value;
      renderRuleChecker();
    });

    el.schedFilterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        state.schedFilter = btn.getAttribute('data-sched-filter') || 'all';
        el.schedFilterBtns.forEach(b => b.classList.toggle('is-active', b === btn));
        renderSchedule();
      });
    });

    el.scheduleList.addEventListener('change', e => {
      const cb = e.target.closest('[data-sched-key]');
      if (!cb) return;
      const key = cb.getAttribute('data-sched-key');
      if (cb.checked) state.checkedSchedule.add(key);
      else state.checkedSchedule.delete(key);
      saveChecklistToStorage();
      renderSchedule();
    });

    el.resetChecklist.addEventListener('click', () => {
      state.checkedSchedule.clear();
      saveChecklistToStorage();
      renderSchedule();
    });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (state.data) renderChartAndHistory();
      }, 150);
    });
  }

  /* ---------- INIT ---------- */
  async function init() {
    loadChecklistFromStorage();
    bindEvents();

    try {
      const resp = await fetch('data.json');
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const json = await resp.json();

      state.data = json;
      state.programs = (json.programs || []).map(p => {
        p._search = [
          p.name,
          p.uni,
          p.uniShort,
          p.city,
          p.province,
          p.group,
          p.degree,
          p.code
        ].filter(Boolean).join(' ').toLowerCase();
        state.byId.set(p.id, p);
        return p;
      });

      const progCount = (json.counts && json.counts.programs) || state.programs.length;
      const uniCount = (json.counts && json.counts.universities) || 0;
      const genDate = json.generated ? formatIsoDate(json.generated) : '-';

      el.datasetMeta.textContent = formatInt(progCount) + ' prodi, ' + formatInt(uniCount) + ' PTN, data per ' + genDate;
      el.footerMeta.textContent = 'Dataset lokal: data.json · ' + formatInt(progCount) + ' prodi dari ' + formatInt(uniCount) + ' PTN · Tanggal pembuatan data: ' + genDate + '.';

      populateFilters();
      state.selectedIds = pickDefaultPrograms(state.programs);
      state.usingDefaults = state.selectedIds.length > 0;
      state.resultLimit = initialResultLimit();

      el.loadStatus.hidden = true;

      renderAllDependent();
      renderSchedule();
    } catch (err) {
      el.loadStatus.classList.add('is-error');
      el.loadStatus.innerHTML =
        '<strong>Gagal memuat data.json.</strong> Pastikan Anda membuka halaman ini melalui server lokal (bukan langsung lewat protokol <code>file://</code>). Jalankan <code>python3 -m http.server</code> di direktori ini lalu buka <code>http://localhost:8000</code>. Detail: ' + escapeHtml(err.message);
      el.datasetMeta.textContent = 'Gagal memuat data';
    }
  }

  init();
})();
