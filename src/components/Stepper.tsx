"use client";

import { Minus, Plus } from "lucide-react";
import { formatGrams } from "@/lib/format";

export default function Stepper({
  grams,
  step,
  onChange,
  label,
}: {
  grams: number;
  step: number;
  onChange: (delta: number) => void;
  label: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-full bg-leaf-soft p-1">
      <button
        type="button"
        onClick={() => onChange(-step)}
        aria-label={`− ${label}`}
        className="grid size-9 place-items-center rounded-full bg-white text-leaf shadow-sm active:scale-95"
      >
        <Minus className="size-4" />
      </button>
      <span className="min-w-14 text-center text-sm font-bold tabular-nums text-leaf" aria-live="polite">
        {formatGrams(grams)}
      </span>
      <button
        type="button"
        onClick={() => onChange(step)}
        aria-label={`+ ${label}`}
        className="grid size-9 place-items-center rounded-full bg-leaf text-white shadow-sm active:scale-95"
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
