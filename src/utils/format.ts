const professions: Record<string, string> = {
  Acting: "Actor",
  Directing: "Director",
  Writing: "Writer",
  Production: "Producer",
  Editing: "Editor",
};

export function formatProfession(department: string) {
  return professions[department] || department || "Person";
}

export function formatDate(date: string | null) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-US", {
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
  return hours === 0 ? `${minutes} min` : `${hours}h ${minutes}m`;
}
