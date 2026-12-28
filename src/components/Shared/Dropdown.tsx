import { useEffect, useRef, useState } from "react";
import ArrowIcon from "../Icons/ArrowIcon";
import CheckIcon from "../Icons/CheckIcon";
import clsx from "clsx";

interface DropdownProps<T extends string> {
  id: string;
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

function Dropdown<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const selected = options.find((option) => option.value === value);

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
      className="bg-surface border-border relative flex max-w-full items-center gap-3 rounded-xl border py-1 pr-1 pl-4 shadow-lg"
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
      <label htmlFor={id} className="text-foreground/80 shrink-0 text-sm">
        {label}
      </label>
      <button
        ref={trigger}
        type="button"
        id={id}
        aria-label={label + ": " + selected?.label}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={open ? id + "-options" : undefined}
        className="text-foreground bg-surface-elevated focus-visible:ring-primary hover:bg-surface-hover flex w-48 min-w-0 cursor-pointer items-center justify-between gap-2 rounded-lg px-4 py-2 text-start font-medium focus-visible:ring-2 focus-visible:outline-none"
      >
        <span className="min-w-0 break-words">{selected?.label}</span>
        <span className="shrink-0">
          <ArrowIcon direction={open ? "up" : "down"} />
        </span>
      </button>
      {open && (
        <ul
          id={id + "-options"}
          aria-label={label}
          className="bg-surface border-border absolute top-full right-0 z-30 mt-1 flex max-h-72 w-56 max-w-full flex-col overflow-y-auto rounded-lg border p-1 shadow-xl"
        >
          {options.map((option) => (
            <li key={option.value}>
              <button
                type="button"
                aria-pressed={option.value === value}
                onClick={() => {
                  onChange(option.value);
                  close();
                }}
                className={clsx(
                  "focus-visible:outline-primary flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-start focus-visible:outline-2 focus-visible:-outline-offset-2",
                  option.value === value
                    ? "text-primary"
                    : "text-foreground hover:bg-surface-hover active:bg-surface-active",
                )}
              >
                <span className="w-6 shrink-0">
                  {option.value === value && <CheckIcon />}
                </span>
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Dropdown;
