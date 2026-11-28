import { buildKpis } from "@/components/shared/buildKpis";
import { FacilityMap } from "@/components/shared/FacilityMap";
import { Header } from "@/components/shared/Header";
import { KpiRow } from "@/components/shared/KpiRow";
import { MapLegend } from "@/components/shared/MapLegend";
import { ScopeBar } from "@/components/shared/ScopeBar";
import { buildMapFacilities, currentPeriod, inProvince, scopeStats } from "@/lib/aggregate.ts";
import { DEMO_NOW } from "@/lib/demoClock.ts";
import { PROVINCE_LABELS } from "@/lib/labels.ts";
import { parseScope } from "@/lib/scope.ts";
import { loadAnalytics, loadFacilities } from "@/lib/server/tier2.ts";
import styles from "../page.module.css";

const BASE = "/analyst";

interface Props {
  searchParams: Promise<{ facility?: string; province?: string }>;
}

export default async function AnalystPage({ searchParams }: Props) {
  const facilities = loadFacilities();
  const { facility, province } = parseScope(await searchParams, facilities);
  const records = loadAnalytics();
  const period = currentPeriod(DEMO_NOW);
  const mapFacilities = buildMapFacilities(records, facilities, period);
  const inArea = mapFacilities.filter((f) => !province || f.site.province === province);
  const areaName = province ? PROVINCE_LABELS[province] : "South Africa";

  return (
    <>
      <Header role="analyst" />
      <main className={styles.main}>
        <ScopeBar basePath={BASE} province={province} facility={facility} periodLabel={period.label} />
        <KpiRow items={buildKpis(scopeStats(records, DEMO_NOW, inProvince(province)), inArea, areaName)} />
        <FacilityMap facilities={mapFacilities} selectedId={facility?.id ?? null} province={province} />
        <MapLegend />
        <p className={styles.placeholder}>Aggregates only. The analyst panel, tables and training chart arrive in step 5.</p>
      </main>
    </>
  );
}
