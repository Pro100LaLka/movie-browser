import { useSearchParams } from "react-router";
import {
  FILTER_DEFAULTS,
  CURRENT_YEAR,
  FIRST_YEAR,
  LANGUAGES,
  RATING_RANGE,
  RUNTIME_RANGE,
  type MovieFilter,
} from "../constants/movies";
import type { MovieFilters } from "../types/movies";

function readNumber(
  raw: string | null,
  fallback: number,
  isValid: (n: number) => boolean,
) {
  if (raw === null) return fallback;
  const n = Number(raw);
  return Number.isFinite(n) && isValid(n) ? n : fallback;
}

function useMovieFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const isYear = (n: number) =>
    Number.isInteger(n) && n >= FIRST_YEAR && n <= CURRENT_YEAR;
  let yearFrom = readNumber(searchParams.get("year_from"), 0, isYear);
  let yearTo = readNumber(searchParams.get("year_to"), 0, isYear);
  if (yearFrom && yearTo && yearFrom > yearTo)
    [yearFrom, yearTo] = [yearTo, yearFrom];

  const runtimeMax = readNumber(
    searchParams.get("runtime_max"),
    RUNTIME_RANGE.max,
    (n) => n >= RUNTIME_RANGE.min && n <= RUNTIME_RANGE.max,
  );
  const ratingMin = readNumber(
    searchParams.get("rating_min"),
    0,
    (n) => n >= RATING_RANGE.min && n <= RATING_RANGE.max,
  );
  const langParam = searchParams.get("lang");
  const lang = LANGUAGES.find((l) => l.code === langParam)?.code ?? "";

  const filters: MovieFilters = {
    yearFrom,
    yearTo,
    runtimeMax,
    ratingMin,
    lang,
  };

  const hasActiveFilters =
    yearFrom !== 0 ||
    yearTo !== 0 ||
    runtimeMax !== RUNTIME_RANGE.max ||
    ratingMin !== 0 ||
    lang !== "";

  function changeFilter(filter: MovieFilter, value: string | number) {
    setSearchParams((prev) => {
      if (String(value) === FILTER_DEFAULTS[filter]) prev.delete(filter);
      else prev.set(filter, String(value));
      return prev;
    });
  }

  function changeYears(from: number, to: number) {
    setSearchParams((prev) => {
      if (from) prev.set("year_from", String(from));
      else prev.delete("year_from");
      if (to) prev.set("year_to", String(to));
      else prev.delete("year_to");
      return prev;
    });
  }

  function removeFilters(keys: MovieFilter[]) {
    setSearchParams((prev) => {
      for (const key of keys) prev.delete(key);
      return prev;
    });
  }

  function resetFilters() {
    setSearchParams((prev) => {
      for (const filter of Object.keys(FILTER_DEFAULTS)) prev.delete(filter);
      return prev;
    });
  }

  return {
    filters,
    hasActiveFilters,
    changeFilter,
    changeYears,
    removeFilters,
    resetFilters,
  };
}

export default useMovieFilters;
