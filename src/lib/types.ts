export type HistRow = [
  year: number,
  pathway: string,
  capacity: number | null,
  applicants: number | null,
  accepted: number | null,
  caveat: string,
];

export interface Subjects {
  merdeka?: string[];
  k13_ipa?: string[];
  k13_ips?: string[];
  k13_bahasa?: string[];
  smk?: string[];
}

export interface Accreditation {
  grade: string | null;
  decree: string | null;
  validUntil: string | null;
  status: string | null;
}

export interface UktRow {
  year: string | null;
  pathway: string | null;
  groupNo: number;
  groupKind: string | null;
  amount: number;
  ipiMin: number | null;
  ipiMax: number | null;
  sourceUrl: string | null;
}

export interface Requirement {
  kind: string;
  description: string;
  pathway: string | null;
  sourceUrl: string | null;
}

/** Baris ringkas di hasil pencarian. */
export interface ProgramCard {
  id: number;
  name: string;
  degree: string;
  uni: string;
  uniShort: string | null;
  city: string | null;
  province: string | null;
  uniStatus: string;
  cap2026: number | null;
  ratio: number | null;
  ratioYear: number | null;
}

/** Data lengkap satu prodi untuk perbandingan. */
export interface Program {
  id: number;
  name: string;
  degree: string;
  code: string | null;
  uni: string;
  uniShort: string | null;
  kind: string;
  uniStatus: string;
  city: string | null;
  province: string | null;
  group: string | null;
  portfolio: number;
  accred: Accreditation | null;
  progAccred: Accreditation | null;
  subjects: Subjects;
  ukt: UktRow[];
  reqs: Requirement[];
  hist: HistRow[];
}

export interface ScheduleItem {
  stage: string;
  pathway: string;
  starts_on: string;
  ends_on: string | null;
  note: string | null;
  source_url: string | null;
}

export interface NationalStat {
  year: number;
  pathway: string;
  dimension: string;
  dimension_key: string;
  applicants: number | null;
  accepted: number | null;
  eligible: number | null;
  source_url: string | null;
}

export interface Meta {
  dataDate: string;
  counts: {
    programs: number;
    universities: number;
    schools: number;
    schoolsWithQuota: number;
    coverage2026: number;
    uktPrograms: number;
    uktUnis: number;
    progAccredMissing: number;
    uniAccredExpired: number;
    uniAccredNoDecree: number;
    ptkinUnconfirmed: number;
  };
  yearTotals: { year: number; capacity: number }[];
  uniSeats?: [string, number][];
  provinces: string[];
  schoolProvinces: string[];
  degrees: string[];
  schedule: ScheduleItem[];
  documents: { title: string; kind: string; year: number; url: string }[];
  nationalStats: NationalStat[];
}

export interface SchoolCard {
  id: number;
  npsn: string;
  name: string;
  form: string | null;
  regency: string | null;
  province: string | null;
}

export interface SchoolQuota {
  year: number;
  major: string;
  accreditation: string | null;
  students: number | null;
  pct: number | null;
  bonusPct: number;
  quota: number | null;
  snapshot: string;
  fetchedAt: string;
}

export interface SchoolReport {
  year: number;
  pathway: string;
  accepted: number;
  coverage: 'complete' | 'partial' | 'top_list_only';
  confidence: 'official' | 'reported' | 'unverified';
  rowKind: string;
  note: string | null;
  sourceUrl: string | null;
  uniShort: string | null;
  uni: string | null;
}

export interface SchoolDetail extends SchoolCard {
  status: string | null;
  quotas: SchoolQuota[];
  pdss: { year: number; finalized: number | null; fillMethod: string | null; checkedAt: string } | null;
  reports: SchoolReport[];
}

export type Metric = 'ratio' | 'capacity' | 'applicants' | 'accepted';

export interface YearRow {
  year: number;
  pathway: string;
  capacity: number | null;
  applicants: number | null;
  accepted: number | null;
  caveat: string;
}
