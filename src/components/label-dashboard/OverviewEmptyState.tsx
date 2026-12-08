// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { FunctionComponent, ReactNode } from "react";

interface Props {
  title: string;
  description: string;
  children?: ReactNode;
}

const PREVIEW_KPIS = [
  "Scan up-to-dateness",
  "Contact assigned",
  "Fixable backlog",
];

const PREVIEW_BARS = [35, 50, 42, 65, 58, 80, 70, 90];

const dashboardPreview = (
  <div
    aria-hidden
    className="pointer-events-none flex select-none flex-col gap-4 opacity-60 blur-[2px] mask-b-from-20%"
  >
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {PREVIEW_KPIS.map((title) => (
        <Card key={title}>
          <CardHeader>
            <CardTitle className="text-base">{title}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-8 w-20 rounded-md bg-muted" />
            <div className="mt-2 h-4 w-32 rounded-md bg-muted" />
          </CardContent>
        </Card>
      ))}
    </div>
    <Card className="flex h-40 items-end gap-3 p-6">
      {PREVIEW_BARS.map((height) => (
        <div
          key={height}
          className="flex-1 rounded-t-md bg-muted"
          style={{ height: `${height}%` }}
        />
      ))}
    </Card>
  </div>
);

const OverviewEmptyState: FunctionComponent<Props> = ({
  title,
  description,
  children,
}) => (
  <div className="relative mt-8">
    {dashboardPreview}
    <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">
        {description}
      </p>
      {children ? (
        <div className="mt-5 flex flex-col items-center gap-5">{children}</div>
      ) : null}
    </div>
  </div>
);

export default OverviewEmptyState;
