import { HttpError } from "./HttpError";
import type {
  MediaResponse,
  MediaSummary,
  SearchPerson,
  SearchResponse,
  SearchType,
} from "../types/media";

const apiKey = import.meta.env.VITE_TMDB_API_KEY;

export async function fetchSearchResults(
  language: string,
  query: string,
  type: SearchType,
  page: number,
  signal?: AbortSignal,
): Promise<SearchResponse> {
  const params = new URLSearchParams({
    api_key: apiKey,
    language,
    page: String(page),
    query: query.trim(),
  });

  const response = await fetch(
    `https://api.themoviedb.org/3/search/${type}?${params}`,
    { signal },
  );
  if (!response.ok) throw new HttpError(response.status);
  if (type === "multi") return await response.json();

  // Only multi-search includes media_type on each result.
  if (type === "person") {
    const data: MediaResponse<Omit<SearchPerson, "media_type">> =
      await response.json();
    return {
      ...data,
      results: data.results.map((person) => ({
        ...person,
        media_type: "person",
      })),
    };
  }

  const data: MediaResponse<MediaSummary> = await response.json();
  return {
    ...data,
    results: data.results.map((item) =>
      "title" in item
        ? { ...item, media_type: "movie" }
        : { ...item, media_type: "tv" },
    ),
  };
}
