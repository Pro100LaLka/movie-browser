import {
  FIRST_BATCH_PAGES,
  NEXT_BATCH_PAGES,
  RUNTIME_RANGE,
  TMDB_MAX_PAGE,
  type MovieSort,
} from "../constants/movies";
import type {
  GenreResponse,
  MovieBatch,
  MovieDetails,
  MovieFilters,
  MoviesResponse,
} from "../types/movies";
import type { CreditsResponse } from "../types/shared";

const apiKey = import.meta.env.VITE_TMDB_API_KEY;

export async function fetchMovieGenres(): Promise<GenreResponse> {
  const params = new URLSearchParams({
    api_key: apiKey,
    language: "en-US",
  });
  const response = await fetch(
    `https://api.themoviedb.org/3/genre/movie/list?${params}`,
  );
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
  return await response.json();
}

export async function fetchMovies(
  genre: number,
  sorting: MovieSort,
  filters: MovieFilters,
  page: number,
): Promise<MoviesResponse> {
  let sortBy = "";
  if (sorting === "trending") sortBy = "popularity.desc";
  if (sorting === "most voted") sortBy = "vote_count.desc";
  if (sorting === "highest rated") sortBy = "vote_average.desc";

  const minVotes = Math.max(
    sorting === "highest rated" ? 1000 : 0,
    filters.ratingMin > 0 ? 100 : 0,
  );

  const params = new URLSearchParams({
    api_key: apiKey,
    language: "en-US",
    page: String(page),
    sort_by: sortBy,
    with_genres: genre === 0 ? "" : String(genre),
  });

  if (minVotes > 0) params.set("vote_count.gte", String(minVotes));
  if (filters.yearFrom)
    params.set("primary_release_date.gte", `${filters.yearFrom}-01-01`);
  if (filters.yearTo)
    params.set("primary_release_date.lte", `${filters.yearTo}-12-31`);
  if (filters.runtimeMax < RUNTIME_RANGE.max) {
    params.set("with_runtime.lte", String(filters.runtimeMax));
    params.set("with_runtime.gte", "1");
  }
  if (filters.ratingMin > 0)
    params.set("vote_average.gte", String(filters.ratingMin));
  if (filters.lang) params.set("with_original_language", filters.lang);

  const response = await fetch(
    `https://api.themoviedb.org/3/discover/movie?${params}`,
  );
  if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
  return await response.json();
}

export async function fetchMovieBatch(
  genre: number,
  sorting: MovieSort,
  filters: MovieFilters,
  startPage: number,
): Promise<MovieBatch> {
  const count = startPage === 1 ? FIRST_BATCH_PAGES : NEXT_BATCH_PAGES;
  const endPage = Math.min(startPage + count - 1, TMDB_MAX_PAGE);

  const pages = await Promise.all(
    Array.from({ length: endPage - startPage + 1 }, (_, i) =>
      fetchMovies(genre, sorting, filters, startPage + i),
    ),
  );

  const firstPage = pages[0];
  if (!firstPage) throw new Error("Empty movie batch");

  return {
    results: pages.flatMap((page) => page.results),
    endPage,
    totalPages: firstPage.total_pages,
    totalResults: firstPage.total_results,
  };
}

export async function fetchMovieDetails(
  movieId: number,
): Promise<MovieDetails> {
  const params = new URLSearchParams({
    api_key: apiKey,
  });

  const response = await fetch(
    `https://api.themoviedb.org/3/movie/${movieId}?${params}`,
  );
  if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
  return await response.json();
}

export async function fetchCredits(movieId: number): Promise<CreditsResponse> {
  const params = new URLSearchParams({
    api_key: apiKey,
  });

  const response = await fetch(
    `https://api.themoviedb.org/3/movie/${movieId}/credits?${params}`,
  );
  if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
  return await response.json();
}

export async function fetchSimilarMovies(
  movieId: number,
): Promise<MoviesResponse> {
  const params = new URLSearchParams({
    api_key: apiKey,
  });

  const response = await fetch(
    `https://api.themoviedb.org/3/movie/${movieId}/recommendations?${params}`,
  );
  if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
  return await response.json();
}
