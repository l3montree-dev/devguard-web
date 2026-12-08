// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { FunctionComponent } from "react";

const timeRanges = [7, 14, 30, 90, 365] as const;
type TimeRange = (typeof timeRanges)[number];

export const parseTimeRange = (value: string | null | undefined): TimeRange =>
  timeRanges.find((range) => String(range) === value) ?? 30;

export const timeRangeLabel = (range: number) =>
  range === 365 ? "1y" : `${range}d`;

interface Props {
  value: TimeRange;
  onChange: (range: TimeRange) => void;
}

const TimeRangeTabs: FunctionComponent<Props> = ({ value, onChange }) => (
  <Tabs
    value={String(value)}
    onValueChange={(range) => onChange(parseTimeRange(range))}
  >
    <TabsList>
      {timeRanges.map((range) => (
        <TabsTrigger key={range} value={String(range)}>
          {timeRangeLabel(range)}
        </TabsTrigger>
      ))}
    </TabsList>
  </Tabs>
);

export default TimeRangeTabs;
