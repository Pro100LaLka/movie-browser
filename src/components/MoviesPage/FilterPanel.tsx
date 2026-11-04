import {
  FILTER_YEARS,
  LANGUAGES,
  RATING_RANGE,
  RUNTIME_RANGE,
  type MovieFilter,
} from "../../constants/movies";
import type { MovieFilters } from "../../types/movies";
import RangeField from "./RangeField";
import SelectField from "./SelectField";

interface FilterPanelProps {
  filters: MovieFilters;
  canReset: boolean;
  onChange: (filter: MovieFilter, value: string | number) => void;
  onReset: () => void;
}

function FilterPanel({
  filters,
  canReset,
  onChange,
  onReset,
}: FilterPanelProps) {
  return (
    <div className="bg-surface border-border flex items-end gap-5 rounded-xl border p-5">
      <div className="flex flex-[1.3] gap-3">
        <SelectField
          id="year_from"
          label="From year"
          value={filters.yearFrom}
          onChange={(v) => onChange("year_from", v)}
        >
          <option value="0" className="bg-surface">
            Any year
          </option>
          {FILTER_YEARS.map((year) => (
            <option
              key={year}
              value={year}
              disabled={filters.yearTo !== 0 && year > filters.yearTo}
              className="bg-surface"
            >
              {year}
            </option>
          ))}
        </SelectField>
        <SelectField
          id="year_to"
          label="To year"
          value={filters.yearTo}
          onChange={(v) => onChange("year_to", v)}
        >
          <option value="0" className="bg-surface">
            Any year
          </option>
          {FILTER_YEARS.map((year) => (
            <option
              key={year}
              value={year}
              disabled={filters.yearFrom !== 0 && year < filters.yearFrom}
              className="bg-surface"
            >
              {year}
            </option>
          ))}
        </SelectField>
      </div>

      <RangeField
        id="runtime_max"
        label="Runtime"
        value={filters.runtimeMax}
        {...RUNTIME_RANGE}
        formatValue={(v) => (v >= RUNTIME_RANGE.max ? "Any" : `Up to ${v} min`)}
        onCommit={(v) => onChange("runtime_max", v)}
      />
      <RangeField
        id="rating_min"
        label="Min rating"
        value={filters.ratingMin}
        {...RATING_RANGE}
        formatValue={(v) => (v === 0 ? "Any" : `${v.toFixed(1)}+`)}
        onCommit={(v) => onChange("rating_min", v)}
      />

      <SelectField
        id="lang"
        label="Language"
        value={filters.lang}
        onChange={(v) => onChange("lang", v)}
      >
        <option value="" className="bg-surface">
          Any language
        </option>
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code} className="bg-surface">
            {l.name}
          </option>
        ))}
      </SelectField>

      <button
        type="button"
        onClick={onReset}
        disabled={!canReset}
        className="border-border text-foreground hover:bg-surface-hover h-10.5 shrink-0 cursor-pointer rounded-lg border px-4.5 text-sm disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"
      >
        Reset
      </button>
    </div>
  );
}

export default FilterPanel;
