import { useSearchParams } from "react-router";
import {
  FILTER_DEFAULTS,
  CURRENT_YEAR,
  FIRST_YEAR,
  LANGUAGES,
  RATING_RANGE,
  RUNTIME_RANGES,
  type MediaFilter,
} from "../constants/media";
import type { MediaFilters, MediaType } from "../types/media";

function readNumber(
  raw: string | null,
  fallback: number,
  isValid: (n: number) => boolean,
) {
  if (raw === null) return fallback;
  const n = Number(raw);
  return Number.isFinite(n) && isValid(n) ? n : fallback;
}

function useMediaFilters(mediaType: MediaType) {
  const [searchParams, setSearchParams] = useSearchParams();

  const isYear = (n: number) =>
    Number.isInteger(n) && n >= FIRST_YEAR && n <= CURRENT_YEAR;
  let yearFrom = readNumber(searchParams.get("year_from"), 0, isYear);
  let yearTo = readNumber(searchParams.get("year_to"), 0, isYear);
  if (yearFrom && yearTo && yearFrom > yearTo)
    [yearFrom, yearTo] = [yearTo, yearFrom];

  const range = RUNTIME_RANGES[mediaType];
  const runtime = readNumber(
    searchParams.get("runtime_max"),
    range.max,
    (n) =>
      n >= range.min && n < range.max && (n - range.min) % range.step === 0,
  );
  const ratingMin = readNumber(
    searchParams.get("rating_min"),
    0,
    (n) => n >= RATING_RANGE.min && n <= RATING_RANGE.max,
  );
  const langParam = searchParams.get("lang");
  const lang = LANGUAGES.find((l) => l.code === langParam)?.code ?? "";

  const filters: MediaFilters = {
    yearFrom,
    yearTo,
    runtimeMax: runtime === range.max ? null : runtime,
    ratingMin,
    lang,
  };

  const hasActiveFilters =
    yearFrom !== 0 ||
    yearTo !== 0 ||
    filters.runtimeMax !== null ||
    ratingMin !== 0 ||
    lang !== "";

  function changeFilter(filter: MediaFilter, value: string | number) {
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

  function removeFilters(keys: MediaFilter[]) {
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

export default useMediaFilters;
