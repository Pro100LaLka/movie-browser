import {
  DECADES,
  LANGUAGES,
  RATING_RANGE,
  RUNTIME_RANGE,
  type MovieFilter,
} from "../../constants/movies";
import type { MovieFilters } from "../../types/movies";
import YearPicker from "./YearPicker";
import RangeField from "./RangeField";
import SelectField from "./SelectField";

interface FilterPanelProps {
  filters: MovieFilters;
  canReset: boolean;
  onChange: (filter: MovieFilter, value: string | number) => void;
  onYearsChange: (from: number, to: number) => void;
  onReset: () => void;
}

function FilterPanel({
  filters,
  canReset,
  onChange,
  onYearsChange,
  onReset,
}: FilterPanelProps) {
  return (
    <div className="bg-surface border-border rounded-xl border p-5">
      <div className="flex flex-wrap items-end gap-5">
        <div>
          <p className="text-muted mb-1.5 text-xs font-medium tracking-wide uppercase">
            Release year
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
          label="Runtime"
          value={filters.runtimeMax}
          {...RUNTIME_RANGE}
          formatValue={(v) =>
            v >= RUNTIME_RANGE.max ? "Any" : `Up to ${v} min`
          }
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
      <div className="mt-4 flex flex-wrap gap-2">
        {[{ from: 0, to: 0 }, ...DECADES].map(({ from, to }) => (
          <button
            key={from}
            type="button"
            aria-pressed={filters.yearFrom === from && filters.yearTo === to}
            onClick={() => onYearsChange(from, to)}
            className="text-foreground border-border hover:bg-surface-hover aria-pressed:bg-primary aria-pressed:text-on-primary focus-visible:outline-primary cursor-pointer rounded-full border px-4 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 aria-pressed:border-transparent aria-pressed:font-medium"
          >
            {from ? from + "s" : "All years"}
          </button>
        ))}
      </div>
    </div>
  );
}

export default FilterPanel;
