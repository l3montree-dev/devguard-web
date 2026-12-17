// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { Check } from "lucide-react";
import groupBy from "lodash/groupBy";
import * as m from "motion/react-m";

import CargoLabel from "./CargoLabel";
import { plans, scanning, seal } from "./choreography";

const SLOTS = Object.values(
  groupBy(plans, ({ cargo }) => `${cargo.bay}-${cargo.row}`),
);

export default function Manifest() {
  return (
    <div
      aria-hidden="true"
      className="@container relative mt-4 rounded-xl border border-foreground/10 bg-card px-4 py-3 font-mono text-[11px]"
    >
      <div className="mb-2 flex items-center justify-between gap-4 border-b border-foreground/10 pb-2">
        <span className="text-muted-foreground">
          <span className="tracking-widest">SBOM</span> · CycloneDX
        </span>
        <span className="grid justify-items-end">
          <m.span
            variants={scanning}
            className="col-start-1 row-start-1 flex items-center gap-1.5 text-muted-foreground"
          >
            <span className="size-1.5 rounded-full bg-primary" />
            Analysing supply chain
          </m.span>
          <m.span
            variants={seal}
            className="col-start-1 row-start-1 flex items-center gap-1.5 text-success"
          >
            <Check className="size-3" strokeWidth={2.5} />
            Signed · ready to ship
          </m.span>
        </span>
      </div>
      <ol className="grid gap-x-4 @sm:grid-cols-2 @lg:grid-cols-3">
        {SLOTS.map((entries, index) => (
          <li key={index} className="flex h-5 min-w-0 items-center gap-2">
            <span className="shrink-0 text-muted-foreground/90">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="grid min-w-0 flex-1">
              {entries.map((plan) => (
                <m.span
                  key={plan.cargo.version ?? plan.cargo.name}
                  variants={plan.row}
                  className="col-start-1 row-start-1 flex min-w-0 items-center gap-1.5"
                >
                  <CargoLabel cargo={plan.cargo} />
                </m.span>
              ))}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
