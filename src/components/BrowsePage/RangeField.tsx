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

  const isRuntime = id === "runtime_max";

  return (
    <div
      className={`flex flex-1 flex-col gap-2 ${isRuntime ? "min-w-56" : "min-w-44"}`}
    >
      <div className="text-foreground flex flex-wrap justify-between gap-x-1 text-sm font-medium">
        <label htmlFor={id}>{label}</label>
        <output
          htmlFor={id}
          className={isRuntime ? "text-teal-300" : "text-primary"}
        >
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
        className={`h-10.5 w-full cursor-pointer ${isRuntime ? "accent-teal-300" : "accent-primary"}`}
      />
    </div>
  );
}

export default RangeField;
