"use client";

import { usePathname, useRouter } from "next/navigation";
import { PROVINCES, type Province } from "@/lib/schema.ts";
import { PROVINCE_LABELS } from "@/lib/labels.ts";
import styles from "./ScopeBar.module.css";

export function ProvinceSelect({ value }: { value: Province | null }) {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <label className={styles.field}>
      <span className={styles.fieldLabel}>Province</span>
      <select
        className={styles.select}
        value={value ?? ""}
        onChange={(e) => {
          const v = e.target.value;
          router.push(v ? `${pathname}?province=${v}` : pathname, { scroll: false });
        }}
      >
        <option value="">All provinces</option>
        {PROVINCES.map((p) => (
          <option key={p} value={p}>
            {PROVINCE_LABELS[p]}
          </option>
        ))}
      </select>
    </label>
  );
}
