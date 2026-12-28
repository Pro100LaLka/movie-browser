import { fetchEnglishText } from "./englishFallback";
import type { PersonDetails } from "../types/person";
import { HttpError } from "./HttpError";

export async function fetchPersonDetails(
  language: string,
  id: number,
): Promise<PersonDetails> {
  const params = new URLSearchParams({
    api_key: import.meta.env.VITE_TMDB_API_KEY,
    language,
    append_to_response: "combined_credits",
  });
  const response = await fetch(
    `https://api.themoviedb.org/3/person/${id}?${params}`,
  );
  if (!response.ok) throw new HttpError(response.status);
  const person: PersonDetails = await response.json();
  if (language !== "en-US" && !person.biography?.trim())
    person.biography = await fetchEnglishText("person/" + id);
  return person;
}
