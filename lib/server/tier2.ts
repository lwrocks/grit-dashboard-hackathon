import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { AnalyticsRecord, Facility, Intervention } from "../schema.ts";
import type { Tier2Only } from "../tier2Only.ts";

/**
 * Server-only loaders for Tier 2 and public reference data.
 * Reading with node:fs means this module cannot be bundled for the browser:
 * importing it from a client component breaks the build.
 */

const dataDir = join(process.cwd(), "data");

function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(join(dataDir, file), "utf8")) as T;
}

export function loadAnalytics(): Tier2Only<AnalyticsRecord>[] {
  return readJson<AnalyticsRecord[]>("tier2-analytics.json");
}

export function loadFacilities(): Facility[] {
  return readJson<Facility[]>("facilities.json");
}

export function loadInterventions(): Intervention[] {
  return readJson<Intervention[]>("interventions.json");
}
