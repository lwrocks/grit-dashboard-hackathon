import {
  FAILURE_TYPES,
  SUPPRESSION_THRESHOLD,
  facilityStats,
  isoWeek,
  safeCount,
  type AnalyticsRecord,
  type Facility,
  type FacilityStats,
  type FacilityType,
  type FailureType,
  type Language,
  type Province,
  type SafeCount,
} from "./schema.ts";
import type { Tier2Only } from "./tier2Only.ts";

/**
 * Aggregation for the map and panels. Raw counts are used inside these
 * functions only. Everything returned to components is a FacilityStats
 * (already passed through safeCount) or a derived label.
 */

export interface Period {
  startWeek: string;
  endWeek: string;
  label: string;
}

const WEEK_MS = 7 * 864e5;

/** A run of whole ISO weeks ending `offsetWeeks` before the week of `now`. */
export function periodOfWeeks(now: Date, weeks: number, offsetWeeks: number, label: string): Period {
  return {
    startWeek: isoWeek(new Date(now.getTime() - (offsetWeeks + weeks - 1) * WEEK_MS)),
    endWeek: isoWeek(new Date(now.getTime() - offsetWeeks * WEEK_MS)),
    label,
  };
}

/** 13 ISO weeks, about 90 days. */
export const currentPeriod = (now: Date) => periodOfWeeks(now, 13, 0, "Last 90 days");
export const previousPeriod = (now: Date) => periodOfWeeks(now, 13, 13, "The 90 days before");

const inPeriod = (r: { isoWeek: string }, p: Period) => r.isoWeek >= p.startWeek && r.isoWeek <= p.endWeek;

export type FailureLevel = "unrated" | "low" | "medium" | "high";

/** failureIndex = reports here / median for the same facility type. */
export function levelFor(failureIndex: number | null): FailureLevel {
  if (failureIndex === null) return "unrated";
  if (failureIndex < 1) return "low";
  if (failureIndex < 2) return "medium";
  return "high";
}

export interface MapFacility {
  /** Public reference data. Named "site" so it never collides with RawReport.facility. */
  site: Facility;
  stats: FacilityStats;
  level: FailureLevel;
  /** Most reported failure, only when its count is 5 or more. */
  topIssue: FailureType | null;
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const hi = sorted[mid] ?? 0;
  const lo = sorted[mid - 1] ?? hi;
  return sorted.length % 2 === 0 ? (lo + hi) / 2 : hi;
}

function topIssueOf(stats: FacilityStats): FailureType | null {
  let best: FailureType | null = null;
  let bestCount = 0;
  for (const type of FAILURE_TYPES) {
    const c = stats.byFailureType[type];
    // "<5" is never ranked, so small numbers cannot be compared or inferred.
    if (typeof c === "number" && c > bestCount) {
      best = type;
      bestCount = c;
    }
  }
  return best;
}

export function buildMapFacilities(
  records: Tier2Only<AnalyticsRecord>[],
  facilities: Facility[],
  period: Period,
): Tier2Only<MapFacility>[] {
  const recent = records.filter((r) => inPeriod(r, period));

  const rawCount = new Map<string, number>();
  for (const r of recent) rawCount.set(r.facilityId, (rawCount.get(r.facilityId) ?? 0) + 1);

  const countsByType = new Map<FacilityType, number[]>();
  for (const f of facilities) {
    const list = countsByType.get(f.type) ?? [];
    list.push(rawCount.get(f.id) ?? 0);
    countsByType.set(f.type, list);
  }

  return facilities.map((site) => {
    const stats = facilityStats(
      recent,
      site.id,
      period.startWeek,
      period.endWeek,
      median(countsByType.get(site.type) ?? []),
    );
    return { site, stats, level: levelFor(stats.failureIndex), topIssue: topIssueOf(stats) };
  });
}

// ---------------------------------------------------------------------------
// Area and facility summaries for the KPI row and panels
// ---------------------------------------------------------------------------

export type Trend = "up" | "down" | "same";

export interface ScopeStats {
  reports: SafeCount;
  previousReports: SafeCount;
  /** Only set when both periods have 5 or more reports, so small changes cannot be read back. */
  trend: Trend | null;
  byFailureType: Partial<Record<FailureType, SafeCount>>;
  litigationConsented: SafeCount;
}

export function scopeStats(
  records: Tier2Only<AnalyticsRecord>[],
  now: Date,
  include: (r: Tier2Only<AnalyticsRecord>) => boolean,
): ScopeStats {
  const cur = currentPeriod(now);
  const prev = previousPeriod(now);
  const rs = records.filter((r) => include(r) && inPeriod(r, cur));
  const before = records.filter((r) => include(r) && inPeriod(r, prev)).length;

  const byType: Partial<Record<FailureType, number>> = {};
  for (const r of rs) for (const f of r.failureTypes) byType[f] = (byType[f] ?? 0) + 1;
  const safeByType: Partial<Record<FailureType, SafeCount>> = {};
  for (const [k, v] of Object.entries(byType)) safeByType[k as FailureType] = safeCount(v ?? 0);

  let trend: Trend | null = null;
  if (rs.length >= SUPPRESSION_THRESHOLD && before >= SUPPRESSION_THRESHOLD) {
    const change = (rs.length - before) / before;
    trend = change > 0.1 ? "up" : change < -0.1 ? "down" : "same";
  }

  return {
    reports: safeCount(rs.length),
    previousReports: safeCount(before),
    trend,
    byFailureType: safeByType,
    litigationConsented: safeCount(rs.filter((r) => r.litigationConsent).length),
  };
}

export interface FailureCount {
  type: FailureType;
  count: SafeCount;
}

/** Largest first. Counts under 5 go last, in schema order, so they are never ranked. */
export function topFailures(byType: Partial<Record<FailureType, SafeCount>>, limit: number): FailureCount[] {
  const entries = FAILURE_TYPES.flatMap((type) => {
    const count = byType[type];
    return count === undefined || count === 0 ? [] : [{ type, count }];
  });
  const shown = entries.filter((e) => e.count !== "<5").sort((a, b) => (b.count as number) - (a.count as number));
  const small = entries.filter((e) => e.count === "<5");
  return [...shown, ...small].slice(0, limit);
}

export interface Pattern {
  failure: FailureType;
  count: SafeCount;
  total: SafeCount;
  weeks: number;
  mostlyLanguage: Language | null;
  mostlyForeign: boolean;
}

/**
 * A rule-based stand-in for the AI pattern finder: the most common failure at
 * a facility in recent weeks, only when it was reported 5 or more times.
 */
export function spotPattern(
  records: Tier2Only<AnalyticsRecord>[],
  facilityId: string,
  now: Date,
  weeks = 8,
): Pattern | null {
  const period = periodOfWeeks(now, weeks, 0, "");
  const rs = records.filter((r) => r.facilityId === facilityId && inPeriod(r, period));
  let best: FailureType | null = null;
  let bestCount = 0;
  for (const type of FAILURE_TYPES) {
    const n = rs.filter((r) => r.failureTypes.includes(type)).length;
    if (n > bestCount) {
      best = type;
      bestCount = n;
    }
  }
  if (!best || bestCount < SUPPRESSION_THRESHOLD) return null;

  const matching = rs.filter((r) => r.failureTypes.includes(best));
  const langCount = new Map<Language, number>();
  for (const r of matching) langCount.set(r.language, (langCount.get(r.language) ?? 0) + 1);
  let mostlyLanguage: Language | null = null;
  for (const [lang, n] of langCount) if (n > matching.length / 2 && lang !== "en") mostlyLanguage = lang;
  const foreign = matching.filter((r) => r.nationalityGroup === "foreign_national").length;

  return {
    failure: best,
    count: safeCount(bestCount),
    total: safeCount(rs.length),
    weeks,
    mostlyLanguage,
    mostlyForeign: foreign > matching.length / 2,
  };
}

export function inProvince(province: Province | null) {
  return (r: { province: Province }) => province === null || r.province === province;
}
