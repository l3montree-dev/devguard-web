// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { scoreToText } from "@/components/common/OpenSsfScore";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { FunctionComponent } from "react";

interface Props {
  averageScore: number;
  footnote?: string;
}

const textColorClass: Record<string, string> = {
  Bad: "text-destructive",
  Mid: "text-severity-high",
  Good: "text-warning",
  Awesome: "text-success",
};

const markerColorClass: Record<string, string> = {
  Bad: "bg-destructive",
  Mid: "bg-severity-high",
  Good: "bg-warning",
  Awesome: "bg-success",
};

const ScorecardScore: FunctionComponent<Props> = ({
  averageScore,
  footnote,
}) => {
  const hasData = averageScore > 0;
  const rating = scoreToText(averageScore);

  return (
    <Card className="flex flex-col">
      <CardHeader className="items-center pb-0">
        <CardTitle className="text-base">OpenSSF Scorecard</CardTitle>
        <CardDescription className="text-center">
          Average scorecard score of the dependencies which have one
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col items-center justify-center gap-6 pt-6">
        <div className="flex flex-col items-center gap-1">
          <span
            className={`text-4xl font-semibold ${hasData ? textColorClass[rating] : "text-muted-foreground"}`}
          >
            {hasData ? averageScore.toFixed(1) : "–"}
          </span>
          <span className="text-sm text-muted-foreground">
            {hasData ? rating : "No scorecard data"}
          </span>
        </div>
        <div className="w-full max-w-[240px]">
          <div className="relative h-2 w-full overflow-hidden rounded-full">
            {/* the zones follow scoreToText: bad < 3, mid < 5, good <= 7, awesome above */}
            <div className="absolute inset-0 flex">
              <div className="h-full w-[30%] bg-destructive-muted" />
              <div className="h-full w-[20%] bg-severity-high-muted" />
              <div className="h-full w-[20%] bg-warning-muted" />
              <div className="h-full w-[30%] bg-success-muted" />
            </div>
            {hasData && (
              <div
                className={`absolute top-0 h-full rounded-full ${markerColorClass[rating]}`}
                style={{ width: `${Math.max(averageScore * 10, 2)}%` }}
              />
            )}
          </div>
          <div className="relative mt-1.5 h-3 text-[10px] text-muted-foreground">
            <span className="absolute left-0 -translate-x-1/2">0</span>
            <span className="absolute left-[30%] -translate-x-1/2">3</span>
            <span className="absolute left-[50%] -translate-x-1/2">5</span>
            <span className="absolute left-[70%] -translate-x-1/2">7</span>
            <span className="absolute right-0 translate-x-1/2">10</span>
          </div>
        </div>
        {footnote && (
          <span className="text-xs text-muted-foreground">{footnote}</span>
        )}
      </CardContent>
    </Card>
  );
};

export default ScorecardScore;
