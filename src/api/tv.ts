import type { TvSort } from "../constants/tv";
import type {
  SeasonDetails,
  TvBatch,
  TvCreditsResponse,
  TvDetails,
  TvFilters,
  TvResponse,
} from "../types/tv";
import { fetchMediaBatch } from "./media";

const apiKey = import.meta.env.VITE_TMDB_API_KEY;

const sortBy: Record<TvSort, string> = {
  trending: "popularity.desc",
  "most voted": "vote_count.desc",
  "highest rated": "vote_average.desc",
  "newest first": "first_air_date.desc",
  "oldest first": "first_air_date.asc",
  "name (A-Z)": "name.asc",
};

async function fetchTvData<T>(
  path: string,
  params = new URLSearchParams(),
): Promise<T> {
  params.set("api_key", apiKey);
  params.set("language", "en-US");
  const response = await fetch(
    `https://api.themoviedb.org/3/${path}?${params}`,
  );
  if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
  return await response.json();
}

export function fetchTvShows(
  genre: number,
  sorting: TvSort,
  filters: TvFilters,
  page: number,
): Promise<TvResponse> {
  const params = new URLSearchParams({
    page: String(page),
    sort_by: sortBy[sorting],
  });

  if (genre) params.set("with_genres", String(genre));
  if (filters.lang) params.set("with_original_language", filters.lang);

  if (filters.yearFrom)
    params.set("first_air_date.gte", `${filters.yearFrom}-01-01`);
  let endDate = filters.yearTo ? `${filters.yearTo}-12-31` : "";
  if (sorting === "newest first") {
    // Keep future premieres out of the newest releases.
    const today = new Date().toISOString().slice(0, 10);
    if (!endDate || endDate > today) endDate = today;
  }
  if (endDate) params.set("first_air_date.lte", endDate);

  if (filters.runtimeMax !== null) {
    params.set("with_runtime.gte", "1");
    params.set("with_runtime.lte", String(filters.runtimeMax));
  }
  if (filters.ratingMin > 0) {
    params.set("vote_average.gte", String(filters.ratingMin));
    params.set("vote_count.gte", "100");
  }
  if (sorting === "highest rated") params.set("vote_count.gte", "1000");

  return fetchTvData("discover/tv", params);
}

export function fetchTvBatch(
  genre: number,
  sorting: TvSort,
  filters: TvFilters,
  startPage: number,
): Promise<TvBatch> {
  return fetchMediaBatch(startPage, (page) =>
    fetchTvShows(genre, sorting, filters, page),
  );
}

export function fetchTvDetails(seriesId: number): Promise<TvDetails> {
  return fetchTvData(`tv/${seriesId}`);
}

export function fetchTvCredits(seriesId: number): Promise<TvCreditsResponse> {
  // The regular credits endpoint only covers the latest season.
  return fetchTvData(`tv/${seriesId}/aggregate_credits`);
}

export function fetchSimilarTvShows(seriesId: number): Promise<TvResponse> {
  return fetchTvData(`tv/${seriesId}/recommendations`);
}

export function fetchSeasonDetails(
  seriesId: number,
  seasonNumber: number,
): Promise<SeasonDetails> {
  return fetchTvData(`tv/${seriesId}/season/${seasonNumber}`);
}
