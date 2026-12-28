import { fetchEnglishText } from "./englishFallback";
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
  language: string,
  path: string,
  params = new URLSearchParams(),
): Promise<T> {
  params.set("api_key", apiKey);
  params.set("language", language);
  const response = await fetch(
    `https://api.themoviedb.org/3/${path}?${params}`,
  );
  if (!response.ok) throw new HttpError(response.status);
  return await response.json();
}

export function fetchTvShows(
  language: string,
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
  if (sorting === "highest rated") params.set("vote_count.gte", "2000");

  return fetchTvData(language, "discover/tv", params);
}

export function fetchTvBatch(
  language: string,
  genre: number,
  sorting: MediaSort,
  filters: TvFilters,
  startPage: number,
): Promise<TvBatch> {
  return fetchMediaBatch(startPage, (page) =>
    fetchTvShows(language, genre, sorting, filters, page),
  );
}

export async function fetchTvDetails(
  language: string,
  seriesId: number,
): Promise<TvDetails> {
  const params = new URLSearchParams({
    append_to_response: "external_ids,videos,images,content_ratings",
    include_image_language: language === "ru-RU" ? "ru,en,null" : "en,null",
  });
  const show = await fetchTvData<TvDetails>(language, "tv/" + seriesId, params);
  if (language !== "en-US" && !show.overview?.trim())
    show.overview = await fetchEnglishText("tv/" + seriesId);
  return show;
}

export function fetchTvCredits(
  language: string,
  seriesId: number,
): Promise<TvCreditsResponse> {
  // The regular credits endpoint only covers the latest season.
  return fetchTvData(language, `tv/${seriesId}/aggregate_credits`);
}

export function fetchSimilarTvShows(
  language: string,
  seriesId: number,
): Promise<RecommendationsResponse> {
  return fetchTvData(language, `tv/${seriesId}/recommendations`);
}

export function fetchSeasonDetails(
  language: string,
  seriesId: number,
  seasonNumber: number,
): Promise<SeasonDetails> {
  return fetchTvData(language, `tv/${seriesId}/season/${seasonNumber}`);
}
