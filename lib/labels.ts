import type { FacilityType, FailureType, Province } from "./schema.ts";

/** Plain-language labels for the UI. Enums stay as the schema defines them. */

export const PROVINCE_LABELS: Record<Province, string> = {
  eastern_cape: "Eastern Cape",
  free_state: "Free State",
  gauteng: "Gauteng",
  kwazulu_natal: "KwaZulu-Natal",
  limpopo: "Limpopo",
  mpumalanga: "Mpumalanga",
  north_west: "North West",
  northern_cape: "Northern Cape",
  western_cape: "Western Cape",
};

export const FACILITY_TYPE_LABELS: Record<FacilityType, { one: string; many: string }> = {
  police_station: { one: "Police station", many: "police stations" },
  clinic: { one: "Clinic", many: "clinics" },
  hospital: { one: "Hospital", many: "hospitals" },
  thuthuzela_care_centre: { one: "Thuthuzela Care Centre", many: "Thuthuzela Care Centres" },
  court: { one: "Court", many: "courts" },
  ngo: { one: "NGO", many: "NGOs" },
  social_development_office: { one: "Social Development office", many: "Social Development offices" },
  other: { one: "Other service", many: "other services" },
};

export const FAILURE_LABELS: Record<FailureType, string> = {
  told_to_return_later: "Told to come back later",
  refused_to_open_docket: "Refused to open a case",
  no_forensic_kit_or_examiner: "No forensic kit or examiner",
  refused_pep_or_arv: "Refused PEP or ARVs",
  refused_maternal_care: "Refused pregnancy care",
  refused_due_to_documents_or_nationality: "Refused over papers or nationality",
  victim_blaming_or_disbelief: "Blamed or not believed",
  no_interpreter_or_accessibility: "No interpreter or access support",
  privacy_breach: "Privacy not kept",
  asked_for_payment: "Asked to pay",
  other: "Something else",
};
