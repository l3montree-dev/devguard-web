// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { FunctionComponent } from "react";

export const timeRanges = [7, 14, 30, 90, 365] as const;
export type TimeRange = (typeof timeRanges)[number];

export const parseTimeRange = (value: string | null | undefined): TimeRange =>
  timeRanges.find((range) => String(range) === value) ?? 30;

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
          {range === 365 ? "1y" : `${range}d`}
        </TabsTrigger>
      ))}
    </TabsList>
  </Tabs>
);

export default TimeRangeTabs;
