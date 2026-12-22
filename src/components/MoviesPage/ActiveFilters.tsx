import {
  LANGUAGES,
  RUNTIME_RANGE,
  type MovieFilter,
} from "../../constants/movies";
import type { Genre } from "../../types/media";
import type { MovieFilters } from "../../types/movies";

interface ActiveFiltersProps {
  selectedGenre: Genre;
  filters: MovieFilters;
  onRemoveGenre: () => void;
  onRemoveFilters: (keys: MovieFilter[]) => void;
  onClearAll: () => void;
}

interface Chip {
  id: string;
  label: string;
  onRemove: () => void;
}

function formatYears(from: number, to: number) {
  if (from && to) return `${from}–${to}`;
  return from ? `From ${from}` : `Until ${to}`;
}

function ActiveFilters({
  selectedGenre,
  filters,
  onRemoveGenre,
  onRemoveFilters,
  onClearAll,
}: ActiveFiltersProps) {
  const chips: Chip[] = [];

  if (selectedGenre.id !== 0) {
    chips.push({
      id: "genre",
      label: `Genre: ${selectedGenre.name}`,
      onRemove: onRemoveGenre,
    });
  }
  if (filters.yearFrom || filters.yearTo) {
    chips.push({
      id: "years",
      label: formatYears(filters.yearFrom, filters.yearTo),
      onRemove: () => onRemoveFilters(["year_from", "year_to"]),
    });
  }
  if (filters.runtimeMax < RUNTIME_RANGE.max) {
    chips.push({
      id: "runtime",
      label: `Up to ${filters.runtimeMax} min`,
      onRemove: () => onRemoveFilters(["runtime_max"]),
    });
  }
  if (filters.ratingMin > 0) {
    chips.push({
      id: "rating",
      label: `Rating ${filters.ratingMin.toFixed(1)}+`,
      onRemove: () => onRemoveFilters(["rating_min"]),
    });
  }
  const language = LANGUAGES.find((l) => l.code === filters.lang);
  if (language) {
    chips.push({
      id: "lang",
      label: language.name,
      onRemove: () => onRemoveFilters(["lang"]),
    });
  }

  if (chips.length === 0) return null;

  return (
    <ul
      aria-label="Active filters"
      className="mt-4 flex flex-wrap items-center gap-2.5"
    >
      {chips.map((chip) => (
        <li key={chip.id}>
          <button
            type="button"
            onClick={chip.onRemove}
            aria-label={`Remove filter: ${chip.label}`}
            className="border-primary text-primary hover:bg-surface-hover focus-visible:outline-primary flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1 text-sm focus-visible:outline-2"
          >
            {chip.label}
            <span aria-hidden="true" className="text-base leading-none">
              &times;
            </span>
          </button>
        </li>
      ))}
      <li>
        <button
          type="button"
          onClick={onClearAll}
          className="text-foreground hover:text-muted focus-visible:outline-primary cursor-pointer rounded-md px-2 py-1 text-sm underline underline-offset-2 focus-visible:outline-2"
        >
          Clear all
        </button>
      </li>
    </ul>
  );
}

export default ActiveFilters;
