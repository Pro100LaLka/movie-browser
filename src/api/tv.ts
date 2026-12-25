import { HttpError } from "./HttpError";
import type { RecommendationsResponse } from "../types/media";
import type { MediaSort } from "../constants/media";
import type {
  SeasonDetails,
  TvBatch,
  TvCreditsResponse,
  TvDetails,
  TvFilters,
  TvResponse,
} from "../types/tv";
import { fetchMediaBatch, setSortAndDates } from "./media";

const apiKey = import.meta.env.VITE_TMDB_API_KEY;

async function fetchTvData<T>(
  path: string,
  params = new URLSearchParams(),
): Promise<T> {
  params.set("api_key", apiKey);
  params.set("language", "en-US");
  const response = await fetch(
    `https://api.themoviedb.org/3/${path}?${params}`,
  );
  if (!response.ok) throw new HttpError(response.status);
  return await response.json();
}

export function fetchTvShows(
  genre: number,
  sorting: MediaSort,
  filters: TvFilters,
  page: number,
): Promise<TvResponse> {
  const params = new URLSearchParams({ page: String(page) });
  setSortAndDates(
    params,
    sorting,
    "first_air_date",
    filters.yearFrom,
    filters.yearTo,
  );

  if (genre) params.set("with_genres", String(genre));
  if (filters.lang) params.set("with_original_language", filters.lang);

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
  sorting: MediaSort,
  filters: TvFilters,
  startPage: number,
): Promise<TvBatch> {
  return fetchMediaBatch(startPage, (page) =>
    fetchTvShows(genre, sorting, filters, page),
  );
}

export function fetchTvDetails(seriesId: number): Promise<TvDetails> {
  const params = new URLSearchParams({
    append_to_response: "external_ids,videos,images,content_ratings",
    include_image_language: "en,null",
  });
  return fetchTvData(`tv/${seriesId}`, params);
}

export function fetchTvCredits(seriesId: number): Promise<TvCreditsResponse> {
  // The regular credits endpoint only covers the latest season.
  return fetchTvData(`tv/${seriesId}/aggregate_credits`);
}

export function fetchSimilarTvShows(
  seriesId: number,
): Promise<RecommendationsResponse> {
  return fetchTvData(`tv/${seriesId}/recommendations`);
}

export function fetchSeasonDetails(
  seriesId: number,
  seasonNumber: number,
): Promise<SeasonDetails> {
  return fetchTvData(`tv/${seriesId}/season/${seasonNumber}`);
}
