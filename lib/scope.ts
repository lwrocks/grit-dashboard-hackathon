import { PROVINCES, type Facility, type Province } from "./schema.ts";

export interface Scope {
  facility: Facility | null;
  province: Province | null;
}

/** Reads ?facility= and ?province= safely. A facility implies its province. */
export function parseScope(params: { facility?: string; province?: string }, facilities: Facility[]): Scope {
  const facility = facilities.find((f) => f.id === params.facility) ?? null;
  const province = facility
    ? facility.province
    : (PROVINCES as readonly string[]).includes(params.province ?? "")
      ? (params.province as Province)
      : null;
  return { facility, province };
}
