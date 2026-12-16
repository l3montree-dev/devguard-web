// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Skeleton } from "@/components/ui/skeleton";
import type { FunctionComponent } from "react";

interface Props {
  rows?: number;
}

const OverviewListSkeleton: FunctionComponent<Props> = ({ rows = 5 }) =>
  Array.from({ length: rows }, (_, i) => (
    <div key={i} className="border-b py-4 last:border-b-0">
      <Skeleton className="h-[46px]" />
    </div>
  ));

export default OverviewListSkeleton;
