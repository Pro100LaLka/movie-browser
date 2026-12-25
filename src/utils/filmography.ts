import type { FilmographyEntry, PersonDetails } from "../types/person";

export function getFilmography(person: PersonDetails) {
  const { cast, crew } = person.combined_credits;
  const titles = new Map<string, FilmographyEntry>();

  for (const credit of [...cast, ...crew]) {
    const acting = "character" in credit;
    const department = acting ? "Acting" : credit.department;
    const name = acting ? credit.character.trim() : credit.job;

    if (
      acting &&
      (/^(self|himself|herself|themself|themselves)\b/i.test(name) ||
        name === person.name)
    )
      continue;

    // Movies and TV shows can share the same numeric ID.
    const key = credit.media_type + "-" + credit.id;
    let entry = titles.get(key);
    if (!entry) {
      const date =
        "title" in credit ? credit.release_date : credit.first_air_date;
      entry = { media: credit, date: date || "", roles: [] };
      titles.set(key, entry);
    }

    const roleName = name || department;
    if (
      !entry.roles.some(
        (role) => role.department === department && role.name === roleName,
      )
    ) {
      entry.roles.push({ department, name: roleName });
    }
  }

  return Array.from(titles.values()).sort(
    (a, b) => b.media.vote_count - a.media.vote_count,
  );
}
