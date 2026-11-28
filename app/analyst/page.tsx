import { Header } from "@/components/shared/Header";
import { FacilityMap } from "@/components/shared/FacilityMap";
import { MapLegend } from "@/components/shared/MapLegend";
import { buildMapFacilities, lastNDays } from "@/lib/aggregate.ts";
import { DEMO_NOW } from "@/lib/demoClock.ts";
import { loadAnalytics, loadFacilities } from "@/lib/server/tier2.ts";
import styles from "../page.module.css";

interface Props {
  searchParams: Promise<{ facility?: string }>;
}

export default async function AnalystPage({ searchParams }: Props) {
  const { facility } = await searchParams;
  const facilities = loadFacilities();
  const selectedId = facilities.some((f) => f.id === facility) ? (facility ?? null) : null;
  const mapFacilities = buildMapFacilities(loadAnalytics(), facilities, lastNDays(DEMO_NOW, 90));

  return (
    <>
      <Header role="analyst" />
      <main className={styles.main}>
        <FacilityMap facilities={mapFacilities} selectedId={selectedId} />
        <MapLegend />
        <p className={styles.placeholder}>Aggregates only. Charts and tables arrive in step 5.</p>
      </main>
    </>
  );
}
