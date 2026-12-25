import type { ReactNode } from "react";
import ArrowIcon from "../Icons/ArrowIcon";

interface SelectFieldProps {
  id: string;
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  children: ReactNode;
}

function SelectField({
  id,
  label,
  value,
  onChange,
  children,
}: SelectFieldProps) {
  return (
    <div className="flex min-w-40 flex-1 flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-muted text-xs font-medium tracking-wide uppercase"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          name={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="text-foreground border-border bg-surface hover:border-border-hover focus-visible:outline-primary h-10.5 w-full cursor-pointer appearance-none rounded-lg border pr-10 pl-3.5 text-sm focus-visible:outline-2"
        >
          {children}
        </select>
        <span className="text-muted pointer-events-none absolute top-1/2 right-3 -translate-y-1/2">
          <ArrowIcon direction="down" />
        </span>
      </div>
    </div>
  );
}

export default SelectField;
