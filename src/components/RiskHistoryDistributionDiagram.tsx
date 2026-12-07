// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { RiskHistoryPoint } from "@/types/view/riskHistory";
import { Area, AreaChart, CartesianGrid, Dot, XAxis, YAxis } from "recharts";
import { severityToColor } from "./common/Severity";
import { Skeleton } from "./ui/skeleton";

// first entry is the bottom band
// highest zIndex for "low" so empty bands above don't cover up stroke of band below
const severityAreas = [
  { dataKey: "cvePurlLow", severity: "low", zIndex: 104 },
  { dataKey: "cvePurlMedium", severity: "medium", zIndex: 103 },
  { dataKey: "cvePurlHigh", severity: "high", zIndex: 102 },
  { dataKey: "cvePurlCritical", severity: "critical", zIndex: 101 },
];

export function RiskHistoryDistributionDiagram({
  data,
  mode = "risk",
  isLoading,
}: {
  data: RiskHistoryPoint[];
  mode?: "risk" | "cvss";
  isLoading: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          {mode === "risk" ? "Risk" : "CVSS"} Distribution Trend
        </CardTitle>
        <CardDescription>
          How the number of vulnerabilities per{" "}
          {mode === "risk" ? "risk" : "CVSS"} severity develops over time.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="w-full h-[300px]" />
        ) : data.length < 2 ? (
          <div className="flex h-[300px] w-full flex-col items-center justify-center gap-2 text-center">
            <span className="font-medium">Not enough history yet</span>
            <span className="max-w-base text-sm text-muted-foreground">
              At least 2 days of data are needed for a more meaningful trend.
              Check back {data.length < 1 ? "in 2 days" : "tomorrow"} to see how
              your {mode === "risk" ? "risk" : "CVSS"} distribution develops.
            </span>
          </div>
        ) : (
          <ChartContainer
            className="h-[300px] w-full"
            config={{
              cvePurlCritical: {
                label: "Critical",
                color: severityToColor("CRITICAL"),
              },
              cvePurlCriticalCvss: {
                label: "Critical",
                color: severityToColor("CRITICAL"),
              },
              cvePurlHigh: {
                label: "High",
                color: severityToColor("HIGH"),
              },
              cvePurlHighCvss: {
                label: "High",
                color: severityToColor("HIGH"),
              },
              cvePurlMedium: {
                label: "Medium",
                color: severityToColor("MEDIUM"),
              },
              cvePurlMediumCvss: {
                label: "Medium",
                color: severityToColor("MEDIUM"),
              },
              cvePurlLow: {
                label: "Low",
                color: severityToColor("LOW"),
              },
              cvePurlLowCvss: {
                label: "Low",
                color: severityToColor("LOW"),
              },
            }}
          >
            <AreaChart accessibilityLayer data={data}>
              <ChartLegend
                content={<ChartLegendContent />}
                itemSorter={(item) =>
                  ["Critical", "High", "Medium", "Low"].findIndex((severity) =>
                    String(item.dataKey).includes(severity),
                  )
                }
              />
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="day"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={(value) => {
                  return new Date(value).toLocaleDateString("de-DE", {
                    month: "short",
                    day: "numeric",
                  });
                }}
              />
              <YAxis />
              <ChartTooltip
                cursor={false}
                labelFormatter={(value) =>
                  new Date(String(value)).toLocaleDateString("de-DE", {
                    month: "short",
                    day: "numeric",
                  })
                }
                content={({ content, ...props }) => (
                  <ChartTooltipContent
                    {...props}
                    payload={[...(props.payload ?? [])].reverse()}
                    indicator="dot"
                    className="bg-background"
                  />
                )}
              />
              <defs>
                {severityAreas.map(({ severity }) => {
                  const color = severityToColor(severity.toUpperCase());
                  return (
                    <linearGradient
                      key={severity}
                      id={`fill-${severity}`}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor={color} stopOpacity={0.45} />
                      <stop offset="95%" stopColor={color} stopOpacity={0.1} />
                    </linearGradient>
                  );
                })}
              </defs>
              {severityAreas.map(({ dataKey, severity, zIndex }) => {
                const seriesKey = mode === "risk" ? dataKey : dataKey + "Cvss";
                return (
                  <Area
                    key={dataKey}
                    dataKey={seriesKey}
                    type="monotone"
                    stackId="1"
                    zIndex={zIndex}
                    stroke={severityToColor(severity.toUpperCase())}
                    strokeWidth={1.5}
                    fill={`url(#fill-${severity})`}
                    dot={false}
                    // hide dot for empty band
                    activeDot={(props) =>
                      props.payload[seriesKey] === 0 ? null : <Dot {...props} />
                    }
                  />
                );
              })}
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 font-medium leading-none"></div>
        <div className="leading-none text-muted-foreground"></div>
      </CardFooter>
    </Card>
  );
}
