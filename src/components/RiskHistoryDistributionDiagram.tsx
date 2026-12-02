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
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { severityToColor } from "./common/Severity";
import { Skeleton } from "./ui/skeleton";

type CountBy = "cvePurl" | "artifact";

export function RiskHistoryDistributionDiagram({
  data,
  mode = "risk",
  countBy = "cvePurl",
  isLoading,
}: {
  data: RiskHistoryPoint[];
  mode?: "risk" | "cvss";
  countBy?: CountBy;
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
          {mode === "risk" ? "risk" : "CVSS"} severity develops over time
          {countBy === "artifact"
            ? ", counted per artifact."
            : ", the same CVE in the same package counts once."}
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
              critical: {
                label: "Critical",
                color: severityToColor("CRITICAL"),
              },
              criticalCvss: {
                label: "Critical",
                color: severityToColor("CRITICAL"),
              },
              high: { label: "High", color: severityToColor("HIGH") },
              highCvss: { label: "High", color: severityToColor("HIGH") },
              medium: { label: "Medium", color: severityToColor("MEDIUM") },
              mediumCvss: {
                label: "Medium",
                color: severityToColor("MEDIUM"),
              },
              low: { label: "Low", color: severityToColor("LOW") },
              lowCvss: { label: "Low", color: severityToColor("LOW") },
            }}
          >
            <AreaChart accessibilityLayer data={data}>
              <ChartLegend content={<ChartLegendContent />} />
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
                {["critical", "high", "medium", "low"].map((level) => {
                  const sev = level.toUpperCase();
                  return (
                    <linearGradient
                      key={level}
                      id={`fill-${level}`}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor={severityToColor(sev)}
                        stopOpacity={0.2}
                      />
                      <stop
                        offset="95%"
                        stopColor={severityToColor(sev)}
                        stopOpacity={0.2}
                      />
                    </linearGradient>
                  );
                })}
              </defs>
              {[
                { severity: "low", cvePurl: "cvePurlLow", artifact: "low" },
                {
                  severity: "medium",
                  cvePurl: "cvePurlMedium",
                  artifact: "medium",
                },
                { severity: "high", cvePurl: "cvePurlHigh", artifact: "high" },
                {
                  severity: "critical",
                  cvePurl: "cvePurlCritical",
                  artifact: "critical",
                },
              ].map(({ severity, cvePurl, artifact }) => {
                const dataKey = countBy === "artifact" ? artifact : cvePurl;
                return (
                  <Area
                    key={severity}
                    dataKey={mode === "risk" ? dataKey : dataKey + "Cvss"}
                    type="monotone"
                    stackId="1"
                    stroke={severityToColor(severity.toUpperCase())}
                    strokeWidth={2}
                    fill={`url(#fill-${severity})`}
                    fillOpacity={0.8}
                    dot={false}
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
