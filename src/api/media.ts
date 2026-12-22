import {
  FIRST_BATCH_PAGES,
  NEXT_BATCH_PAGES,
  TMDB_MAX_PAGE,
} from "../constants/movies";
import type { GenreResponse, MediaBatch, MediaResponse } from "../types/media";

const apiKey = import.meta.env.VITE_TMDB_API_KEY;

export async function fetchMediaGenres(
  mediaType: "movie" | "tv",
): Promise<GenreResponse> {
  const params = new URLSearchParams({
    api_key: apiKey,
    language: "en-US",
  });
  const response = await fetch(
    `https://api.themoviedb.org/3/genre/${mediaType}/list?${params}`,
  );
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
  return await response.json();
}

export async function fetchMediaBatch<T>(
  startPage: number,
  fetchPage: (page: number) => Promise<MediaResponse<T>>,
): Promise<MediaBatch<T>> {
  const count = startPage === 1 ? FIRST_BATCH_PAGES : NEXT_BATCH_PAGES;
  const endPage = Math.min(startPage + count - 1, TMDB_MAX_PAGE);

  const pages = await Promise.all(
    Array.from({ length: endPage - startPage + 1 }, (_, i) =>
      fetchPage(startPage + i),
    ),
  );

  const firstPage = pages[0];
  if (!firstPage) throw new Error("Empty media batch");

  return {
    results: pages.flatMap((page) => page.results),
    endPage,
    totalPages: firstPage.total_pages,
    totalResults: firstPage.total_results,
  };
}
