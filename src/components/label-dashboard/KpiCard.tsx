// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { classNames } from "@/utils/common";
import { ClockIcon } from "@heroicons/react/24/outline";
import type { FunctionComponent, ReactNode } from "react";
import CardInfoTitle from "./CardInfoTitle";

interface Props {
  title: string;
  description: string;
  value?: ReactNode;
  detail?: ReactNode;
  trend?: ReactNode;
  emptyText?: string;
  timeRange?: string;
  isLoading?: boolean;
  comingSoon?: boolean;
  children?: ReactNode;
}

const KpiCard: FunctionComponent<Props> = ({
  title,
  description,
  value,
  detail,
  trend,
  emptyText,
  timeRange,
  isLoading = false,
  comingSoon = false,
  children,
}) => (
  <Card
    className={classNames(
      "flex flex-col",
      comingSoon && "border-dashed opacity-60 shadow-none",
    )}
  >
    <CardHeader className="flex-row items-center justify-between gap-2 space-y-0">
      <CardInfoTitle title={title} description={description} />
      {timeRange && (
        <span
          title="Depends on the selected time range"
          className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground/70"
        >
          <ClockIcon className="h-3.5 w-3.5" />
          {timeRange}
        </span>
      )}
    </CardHeader>
    <CardContent className="mt-auto">
      {comingSoon ? (
        <>
          <div aria-hidden className="space-y-2">
            <div className="h-8 w-20 rounded-md bg-muted" />
            <div className="h-3 w-32 rounded-md bg-muted" />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Coming soon</p>
        </>
      ) : isLoading ? (
        children ? (
          <Skeleton className="h-[120px] w-full" />
        ) : (
          <>
            <Skeleton className="h-9 w-24" />
            <Skeleton className="mt-2 h-4 w-32" />
          </>
        )
      ) : emptyText ? (
        <p className="text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        <>
          {children ?? (
            <div className="flex items-center gap-2">
              <p className="text-3xl font-semibold">{value}</p>
              {trend}
            </div>
          )}
          {detail && (
            <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
              {detail}
            </div>
          )}
        </>
      )}
    </CardContent>
  </Card>
);

export default KpiCard;
