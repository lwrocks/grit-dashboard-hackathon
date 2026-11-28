import {
  FAILURE_TYPES,
  facilityStats,
  isoWeek,
  type AnalyticsRecord,
  type Facility,
  type FacilityStats,
  type FacilityType,
  type FailureType,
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

export function lastNDays(now: Date, days: number): Period {
  return {
    startWeek: isoWeek(new Date(now.getTime() - days * 864e5)),
    endWeek: isoWeek(now),
    label: `Last ${days} days`,
  };
}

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
  const inPeriod = records.filter((r) => r.isoWeek >= period.startWeek && r.isoWeek <= period.endWeek);

  const rawCount = new Map<string, number>();
  for (const r of inPeriod) rawCount.set(r.facilityId, (rawCount.get(r.facilityId) ?? 0) + 1);

  const countsByType = new Map<FacilityType, number[]>();
  for (const f of facilities) {
    const list = countsByType.get(f.type) ?? [];
    list.push(rawCount.get(f.id) ?? 0);
    countsByType.set(f.type, list);
  }

  return facilities.map((site) => {
    const stats = facilityStats(
      inPeriod,
      site.id,
      period.startWeek,
      period.endWeek,
      median(countsByType.get(site.type) ?? []),
    );
    return { site, stats, level: levelFor(stats.failureIndex), topIssue: topIssueOf(stats) };
  });
}
