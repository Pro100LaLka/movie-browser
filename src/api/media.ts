import { HttpError } from "./HttpError";
import {
  FIRST_BATCH_PAGES,
  NEXT_BATCH_PAGES,
  TMDB_MAX_PAGE,
  type MediaSort,
} from "../constants/media";
import type {
  GenreResponse,
  MediaBatch,
  MediaResponse,
  MediaType,
} from "../types/media";

const apiKey = import.meta.env.VITE_TMDB_API_KEY;

export function setSortAndDates(
  params: URLSearchParams,
  sorting: MediaSort,
  dateField: "primary_release_date" | "first_air_date",
  yearFrom: number,
  yearTo: number,
) {
  const sortBy = {
    popular: "popularity.desc",
    "most voted": "vote_count.desc",
    "highest rated": "vote_average.desc",
    "newest first": `${dateField}.desc`,
    "oldest first": `${dateField}.asc`,
  };
  params.set("sort_by", sortBy[sorting]);

  if (yearFrom) params.set(`${dateField}.gte`, `${yearFrom}-01-01`);
  let endDate = yearTo ? `${yearTo}-12-31` : "";
  if (sorting === "newest first") {
    // Exclude future releases while respecting an earlier end year.
    const today = new Date().toISOString().slice(0, 10);
    if (!endDate || endDate > today) endDate = today;
  }
  if (endDate) params.set(`${dateField}.lte`, endDate);
}

export async function fetchMediaGenres(
  language: string,
  mediaType: MediaType,
): Promise<GenreResponse> {
  const params = new URLSearchParams({
    api_key: apiKey,
    language,
  });
  const response = await fetch(
    `https://api.themoviedb.org/3/genre/${mediaType}/list?${params}`,
  );
  if (!response.ok) throw new HttpError(response.status);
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
