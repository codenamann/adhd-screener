export const STAGE_LABELS = {
  school: "School",
  ug: "Undergraduate",
  pg: "Postgraduate",
  working_other: "Working / Other",
};

export const GENDER_LABELS = {
  female: "Female",
  male: "Male",
  non_binary: "Non-binary / Other",
  prefer_not_to_say: "Prefer not to say",
};

export function formatTimestamp(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function formatDemographicsLine(demographics) {
  const parts = [
    `${demographics?.age ?? "—"}y`,
    GENDER_LABELS[demographics?.gender] || "—",
    STAGE_LABELS[demographics?.stage] || "—",
  ];
  const prefix = demographics?.name ? `${demographics.name}, ` : "";
  return `${prefix}${parts.join(" • ")}`;
}

