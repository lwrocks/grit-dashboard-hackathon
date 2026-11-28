import { ActNowQueue } from "@/components/caseworker/ActNowQueue";
import { FacilityPanel, type PanelProps } from "@/components/caseworker/FacilityPanel";
import { buildKpis } from "@/components/shared/buildKpis";
import { FacilityMap } from "@/components/shared/FacilityMap";
import { Header } from "@/components/shared/Header";
import { KpiRow } from "@/components/shared/KpiRow";
import { MapLegend } from "@/components/shared/MapLegend";
import { ScopeBar } from "@/components/shared/ScopeBar";
import { buildMapFacilities, currentPeriod, inProvince, scopeStats, spotPattern } from "@/lib/aggregate.ts";
import { DEMO_NOW } from "@/lib/demoClock.ts";
import { PROVINCE_LABELS } from "@/lib/labels.ts";
import { parseScope } from "@/lib/scope.ts";
import { actNowQueue, latestQuote } from "@/lib/server/tier1.ts";
import { loadAnalytics, loadFacilities, loadInterventions } from "@/lib/server/tier2.ts";
import styles from "../page.module.css";

const BASE = "/caseworker";

interface Props {
  searchParams: Promise<{ facility?: string; province?: string }>;
}

export default async function CaseworkerPage({ searchParams }: Props) {
  const facilities = loadFacilities();
  const { facility, province } = parseScope(await searchParams, facilities);
  const records = loadAnalytics();
  const period = currentPeriod(DEMO_NOW);

  // Map, KPIs and panel aggregates read Tier 2 only, even here.
  const mapFacilities = buildMapFacilities(records, facilities, period);
  const inArea = mapFacilities.filter((f) => !province || f.site.province === province);
  const areaName = province ? PROVINCE_LABELS[province] : "South Africa";
  const areaStats = scopeStats(records, DEMO_NOW, inProvince(province));

  let panel: PanelProps;
  const selected = facility ? mapFacilities.find((f) => f.site.id === facility.id) : undefined;
  if (facility && selected) {
    const stats = scopeStats(records, DEMO_NOW, (r) => r.facilityId === facility.id);
    panel = {
      kind: "facility",
      facility: selected,
      stats,
      pattern: spotPattern(records, facility.id, DEMO_NOW),
      // Tier 1, caseworker only: one redacted quote the survivor agreed to share,
      // withheld when the facility has fewer than 5 reports.
      quote: stats.reports === "<5" ? "withheld" : latestQuote(facility.id),
      interventions: loadInterventions()
        .filter((i) => i.facilityId === facility.id && i.date <= DEMO_NOW.toISOString().slice(0, 10))
        .sort((a, b) => a.date.localeCompare(b.date)),
    };
  } else {
    panel = { kind: "area", title: areaName, stats: areaStats, facilities: inArea, showProvince: !province, basePath: BASE };
  }

  return (
    <>
      <Header role="caseworker" />
      <main className={styles.main}>
        <ScopeBar basePath={BASE} province={province} facility={facility} periodLabel={period.label} />
        <KpiRow items={buildKpis(areaStats, inArea, areaName)} />
        <div className={styles.caseworkerGrid}>
          <ActNowQueue
            items={actNowQueue(DEMO_NOW, facilities, province)}
            scopeLabel={province ? PROVINCE_LABELS[province] : "Nationwide"}
            basePath={BASE}
          />
          <div className={styles.mapColumn}>
            <FacilityMap facilities={mapFacilities} selectedId={facility?.id ?? null} province={province} />
            <MapLegend />
          </div>
          <FacilityPanel {...panel} />
        </div>
      </main>
    </>
  );
}
