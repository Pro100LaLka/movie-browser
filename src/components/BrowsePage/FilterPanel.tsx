import { useTranslation } from "react-i18next";
import {
  DECADES,
  LANGUAGES,
  RATING_RANGE,
  RUNTIME_RANGES,
  type MediaFilter,
} from "../../constants/media";
import type { MediaFilters, MediaType } from "../../types/media";
import YearPicker from "./YearPicker";
import RangeField from "./RangeField";
import SelectField from "./SelectField";

interface FilterPanelProps {
  mediaType: MediaType;
  filters: MediaFilters;
  canReset: boolean;
  onChange: (filter: MediaFilter, value: string | number) => void;
  onYearsChange: (from: number, to: number) => void;
  onReset: () => void;
}

function FilterPanel({
  mediaType,
  filters,
  canReset,
  onChange,
  onYearsChange,
  onReset,
}: FilterPanelProps) {
  const { t, i18n } = useTranslation();

  const languages = new Intl.DisplayNames([i18n.language], {
    type: "language",
  });
  const range = RUNTIME_RANGES[mediaType];
  const decade = DECADES.find(
    ({ from, to }) => from === filters.yearFrom && to === filters.yearTo,
  );
  const customRange = !decade && (filters.yearFrom > 0 || filters.yearTo > 0);

  return (
    <div className="bg-surface/95 border-border rounded-xl border p-5">
      <div className="flex flex-wrap items-end gap-5">
        <div className="flex flex-wrap items-end gap-2">
          <div>
            <p className="text-foreground mb-2 text-sm font-medium">
              {mediaType === "tv" ? t("premiereYear") : t("releaseYear")}
            </p>
            <div className="text-muted flex flex-wrap items-center gap-2">
              <YearPicker
                label="From"
                value={filters.yearFrom}
                otherYear={filters.yearTo}
                onChange={(from) => onYearsChange(from, filters.yearTo)}
              />
              <YearPicker
                label="To"
                value={filters.yearTo}
                otherYear={filters.yearFrom}
                onChange={(to) => onYearsChange(filters.yearFrom, to)}
              />
            </div>
          </div>
          <select
            id="decade"
            aria-label={t("decades")}
            className="bg-background text-foreground border-border hover:border-border-hover focus-visible:outline-primary h-10.5 w-40 cursor-pointer rounded-lg border px-3 text-sm focus-visible:outline-2"
            value={customRange ? "custom" : String(decade?.from ?? "")}
            onChange={(event) => {
              const selected = DECADES.find(
                ({ from }) => from === Number(event.target.value),
              );
              onYearsChange(selected?.from ?? 0, selected?.to ?? 0);
            }}
          >
            {customRange && (
              <option value="custom" hidden>
                {t("decades")}
              </option>
            )}
            <option value="">{t("allYears")}</option>
            {DECADES.slice()
              .reverse()
              .map(({ from }) => (
                <option key={from} value={from}>
                  {t("decade", { year: from })}
                </option>
              ))}
          </select>
        </div>

        <RangeField
          id="runtime_max"
          label={mediaType === "tv" ? t("episodeLength") : t("runtime")}
          value={filters.runtimeMax ?? range.max}
          {...range}
          formatValue={(v) =>
            v >= range.max ? t("any") : t("upTo", { value: v })
          }
          onCommit={(v) => onChange("runtime_max", v === range.max ? "" : v)}
        />
        <RangeField
          id="rating_min"
          label={t("minRating")}
          value={filters.ratingMin}
          {...RATING_RANGE}
          formatValue={(v) => (v === 0 ? t("any") : `${v.toFixed(1)}+`)}
          onCommit={(v) => onChange("rating_min", v)}
        />

        <SelectField
          id="lang"
          label={t("language")}
          value={filters.lang}
          onChange={(v) => onChange("lang", v)}
        >
          <option value="" className="bg-surface">
            {t("anyLanguage")}
          </option>
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code} className="bg-surface">
              {languages.of(l.code)}
            </option>
          ))}
        </SelectField>

        <button
          type="button"
          onClick={onReset}
          disabled={!canReset}
          className="border-border text-foreground hover:bg-surface-hover h-10.5 shrink-0 cursor-pointer rounded-lg border px-4.5 text-sm disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"
        >
          {t("reset")}
        </button>
      </div>
    </div>
  );
}

export default FilterPanel;
