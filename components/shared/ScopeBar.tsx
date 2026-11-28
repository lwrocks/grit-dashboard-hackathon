import Link from "next/link";
import type { Facility, Province } from "@/lib/schema.ts";
import { PROVINCE_LABELS } from "@/lib/labels.ts";
import { ProvinceSelect } from "./ProvinceSelect";
import styles from "./ScopeBar.module.css";

interface Props {
  basePath: string;
  province: Province | null;
  facility: Facility | null;
  periodLabel: string;
}

/** "Showing: South Africa > Gauteng > Station 014", plus the province picker. */
export function ScopeBar({ basePath, province, facility, periodLabel }: Props) {
  const crumbs: { label: string; href: string }[] = [{ label: "South Africa", href: basePath }];
  if (province) crumbs.push({ label: PROVINCE_LABELS[province], href: `${basePath}?province=${province}` });
  if (facility) crumbs.push({ label: facility.name, href: `${basePath}?facility=${facility.id}` });

  return (
    <div className={styles.bar}>
      <nav aria-label="Area shown" className={styles.crumbs}>
        <span className={styles.showing}>Showing</span>
        <ol className={styles.list}>
          {crumbs.map((c, i) => {
            const current = i === crumbs.length - 1;
            return (
              <li key={c.href} className={styles.item}>
                {i > 0 && (
                  <span className={styles.sep} aria-hidden="true">
                    &#8250;
                  </span>
                )}
                <Link href={c.href} scroll={false} className={styles.crumb} aria-current={current ? "page" : undefined}>
                  {c.label}
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>
      <div className={styles.filters}>
        <div className={styles.field}>
          <span className={styles.fieldLabel}>Period</span>
          <span className={styles.static}>{periodLabel}</span>
        </div>
        <ProvinceSelect value={province} />
      </div>
    </div>
  );
}
