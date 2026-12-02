// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import type { FunctionComponent } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getHumanReadableDuration } from "@/utils/common";

interface Props {
  averageAge: number | undefined;
  description?: string;
  footnote?: string;
}

const MAX_YEARS = 10;
const SECONDS_PER_YEAR = 365.25 * 24 * 60 * 60;

export type ColorLevel = "green" | "yellow" | "orange" | "red";

function ageToColorLevel(seconds: number): ColorLevel {
  const days = seconds / (60 * 60 * 24);
  if (days <= 364.25) return "green";
  if (days <= 2 * 364.25) return "yellow";
  if (days <= 5 * 364.25) return "orange";
  return "red";
}

const textColorClass: Record<ColorLevel, string> = {
  green: "text-success",
  yellow: "text-warning",
  orange: "text-severity-high",
  red: "text-destructive",
};

const markerColorClass: Record<ColorLevel, string> = {
  green: "bg-success",
  yellow: "bg-warning",
  orange: "bg-severity-high",
  red: "bg-destructive",
};

const DependencyAge: FunctionComponent<Props> = ({
  averageAge,
  description = "Average age of dependencies by publish date in the organization",
  footnote,
}) => {
  const age = averageAge ?? 0;
  const { duration, type } = getHumanReadableDuration(age);
  const colorLevel = ageToColorLevel(age);

  const years = age / SECONDS_PER_YEAR;
  const pct = Math.min((years / MAX_YEARS) * 100, 100);

  return (
    <Card className="flex flex-col">
      <CardHeader className="items-center pb-0">
        <CardTitle className="text-base">Dependency Age</CardTitle>
        <CardDescription className="text-center">{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col items-center justify-center gap-6 pt-6">
        <div className="flex flex-col items-center gap-1">
          <span
            className={`text-4xl font-semibold ${textColorClass[colorLevel]}`}
          >
            {duration}
          </span>
          <span className="text-sm text-muted-foreground">{type}</span>
        </div>
        <div className="w-full max-w-[240px]">
          <div className="relative h-2 w-full overflow-hidden rounded-full">
            <div className="absolute inset-0 flex">
              <div className="h-full w-[10%] bg-success-muted" />
              <div className="h-full w-[10%] bg-warning-muted" />
              <div className="h-full w-[30%] bg-severity-high-muted" />
              <div className="h-full w-[50%] bg-destructive-muted" />
            </div>
            <div
              className={`absolute top-0 h-full rounded-full ${markerColorClass[colorLevel]}`}
              style={{ width: `${Math.max(pct, 2)}%` }}
            />
          </div>
          <div className="relative mt-1.5 h-3 text-[10px] text-muted-foreground">
            <span className="absolute left-0 -translate-x-1/2">0</span>
            <span className="absolute left-[10%] -translate-x-1/2">1y</span>
            <span className="absolute left-[20%] -translate-x-1/2">2y</span>
            <span className="absolute left-[50%] -translate-x-1/2">5y</span>
            <span className="absolute right-0 translate-x-1/2">10y+</span>
          </div>
        </div>
        {footnote && (
          <span className="text-xs text-muted-foreground">{footnote}</span>
        )}
      </CardContent>
    </Card>
  );
};

export default DependencyAge;
