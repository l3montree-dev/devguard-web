// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import LabelDashboard from "./LabelDashboard";
import OverviewEmptyState from "./OverviewEmptyState";
import { useLabelStatistics } from "@/hooks/useLabelStatistics";
import { timeRangeDates } from "@/utils/labelStatistics";
import type { FunctionComponent } from "react";

interface Props {
  orgSlug: string;
  projectSlug?: string;
  labels: string[];
  mode: "risk" | "cvss";
  now: number;
  range: number;
}

const LabelStatisticsSection: FunctionComponent<Props> = ({
  orgSlug,
  projectSlug,
  labels,
  mode,
  now,
  range,
}) => {
  const { start, end } = timeRangeDates(now, range);
  const {
    data: statistics,
    isLoading,
    error,
  } = useLabelStatistics(orgSlug, projectSlug, labels, start, end);

  if (error) {
    return (
      <OverviewEmptyState
        title="Something went wrong"
        description="Failed to load the statistics. Please try again later."
      />
    );
  }
  if (statistics?.structure.numArtifacts === 0) {
    return (
      <OverviewEmptyState
        title="No matching artifacts"
        description="No artifact has all of the selected labels and the selected contact."
      />
    );
  }
  return (
    <LabelDashboard
      orgSlug={orgSlug}
      projectSlug={projectSlug}
      labels={labels}
      statistics={statistics}
      mode={mode}
      range={range}
      isLoading={isLoading}
    />
  );
};

export default LabelStatisticsSection;
