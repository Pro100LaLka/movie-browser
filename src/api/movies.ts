import { fetchEnglishText } from "./englishFallback";
import { HttpError } from "./HttpError";
import type { MediaSort } from "../constants/media";
import { fetchMediaBatch, setSortAndDates } from "./media";
import type {
  MovieBatch,
  MovieDetails,
  MovieFilters,
  MoviesResponse,
} from "../types/movies";
import type { CreditsResponse, RecommendationsResponse } from "../types/media";

const apiKey = import.meta.env.VITE_TMDB_API_KEY;

export async function fetchMovies(
  language: string,
  genre: number,
  sorting: MediaSort,
  filters: MovieFilters,
  page: number,
): Promise<MoviesResponse> {
  const minVotes = Math.max(
    sorting === "highest rated" ? 5000 : 0,
    filters.ratingMin > 0 ? 100 : 0,
  );

  const params = new URLSearchParams({
    api_key: apiKey,
    language,
    page: String(page),
    with_genres: genre === 0 ? "" : String(genre),
  });

  setSortAndDates(
    params,
    sorting,
    "primary_release_date",
    filters.yearFrom,
    filters.yearTo,
  );
  if (minVotes > 0) params.set("vote_count.gte", String(minVotes));
  if (filters.runtimeMax !== null) {
    params.set("with_runtime.lte", String(filters.runtimeMax));
    params.set("with_runtime.gte", "1");
  }
  if (filters.ratingMin > 0)
    params.set("vote_average.gte", String(filters.ratingMin));
  if (filters.lang) params.set("with_original_language", filters.lang);

  const response = await fetch(
    `https://api.themoviedb.org/3/discover/movie?${params}`,
  );
  if (!response.ok) throw new HttpError(response.status);
  return await response.json();
}

export async function fetchMovieBatch(
  language: string,
  genre: number,
  sorting: MediaSort,
  filters: MovieFilters,
  startPage: number,
): Promise<MovieBatch> {
  return fetchMediaBatch(startPage, (page) =>
    fetchMovies(language, genre, sorting, filters, page),
  );
}

export async function fetchMovieDetails(
  language: string,
  movieId: number,
): Promise<MovieDetails> {
  const params = new URLSearchParams({
    api_key: apiKey,
    language,
    append_to_response: "videos,images,release_dates",
    include_image_language: language === "ru-RU" ? "ru,en,null" : "en,null",
  });

  const response = await fetch(
    `https://api.themoviedb.org/3/movie/${movieId}?${params}`,
  );
  if (!response.ok) throw new HttpError(response.status);
  const movie: MovieDetails = await response.json();
  if (language !== "en-US" && !movie.overview?.trim())
    movie.overview = await fetchEnglishText("movie/" + movieId);
  return movie;
}

export async function fetchCredits(
  language: string,
  movieId: number,
): Promise<CreditsResponse> {
  const params = new URLSearchParams({
    api_key: apiKey,
    language,
  });

  const response = await fetch(
    `https://api.themoviedb.org/3/movie/${movieId}/credits?${params}`,
  );
  if (!response.ok) throw new HttpError(response.status);
  return await response.json();
}

export async function fetchSimilarMovies(
  language: string,
  movieId: number,
): Promise<RecommendationsResponse> {
  const params = new URLSearchParams({
    api_key: apiKey,
    language,
  });

  const response = await fetch(
    `https://api.themoviedb.org/3/movie/${movieId}/recommendations?${params}`,
  );
  if (!response.ok) throw new HttpError(response.status);
  return await response.json();
}
