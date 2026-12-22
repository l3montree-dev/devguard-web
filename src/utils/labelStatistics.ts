// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { components } from "@/types/api/generated";

export type LabelStatistics = components["schemas"]["dtos.LabelStatistics"];
export type ArtifactStatistics =
  components["schemas"]["dtos.ArtifactStatistics"];
export type KnownExploitedVuln =
  components["schemas"]["dtos.KnownExploitedVuln"];
export type MaliciousComponent =
  components["schemas"]["dtos.MaliciousComponent"];
export type OutdatedArtifact = components["schemas"]["dtos.OutdatedArtifact"];
export type ImpactOccurrence = components["schemas"]["dtos.ImpactOccurrence"];
type VulnSeverityDistribution =
  components["schemas"]["dtos.VulnSeverityDistribution"];
type RemediationTimeAverages =
  components["schemas"]["dtos.RemediationTimeAverages"];
type RiskHistory = components["schemas"]["dtos.OrgRiskHistory"];
type Mode = "risk" | "cvss";

const DAY_MS = 864e5;

export const OUTDATED_AFTER_DAYS = 30;

const dateOnly = (ms: number) => new Date(ms).toISOString().split("T")[0];

export const timeRangeDates = (now: number, days: number) => ({
  start: dateOnly(now - (days - 1) * DAY_MS),
  end: dateOnly(now),
});

type SeverityCounts = Pick<
  VulnSeverityDistribution,
  | "low"
  | "medium"
  | "high"
  | "critical"
  | "lowCvss"
  | "mediumCvss"
  | "highCvss"
  | "criticalCvss"
>;

export const severityCounts = (distribution: SeverityCounts, mode: Mode) =>
  mode === "risk"
    ? {
        low: distribution.low,
        medium: distribution.medium,
        high: distribution.high,
        critical: distribution.critical,
      }
    : {
        low: distribution.lowCvss,
        medium: distribution.mediumCvss,
        high: distribution.highCvss,
        critical: distribution.criticalCvss,
      };

const highAndCritical = (distribution: SeverityCounts, mode: Mode) => {
  const { high, critical } = severityCounts(distribution, mode);
  return high + critical;
};

export const signedCount = (count: number) =>
  count > 0 ? `+${count}` : String(count);

export const percentChange = (current: number, previous: number) =>
  previous === 0 ? null : ((current - previous) / previous) * 100;

const highAndCriticalRemediationSeconds = (
  averages: RemediationTimeAverages,
  closed: VulnSeverityDistribution,
  mode: Mode,
) => {
  const { high, critical } = severityCounts(closed, mode);
  const [highSeconds, criticalSeconds] =
    mode === "risk"
      ? [averages.riskAvgHigh, averages.riskAvgCritical]
      : [averages.cvssAvgHigh, averages.cvssAvgCritical];
  return high + critical === 0
    ? 0
    : (high * highSeconds + critical * criticalSeconds) / (high + critical);
};

const openHighAndCriticalOverTime = (
  history: RiskHistory[],
  days: number,
  mode: Mode,
) => {
  const buckets = days <= 30 ? days : days <= 90 ? 13 : 12;
  const size = Math.max(1, Math.ceil(history.length / buckets));
  const points: { day: string; open: number }[] = [];
  for (let i = size - 1; i < history.length + size - 1; i += size) {
    const day = history[Math.min(i, history.length - 1)];
    points.push({ day: day.day, open: highAndCritical(day, mode) });
  }
  return points;
};

export const deliveryIndicators = (
  statistics: LabelStatistics,
  mode: Mode,
  range: number,
) => {
  const openPoints = openHighAndCriticalOverTime(
    statistics.riskHistory,
    range,
    mode,
  );
  const firstDay = statistics.riskHistory[0];
  return {
    opened: highAndCritical(statistics.openedVulns, mode),
    closed: highAndCritical(statistics.closedVulns, mode),
    previousNet:
      highAndCritical(statistics.previousOpenedVulns, mode) -
      highAndCritical(statistics.previousClosedVulns, mode),
    openPoints,
    hasOpen: openPoints.some((point) => point.open > 0),
    openAtEnd: openPoints.at(-1)?.open ?? 0,
    openAtStart: firstDay ? highAndCritical(firstDay, mode) : 0,
    remediationSeconds: highAndCriticalRemediationSeconds(
      statistics.averageRemediationTimes,
      statistics.closedVulns,
      mode,
    ),
    previousRemediationSeconds: highAndCriticalRemediationSeconds(
      statistics.previousAverageRemediationTimes,
      statistics.previousClosedVulns,
      mode,
    ),
  };
};

export const percentage = (part: number, total: number) =>
  total === 0 ? "0%" : `${Math.round((part / total) * 100)}%`;

type RefLocation = Pick<
  ArtifactStatistics,
  "projectSlug" | "assetSlug" | "assetVersionSlug"
>;

export const assetHref = (
  orgSlug: string,
  asset: Pick<RefLocation, "projectSlug" | "assetSlug">,
) => `/${orgSlug}/projects/${asset.projectSlug}/assets/${asset.assetSlug}`;

const refHref = (orgSlug: string, ref: RefLocation) =>
  `${assetHref(orgSlug, ref)}/refs/${ref.assetVersionSlug}`;

export const artifactHref = (
  orgSlug: string,
  artifact: RefLocation & { artifactName: string },
) =>
  `${refHref(orgSlug, artifact)}?artifact=${encodeURIComponent(artifact.artifactName)}`;

export const artifactSearchHref = (
  orgSlug: string,
  artifact: RefLocation & { artifactName: string },
  page: "dependencies" | "dependency-risks",
  search: string,
) =>
  `${refHref(orgSlug, artifact)}/${page}?${new URLSearchParams({ artifact: artifact.artifactName, search })}`;

export const dependencyVulnHref = (
  orgSlug: string,
  ref: RefLocation,
  dependencyVulnId: string,
) => `${refHref(orgSlug, ref)}/dependency-risks/${dependencyVulnId}`;
