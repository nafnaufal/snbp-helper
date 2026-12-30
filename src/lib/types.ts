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

export interface Ukt {
  mn: number;
  mx: number;
  n: number | null;
  yrs: string | null;
}

export interface Requirement {
  kind?: string;
  description?: string;
  pathway?: string;
}

export interface Program {
  id: number;
  name: string;
  degree: string;
  code: string;
  portfolio: number;
  uni: string;
  uniShort: string;
  kind: string;
  city: string;
  province: string;
  uniStatus: string;
  accred: string;
  accredStatus: string;
  accredSk?: string | null;
  progAccred?: string | null;
  progAccredStatus?: string | null;
  progAccredUntil?: string | null;
  progAccredSk?: string | null;
  group: string;
  subjects: Subjects;
  ukt: Ukt | null;
  reqs: Requirement[];
  hist: HistRow[];
}

export interface ScheduleItem {
  stage: string;
  starts_on: string;
  ends_on: string;
  note?: string;
}

export interface Meta {
  generated: string | null;
  counts: {
    programs: number;
    universities: number;
    coverage2026: number;
    uktPrograms: number;
    uktUnis: number;
  };
  yearTotals: { year: number; capacity: number }[];
  schedule: ScheduleItem[];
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
