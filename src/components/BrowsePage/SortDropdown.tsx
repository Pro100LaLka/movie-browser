import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import { MEDIA_SORT_OPTIONS, type MediaSort } from "../../constants/media";
import ArrowIcon from "../Icons/ArrowIcon";
import CheckIcon from "../Icons/CheckIcon";
import clsx from "clsx";

interface SortDropdownProps {
  sorting: MediaSort;
  onSortingChange: (value: MediaSort) => void;
}

function SortDropdown({ sorting, onSortingChange }: SortDropdownProps) {
  const { t } = useTranslation();

  const [isOpen, setIsOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event: PointerEvent) {
      const dropdown = dropdownRef.current;

      if (
        dropdown &&
        event.target instanceof Node &&
        !dropdown.contains(event.target)
      )
        setIsOpen(false);
    }

    document.addEventListener("click", handleClickOutside);

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [isOpen]);

  function handleOptionClick(sortOption: MediaSort) {
    onSortingChange(sortOption);
    setIsOpen(false);
  }

  return (
    <div ref={dropdownRef} className="relative">
      <button
        id="sorting"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="text-foreground bg-surface-elevated focus-visible:ring-primary hover:bg-surface-hover flex w-48 cursor-pointer items-center justify-between rounded-lg px-4 py-2 text-start font-medium focus-visible:ring-2 focus-visible:outline-none"
      >
        {t("sort." + sorting)}
        <ArrowIcon direction={isOpen ? "up" : "down"} />
      </button>
      {isOpen && (
        <ul className="bg-surface border-border absolute right-0 z-30 mt-2 flex w-56 flex-col rounded-lg border p-1 shadow-xl">
          {MEDIA_SORT_OPTIONS.map((sortOption) => (
            <li key={sortOption}>
              <button
                onClick={() => handleOptionClick(sortOption)}
                className={clsx(
                  "text-foreground focus-visible:outline-primary flex w-full items-center gap-2 rounded-md px-3 py-2 text-start focus-visible:outline-2",
                  sorting === sortOption ||
                    "hover:bg-surface-hover active:bg-surface-active cursor-pointer",
                  sorting === sortOption && "text-primary",
                )}
              >
                <span className="w-6">
                  {sorting === sortOption && <CheckIcon />}
                </span>
                {t("sort." + sortOption)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default SortDropdown;
