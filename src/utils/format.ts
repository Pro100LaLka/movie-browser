import i18n from "../i18n";

const professions: Record<string, string> = {
  Acting: "Actor",
  Directing: "Director",
  Writing: "Writer",
  Production: "Producer",
  Editing: "Editor",
};

export function formatProfession(department: string) {
  const job = professions[department] || department || "Person";
  return i18n.t("job." + job, { defaultValue: job });
}

export function formatDate(date: string | null) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString(i18n.language, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatRating(vote_average: number) {
  return (Math.round(vote_average * 10) / 10).toFixed(1);
}

export function formatMovieLength(runtime: number) {
  const minutes = runtime % 60;
  const hours = (runtime - minutes) / 60;
  const mins = minutes + i18n.t("minute");
  return hours === 0 ? mins : hours + i18n.t("hour") + " " + mins;
}
