import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import ArrowIcon from "../Icons/ArrowIcon";
import CheckIcon from "../Icons/CheckIcon";
import GlobeIcon from "../Icons/GlobeIcon";

interface FilterDropdownProps {
  id: "decade" | "lang";
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

function FilterDropdown({
  id,
  label,
  value,
  options,
  onChange,
}: FilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const isDecade = id === "decade";
  const selected = options.find((option) => option.value === value);
  const active = !!selected?.value;

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !container.current?.contains(event.target)
      )
        setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <div
      ref={container}
      className={clsx(
        "text-foreground relative text-sm",
        isDecade ? "w-40" : "min-w-40 flex-1",
      )}
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") close();
      }}
    >
      {!isDecade && (
        <label htmlFor={id} className="mb-2 block font-medium">
          {label}
        </label>
      )}
      <button
        ref={trigger}
        type="button"
        id={id}
        aria-expanded={open}
        aria-controls={open ? id + "-options" : undefined}
        aria-label={selected ? label + ": " + selected.label : label}
        onClick={() => setOpen(!open)}
        className={clsx(
          "focus-visible:outline-primary flex h-10.5 w-full cursor-pointer items-center justify-between rounded-lg border px-3 focus-visible:outline-2",
          isDecade ? "bg-background" : "bg-surface",
          active
            ? "border-primary/60 text-primary"
            : "border-border hover:border-border-hover aria-expanded:border-border-active",
        )}
      >
        {isDecade && !active ? label : selected?.label}
        <ArrowIcon direction={open ? "up" : "down"} />
      </button>
      {open && (
        <div
          id={id + "-options"}
          role="group"
          aria-label={label}
          className={clsx(
            "bg-surface border-border absolute top-full z-30 mt-1.5 grid max-h-72 gap-1 overflow-y-auto rounded-xl border p-1.5 shadow-xl",
            isDecade ? "left-0 w-52 grid-cols-2" : "right-0 w-max min-w-full",
          )}
        >
          {options.map((option) => {
            const checked = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={checked}
                onClick={() => {
                  onChange(option.value);
                  close();
                }}
                className={clsx(
                  "focus-visible:outline-primary flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 focus-visible:outline-2 focus-visible:-outline-offset-2",
                  isDecade && "justify-center first:col-span-2",
                  !checked && "hover:bg-surface-hover",
                  checked &&
                    (active
                      ? "bg-primary/10 text-primary"
                      : "bg-surface-hover"),
                )}
              >
                {!isDecade && (
                  <span
                    aria-hidden="true"
                    className="grid h-5 w-8 place-items-center rounded bg-white/5 text-xs font-semibold uppercase"
                  >
                    {option.value || <GlobeIcon className="size-[18px]" />}
                  </span>
                )}
                {option.label}
                {!isDecade && (
                  <span className="ml-auto w-5">
                    {checked && <CheckIcon />}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default FilterDropdown;
