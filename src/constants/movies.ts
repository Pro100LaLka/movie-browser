import type { Genre } from "../types/media";
import type { MovieFilters } from "../types/movies";

export const TMDB_MAX_PAGE = 500;
export const FIRST_BATCH_PAGES = 3;
export const NEXT_BATCH_PAGES = 2;

export const UNSELECTED_GENRE: Genre = {
  id: 0,
  name: "All",
};

export const MIN_SEARCH_LENGTH = 2;

export const FIRST_YEAR = 1950;
export const CURRENT_YEAR = new Date().getFullYear();

export const DECADES: { from: number; to: number }[] = [];
for (
  let year = FIRST_YEAR;
  year <= CURRENT_YEAR - (CURRENT_YEAR % 10);
  year += 10
) {
  DECADES.push({ from: year, to: Math.min(year + 9, CURRENT_YEAR) });
}

export const RUNTIME_RANGE = { min: 40, max: 240, step: 10 } as const;
export const RATING_RANGE = { min: 0, max: 10, step: 0.5 } as const;

export const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "fr", name: "French" },
  { code: "es", name: "Spanish" },
  { code: "ru", name: "Russian" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
] as const;

export const FILTER_DEFAULTS = {
  year_from: "0",
  year_to: "0",
  runtime_max: String(RUNTIME_RANGE.max),
  rating_min: "0",
  lang: "",
} as const;

export type MovieFilter = keyof typeof FILTER_DEFAULTS;

export const DEFAULT_MOVIE_FILTERS: MovieFilters = {
  yearFrom: 0,
  yearTo: 0,
  runtimeMax: RUNTIME_RANGE.max,
  ratingMin: 0,
  lang: "",
};
