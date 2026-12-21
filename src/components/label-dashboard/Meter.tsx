// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { FunctionComponent } from "react";

interface Props {
  ratio: number;
  label: string;
  ticks?: { at: number; label: string }[];
}

const Meter: FunctionComponent<Props> = ({ ratio, label, ticks }) => {
  const clamped = Math.min(Math.max(ratio, 0), 1);
  return (
    <div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clamped * 100)}
        className="h-2 w-full overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${clamped * 100}%` }}
        />
      </div>
      {ticks && (
        <div className="relative mt-1.5 h-3 text-[10px] text-muted-foreground">
          {ticks.map(({ at, label }) => (
            <span
              key={label}
              className="absolute whitespace-nowrap -translate-x-1/2 first:translate-x-0 last:-translate-x-full"
              style={{ left: `${at * 100}%` }}
            >
              {label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default Meter;
