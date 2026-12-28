import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { LANGUAGES, type MediaFilter } from "../../constants/media";
import type { Genre, MediaFilters } from "../../types/media";

interface ActiveFiltersProps {
  selectedGenre: Genre;
  filters: MediaFilters;
  onRemoveGenre: () => void;
  onRemoveFilters: (keys: MediaFilter[]) => void;
  onClearAll: () => void;
}

interface Chip {
  id: string;
  label: string;
  onRemove: () => void;
}

function formatYears(t: TFunction, from: number, to: number) {
  if (from && to) return `${from}–${to}`;
  return from ? t("from") + " " + from : t("to") + " " + to;
}

function ActiveFilters({
  selectedGenre,
  filters,
  onRemoveGenre,
  onRemoveFilters,
  onClearAll,
}: ActiveFiltersProps) {
  const { t, i18n } = useTranslation();

  const chips: Chip[] = [];

  if (selectedGenre.id !== 0) {
    chips.push({
      id: "genre",
      label: t("genreLabel") + " " + selectedGenre.name,
      onRemove: onRemoveGenre,
    });
  }
  if (filters.yearFrom || filters.yearTo) {
    chips.push({
      id: "years",
      label: formatYears(t, filters.yearFrom, filters.yearTo),
      onRemove: () => onRemoveFilters(["year_from", "year_to"]),
    });
  }
  if (filters.runtimeMax !== null) {
    chips.push({
      id: "runtime",
      label: t("upTo", { value: filters.runtimeMax }),
      onRemove: () => onRemoveFilters(["runtime_max"]),
    });
  }
  if (filters.ratingMin > 0) {
    chips.push({
      id: "rating",
      label: t("rating") + " " + filters.ratingMin.toFixed(1) + "+",
      onRemove: () => onRemoveFilters(["rating_min"]),
    });
  }
  const language = LANGUAGES.find((l) => l.code === filters.lang);
  if (language) {
    chips.push({
      id: "lang",
      label:
        new Intl.DisplayNames([i18n.language], { type: "language" }).of(
          language.code,
        ) ?? language.name,
      onRemove: () => onRemoveFilters(["lang"]),
    });
  }

  if (chips.length === 0) return null;

  return (
    <ul
      aria-label={t("activeFilters")}
      className="mt-4 flex flex-wrap items-center gap-2.5"
    >
      {chips.map((chip) => (
        <li key={chip.id}>
          <button
            type="button"
            onClick={chip.onRemove}
            aria-label={t("remove", { label: chip.label })}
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
          {t("clearAll")}
        </button>
      </li>
    </ul>
  );
}

export default ActiveFilters;
