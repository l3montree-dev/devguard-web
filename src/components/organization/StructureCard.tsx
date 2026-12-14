// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import type { FunctionComponent } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface Props {
  amount?: number;
  label: string;
}

const StructureCard: FunctionComponent<Props> = ({ amount, label }) => (
  <Card className="flex flex-col items-center justify-center p-6">
    {amount === undefined ? (
      <Skeleton className="h-10 w-16" />
    ) : (
      <span className="text-4xl font-semibold">{amount}</span>
    )}
    <span className="mt-1 text-sm text-muted-foreground">{label}</span>
  </Card>
);

export default StructureCard;
