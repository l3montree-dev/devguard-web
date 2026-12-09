// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  HEX_COLOR,
  randomLabelColor,
  readableTextColor,
} from "@/utils/labelColor";
import { RefreshCw } from "lucide-react";
import type { FunctionComponent } from "react";

interface Props {
  value: string;
  onChange: (color: string) => void;
}

const PRESETS = [
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#84cc16",
  "#22c55e",
  "#14b8a6",
  "#06b6d4",
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#64748b",
];

const FALLBACK = "#64748b";

const LabelColorPicker: FunctionComponent<Props> = ({ value, onChange }) => {
  const color = HEX_COLOR.test(value) ? value : FALLBACK;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Pick a random color"
          onClick={() => onChange(randomLabelColor())}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-opacity hover:opacity-90"
          style={{
            backgroundColor: color,
            color: readableTextColor(color, color),
          }}
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
        <Input
          aria-label="Hex color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
          pattern="#[0-9a-fA-F]{6}"
          maxLength={7}
          spellCheck={false}
          className="h-8 w-24 font-mono text-sm"
        />
        <label className="relative h-5 w-5 cursor-pointer rounded-full bg-[conic-gradient(#ef4444,#f59e0b,#84cc16,#06b6d4,#6366f1,#ec4899,#ef4444)] transition-transform hover:scale-110">
          <input
            type="color"
            aria-label="Custom color"
            value={color}
            onChange={(e) => onChange(e.target.value)}
            className="sr-only"
          />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            aria-label={`Use color ${preset}`}
            aria-pressed={value.toLowerCase() === preset}
            onClick={() => onChange(preset)}
            className={cn(
              "h-5 w-5 rounded-full transition-transform hover:scale-110",
              value.toLowerCase() === preset &&
                "ring-2 ring-ring ring-offset-1 ring-offset-background",
            )}
            style={{ backgroundColor: preset }}
          />
        ))}
      </div>
    </div>
  );
};

export default LabelColorPicker;
