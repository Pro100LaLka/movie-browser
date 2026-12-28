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

  return (
    <div className="bg-surface border-border rounded-xl border p-5">
      <div className="flex flex-wrap items-end gap-5">
        <div>
          <p className="text-muted mb-1.5 text-xs font-medium tracking-wide uppercase">
            {mediaType === "tv" ? t("premiereYear") : t("releaseYear")}
          </p>
          <div className="text-muted flex items-center gap-2">
            <YearPicker
              label="From"
              value={filters.yearFrom}
              otherYear={filters.yearTo}
              onChange={(from) => onYearsChange(from, filters.yearTo)}
            />
            <span>&ndash;</span>
            <YearPicker
              label="To"
              value={filters.yearTo}
              otherYear={filters.yearFrom}
              onChange={(to) => onYearsChange(filters.yearFrom, to)}
            />
          </div>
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
      <div className="mt-4 flex flex-wrap gap-2">
        {[{ from: 0, to: 0 }, ...DECADES].map(({ from, to }) => (
          <button
            key={from}
            type="button"
            aria-pressed={filters.yearFrom === from && filters.yearTo === to}
            onClick={() => onYearsChange(from, to)}
            className="text-foreground border-border hover:bg-surface-hover aria-pressed:bg-primary aria-pressed:text-on-primary focus-visible:outline-primary cursor-pointer rounded-full border px-4 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 aria-pressed:border-transparent aria-pressed:font-medium"
          >
            {from ? t("decade", { year: from }) : t("allYears")}
          </button>
        ))}
      </div>
    </div>
  );
}

export default FilterPanel;
