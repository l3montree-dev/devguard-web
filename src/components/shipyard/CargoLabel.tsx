// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { Check, X } from "lucide-react";

import type { Cargo } from "./layout";

export default function CargoLabel({ cargo }: { cargo: Cargo }) {
  return (
    <>
      {cargo.finding ? (
        <X className="size-3 shrink-0 text-destructive" strokeWidth={2.5} />
      ) : (
        <Check className="size-3 shrink-0 text-success" strokeWidth={2.5} />
      )}
      <span className="truncate text-foreground/85">{cargo.name}</span>
      <span className="shrink-0 text-muted-foreground">
        {cargo.version ?? cargo.ecosystem}
      </span>
    </>
  );
}
