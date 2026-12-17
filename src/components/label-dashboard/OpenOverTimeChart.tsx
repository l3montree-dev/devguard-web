// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

"use client";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { FunctionComponent } from "react";
import { Area, AreaChart, XAxis } from "recharts";

interface Props {
  points: { day: string; open: number }[];
}

const chartConfig = {
  open: { label: "Open", color: "hsl(0 84% 60%)" },
} satisfies ChartConfig;

const formatDay = (value: string) =>
  new Date(value).toLocaleDateString("de-DE", {
    month: "short",
    day: "numeric",
  });

const OpenOverTimeChart: FunctionComponent<Props> = ({ points }) => (
  <ChartContainer config={chartConfig} className="h-[120px] w-full text-sm">
    <AreaChart accessibilityLayer data={points}>
      <XAxis
        dataKey="day"
        tickLine={false}
        axisLine={false}
        tickMargin={8}
        minTickGap={24}
        tickFormatter={formatDay}
      />
      <ChartTooltip
        cursor={false}
        labelFormatter={(value) => formatDay(String(value))}
        content={<ChartTooltipContent indicator="dot" />}
      />
      <Area
        dataKey="open"
        type="monotone"
        stroke="var(--color-open)"
        fill="var(--color-open)"
        fillOpacity={0.2}
        strokeWidth={2}
      />
    </AreaChart>
  </ChartContainer>
);

export default OpenOverTimeChart;
