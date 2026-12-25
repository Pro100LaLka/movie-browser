import { useState } from "react";

interface RangeFieldProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  formatValue: (value: number) => string;
  onCommit: (value: number) => void;
}

function RangeField({
  id,
  label,
  value,
  min,
  max,
  step,
  formatValue,
  onCommit,
}: RangeFieldProps) {
  const [draft, setDraft] = useState(value);

  const [syncedValue, setSyncedValue] = useState(value);
  if (value !== syncedValue) {
    setSyncedValue(value);
    setDraft(value);
  }

  function commit(e: { currentTarget: HTMLInputElement }) {
    const next = Number(e.currentTarget.value);
    if (next !== value) onCommit(next);
  }

  return (
    <div className="flex min-w-52 flex-1 flex-col gap-1.5">
      <div className="text-muted flex justify-between text-xs font-medium tracking-wide uppercase">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className="text-foreground normal-case">
          {formatValue(draft)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={draft}
        onChange={(e) => setDraft(Number(e.target.value))}
        onPointerUp={commit}
        onKeyUp={commit}
        className="accent-primary h-10.5 w-full cursor-pointer"
      />
    </div>
  );
}

export default RangeField;
