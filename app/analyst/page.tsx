import { AnalystPanel } from "@/components/analyst/AnalystPanel";
import { FailureByInstitution } from "@/components/analyst/FailureByInstitution";
import { TrainingChart } from "@/components/analyst/TrainingChart";
import { buildKpis } from "@/components/shared/buildKpis";
import { FacilityMap } from "@/components/shared/FacilityMap";
import { Header } from "@/components/shared/Header";
import { KpiRow } from "@/components/shared/KpiRow";
import { MapLegend } from "@/components/shared/MapLegend";
import { ScopeBar } from "@/components/shared/ScopeBar";
import {
  buildMapFacilities,
  currentPeriod,
  failureByInstitution,
  inProvince,
  scopeStats,
  trainingEffect,
  whoReported,
} from "@/lib/aggregate.ts";
import { DEMO_NOW } from "@/lib/demoClock.ts";
import { FACILITY_TYPE_LABELS, PROVINCE_LABELS } from "@/lib/labels.ts";
import { parseScope } from "@/lib/scope.ts";
// Analyst route: Tier 2 and public data only. Never import lib/server/tier1.ts here
// (scripts/check-boundaries.ts fails the check if anyone does).
import { loadAnalytics, loadFacilities, loadInterventions } from "@/lib/server/tier2.ts";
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
  const areaFilter = inProvince(province);
  const selected = facility ? (mapFacilities.find((f) => f.site.id === facility.id) ?? null) : null;
  const panelFilter = facility ? (r: { facilityId: string }) => r.facilityId === facility.id : areaFilter;

  // Training chart: the selected facility if it was trained, otherwise every trained facility.
  const trainings = loadInterventions().filter((i) => i.kind === "training");
  const ownTrainings = facility ? trainings.filter((t) => t.facilityId === facility.id) : [];
  const chartTrainings = ownTrainings.length > 0 ? ownTrainings : trainings;
  const effect = trainingEffect(records, chartTrainings, DEMO_NOW);
  const nameOf = new Map(facilities.map((f) => [f.id, f.name]));
  const fallbackNote =
    facility && ownTrainings.length === 0
      ? `No GRIT training at ${facility.name} yet, so this shows every trained facility.`
      : null;

  return (
    <>
      <Header role="analyst" />
      <main className={styles.main}>
        <ScopeBar basePath={BASE} province={province} facility={facility} periodLabel={period.label} />
        <KpiRow items={buildKpis(scopeStats(records, DEMO_NOW, areaFilter), inArea, areaName)} />
        <div className={styles.analystGrid}>
          <div className={styles.mapColumn}>
            <FacilityMap facilities={mapFacilities} selectedId={facility?.id ?? null} province={province} />
            <MapLegend />
          </div>
          <AnalystPanel
            title={areaName}
            kicker={selected ? `Selected facility · ${FACILITY_TYPE_LABELS[selected.site.type].one}` : province ? "Province" : "Nationwide"}
            stats={scopeStats(records, DEMO_NOW, panelFilter)}
            who={whoReported(records, DEMO_NOW, panelFilter)}
            selected={selected}
            areaFacilities={selected ? null : inArea}
            showProvince={!province}
            basePath={BASE}
          />
        </div>
        <div className={styles.cardsGrid}>
          <FailureByInstitution table={failureByInstitution(records, DEMO_NOW, areaFilter)} areaName={areaName} />
          <TrainingChart
            effect={effect}
            facilityNames={effect ? effect.facilityIds.map((id) => nameOf.get(id) ?? id) : []}
            fallbackNote={fallbackNote}
          />
        </div>
      </main>
    </>
  );
}
