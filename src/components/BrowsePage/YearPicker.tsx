import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import { CURRENT_YEAR, FIRST_YEAR } from "../../constants/media";
import ArrowIcon from "../Icons/ArrowIcon";

interface YearPickerProps {
  label: "From" | "To" | "Year";
  value: number;
  otherYear: number;
  onChange: (year: number) => void;
}

const PAGE_SIZE = 20;

function YearPicker({ label, value, otherYear, onChange }: YearPickerProps) {
  const { t } = useTranslation();

  const yearLabel =
    label === "Year"
      ? t("chooseYear")
      : label === "From"
        ? t("fromYear")
        : t("toYear");
  const [isOpen, setIsOpen] = useState(false);
  const [page, setPage] = useState(0);
  const pickerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const lastYear = CURRENT_YEAR - page * PAGE_SIZE;
  const firstYear = Math.max(FIRST_YEAR, lastYear - PAGE_SIZE + 1);
  const years = Array.from(
    { length: lastYear - firstYear + 1 },
    (_, i) => lastYear - i,
  );

  function togglePicker() {
    const year = value || otherYear || CURRENT_YEAR;
    setPage(Math.floor((CURRENT_YEAR - year) / PAGE_SIZE));
    setIsOpen(!isOpen);
  }

  function closePicker() {
    setIsOpen(false);
    triggerRef.current?.focus();
  }

  function selectYear(year: number) {
    onChange(year);
    closePicker();
  }

  useEffect(() => {
    if (!isOpen) return;

    function handleOutsideClick(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !pickerRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    return () =>
      document.removeEventListener("pointerdown", handleOutsideClick);
  }, [isOpen]);

  return (
    <div
      ref={pickerRef}
      className="text-foreground relative text-sm"
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          setIsOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && isOpen) closePicker();
      }}
    >
      <button
        type="button"
        ref={triggerRef}
        aria-expanded={isOpen}
        aria-label={yearLabel + ": " + (value || t("anyYear"))}
        onClick={togglePicker}
        className="bg-background border-border hover:border-border-hover aria-expanded:border-primary focus-visible:outline-primary flex h-10.5 w-23 cursor-pointer items-center justify-between rounded-lg border px-3 focus-visible:outline-2"
      >
        {value || (label === "From" ? t("from") : t("to"))}
        <ArrowIcon direction={isOpen ? "up" : "down"} />
      </button>
      {isOpen && (
        <div
          className={`bg-surface-elevated border-border absolute top-full z-20 mt-1.5 w-88 max-w-[94vw] rounded-xl border p-3 shadow-xl ${label === "Year" ? "left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0" : "left-0"}`}
        >
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              aria-label={t("earlier")}
              disabled={firstYear === FIRST_YEAR}
              onClick={() => setPage(page + 1)}
              className="bg-surface enabled:hover:bg-surface-hover cursor-pointer rounded-lg p-2 disabled:cursor-default disabled:opacity-30"
            >
              <ArrowIcon direction="left" />
            </button>
            <span className="font-medium" aria-live="polite">
              {label === "Year"
                ? t("chooseYear")
                : label === "From"
                  ? t("from")
                  : t("to")}{" "}
              · {firstYear} – {lastYear}
            </span>
            <button
              type="button"
              aria-label={t("later")}
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
              className="bg-surface enabled:hover:bg-surface-hover cursor-pointer rounded-lg p-2 disabled:cursor-default disabled:opacity-30"
            >
              <ArrowIcon direction="right" />
            </button>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {years.map((year) => (
              <button
                key={year}
                type="button"
                disabled={
                  otherYear !== 0 &&
                  (label === "From" ? year > otherYear : year < otherYear)
                }
                aria-pressed={year === value}
                onClick={() => selectYear(year)}
                className="bg-surface enabled:hover:outline-primary aria-pressed:bg-primary aria-pressed:text-on-primary cursor-pointer rounded-lg py-2 enabled:hover:outline disabled:cursor-default disabled:opacity-30"
              >
                {year}
              </button>
            ))}
          </div>
          {label !== "Year" && (
            <button
              type="button"
              onClick={() => selectYear(0)}
              aria-pressed={value === 0}
              className="text-primary bg-surface hover:bg-surface-hover mt-2 w-full cursor-pointer rounded-lg py-2"
            >
              {t("anyYear")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default YearPicker;
