// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import * as m from "motion/react-m";

import { cn } from "@/lib/utils";

import CargoLabel from "./CargoLabel";
import type { CargoPlan } from "./choreography";

export default function ScanTag({ plan }: { plan: CargoPlan }) {
  const { finding } = plan.cargo;

  return (
    <m.div
      variants={plan.tag}
      aria-hidden="true"
      className="pointer-events-none absolute -translate-x-1/2 translate-y-2"
      style={plan.tagStyle}
    >
      <div
        className={cn(
          "whitespace-nowrap rounded-lg border bg-card px-2 py-1 font-mono text-[10px] leading-4 sm:text-[11px] sm:leading-5",
          finding ? "border-destructive/50" : "border-foreground/10",
        )}
      >
        <div className="flex items-center gap-1.5">
          <CargoLabel cargo={plan.cargo} />
        </div>
        {finding ? (
          <div className="text-destructive">{finding} · blocked</div>
        ) : null}
      </div>
    </m.div>
  );
}
