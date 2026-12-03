// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import LabelDashboard from "./LabelDashboard";
import LabelFilter from "./LabelFilter";
import TimeRangeTabs, { parseTimeRange, type TimeRange } from "./TimeRangeTabs";
import Page from "@/components/Page";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLabelStatistics, useUsedLabels } from "@/hooks/useLabelStatistics";
import useRouterQuery from "@/hooks/useRouterQuery";
import { isContact } from "@/services/labelService";
import { useViewMode } from "@/hooks/useViewMode";
import { useSearchParams } from "next/navigation";
import { useState, type FunctionComponent } from "react";

const dateOnly = (ms: number) => new Date(ms).toISOString().split("T")[0];

interface Props {
  orgSlug: string;
  projectSlug?: string;
  pageTitle: string;
  title: string;
}

const LabelOverview: FunctionComponent<Props> = ({
  orgSlug,
  projectSlug,
  pageTitle,
  title,
}) => {
  const searchParams = useSearchParams();
  const pushQuery = useRouterQuery();
  const [selectedLabels, setSelectedLabels] = useState<string[]>(
    () => searchParams?.getAll("labels") ?? [],
  );
  const handleLabelsChange = (labels: string[]) => {
    setSelectedLabels(labels);
    pushQuery({ labels });
  };

  const [range, setRange] = useState<TimeRange>(() =>
    parseTimeRange(searchParams?.get("range")),
  );
  const handleRangeChange = (range: TimeRange) => {
    setRange(range);
    pushQuery({ range });
  };

  const [now] = useState(() => Date.now());
  const start = dateOnly(now - range * 864e5);
  const end = dateOnly(now);

  const [mode, setMode] = useViewMode("devguard-org-view-mode");

  const { data: usedLabels, isLoading: isLabelsLoading } = useUsedLabels(
    orgSlug,
    projectSlug,
  );
  const {
    data: statistics,
    isLoading: isStatisticsLoading,
    error,
  } = useLabelStatistics(orgSlug, projectSlug, selectedLabels, start, end);

  // contacts are no labels to filter by, like in the other label lists
  const labels = (usedLabels ?? []).filter((label) => !isContact(label.label));
  const hasNoLabels = !isLabelsLoading && labels.length === 0;

  return (
    <Page title={pageTitle}>
      <div className="mb-6 flex flex-col gap-4">
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-sm text-muted-foreground">
            Security insights for all artifacts with the selected labels.
          </p>
        </div>
        {!hasNoLabels && (
          <div className="flex flex-wrap items-start justify-between gap-4">
            <LabelFilter
              labels={labels}
              value={selectedLabels}
              onChange={handleLabelsChange}
            />
            <div className="flex flex-wrap items-center gap-2">
              <TimeRangeTabs value={range} onChange={handleRangeChange} />
              <Tabs
                value={mode}
                onValueChange={(value) => setMode(value as "risk" | "cvss")}
              >
                <TabsList>
                  <TabsTrigger value="risk">Risk</TabsTrigger>
                  <TabsTrigger value="cvss">CVSS</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>
        )}
      </div>
      {hasNoLabels ? (
        <Card className="mt-8">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <h2 className="text-xl font-semibold">No labels yet</h2>
            <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">
              Create labels and attach them to artifacts to see their security
              insights here.
            </p>
          </CardContent>
        </Card>
      ) : selectedLabels.length === 0 ? (
        <Card className="mt-8">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <h2 className="text-xl font-semibold">Select labels</h2>
            <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">
              The overview shows all artifacts which have every selected label.
            </p>
          </CardContent>
        </Card>
      ) : error ? (
        <Card className="mt-8">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <h2 className="text-xl font-semibold">Something went wrong</h2>
            <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">
              Failed to load the statistics. Please try again later.
            </p>
          </CardContent>
        </Card>
      ) : statistics?.artifacts.length === 0 ? (
        <Card className="mt-8">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <h2 className="text-xl font-semibold">No matching artifacts</h2>
            <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">
              No artifact has all of the selected labels.
            </p>
          </CardContent>
        </Card>
      ) : isStatisticsLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        statistics && (
          <LabelDashboard
            orgSlug={orgSlug}
            projectSlug={projectSlug}
            labels={selectedLabels}
            statistics={statistics}
            mode={mode}
            start={start}
            now={now}
            range={range}
          />
        )
      )}
    </Page>
  );
};

export default LabelOverview;
