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

export default async function CaseworkerPage({ searchParams }: Props) {
  const { facility } = await searchParams;
  const facilities = loadFacilities();
  const selectedId = facilities.some((f) => f.id === facility) ? (facility ?? null) : null;

  // The map reads Tier 2 only, even in the caseworker view.
  const mapFacilities = buildMapFacilities(loadAnalytics(), facilities, lastNDays(DEMO_NOW, 90));

  return (
    <>
      <Header role="caseworker" />
      <main className={styles.main}>
        <FacilityMap facilities={mapFacilities} selectedId={selectedId} />
        <MapLegend />
        <p className={styles.placeholder}>The Act now queue and facility panel arrive in step 4.</p>
      </main>
    </>
  );
}
