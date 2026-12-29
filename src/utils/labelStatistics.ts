// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { components } from "@/types/api/generated";
import { sumBy } from "lodash";

export type LabelStatistics = components["schemas"]["dtos.LabelStatistics"];
export type ArtifactStatistics =
  components["schemas"]["dtos.ArtifactStatistics"];
export type ArtifactTreeNode = components["schemas"]["dtos.ArtifactTreeNode"];
export type ProjectTreeNode = components["schemas"]["dtos.ProjectTreeNode"];
export type KnownExploitedTreeNode =
  components["schemas"]["dtos.KnownExploitedTreeNode"];
export type ImpactTreeNode = components["schemas"]["dtos.ImpactTreeNode"];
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
type Mode = "risk" | "cvss";

const DAY_MS = 864e5;

export const OUTDATED_AFTER_DAYS = 30;

const dateOnly = (ms: number) => new Date(ms).toISOString().split("T")[0];

export const timeRangeDates = (now: number, days: number) => ({
  start: dateOnly(now - (days - 1) * DAY_MS),
  end: dateOnly(now),
});

const severityKeys = [
  "low",
  "medium",
  "high",
  "critical",
  "lowCvss",
  "mediumCvss",
  "highCvss",
  "criticalCvss",
] as const;
type SeverityKey = (typeof severityKeys)[number];
type SeverityCounts = Pick<VulnSeverityDistribution, SeverityKey>;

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

const severities = ["critical", "high", "medium", "low"] as const;
type Severity = (typeof severities)[number];

const totalCount = (distribution: SeverityCounts, mode: Mode) => {
  const { low, medium, high, critical } = severityCounts(distribution, mode);
  return low + medium + high + critical;
};

export const signedCount = (count: number) =>
  count > 0 ? `+${count}` : String(count);

export const percentChange = (current: number, previous: number) =>
  previous === 0 ? null : ((current - previous) / previous) * 100;

const remediationSeconds = (
  averages: RemediationTimeAverages,
  mode: Mode,
): Record<Severity, number> =>
  mode === "risk"
    ? {
        low: averages.riskAvgLow,
        medium: averages.riskAvgMedium,
        high: averages.riskAvgHigh,
        critical: averages.riskAvgCritical,
      }
    : {
        low: averages.cvssAvgLow,
        medium: averages.cvssAvgMedium,
        high: averages.cvssAvgHigh,
        critical: averages.cvssAvgCritical,
      };

export const deliveryIndicators = (statistics: LabelStatistics, mode: Mode) => {
  const closedBySeverity = severityCounts(statistics.closedVulns, mode);
  const seconds = remediationSeconds(statistics.averageRemediationTimes, mode);
  const previousSeconds = remediationSeconds(
    statistics.previousAverageRemediationTimes,
    mode,
  );
  return {
    opened: totalCount(statistics.openedVulns, mode),
    closed: totalCount(statistics.closedVulns, mode),
    previousNet:
      totalCount(statistics.previousOpenedVulns, mode) -
      totalCount(statistics.previousClosedVulns, mode),
    remediation: severities.map((severity) => ({
      severity,
      closed: closedBySeverity[severity],
      seconds: seconds[severity],
      previousSeconds: previousSeconds[severity],
    })),
  };
};

export const percentage = (part: number, total: number) =>
  total === 0 ? "0%" : `${Math.round((part / total) * 100)}%`;

export type RefLocation = Pick<
  ArtifactStatistics,
  "projectSlug" | "assetSlug" | "assetVersionSlug"
>;

export type VulnCounts = Pick<
  ArtifactStatistics,
  "openVulnDistribution" | "knownExploitedVulns" | "fixable" | "quickFixable"
>;

export const sumVulnCounts = (items: VulnCounts[]): VulnCounts => ({
  openVulnDistribution: Object.fromEntries(
    severityKeys.map((key) => [
      key,
      sumBy(items, (item) => item.openVulnDistribution[key]),
    ]),
  ) as Record<SeverityKey, number>,
  knownExploitedVulns: sumBy(items, "knownExploitedVulns"),
  fixable: sumBy(items, "fixable"),
  quickFixable: sumBy(items, "quickFixable"),
});

export const projectHref = (orgSlug: string, projectSlug: string) =>
  `/${orgSlug}/projects/${projectSlug}`;

export const assetHref = (
  orgSlug: string,
  asset: Pick<RefLocation, "projectSlug" | "assetSlug">,
) => `/${orgSlug}/projects/${asset.projectSlug}/assets/${asset.assetSlug}`;

export const refHref = (orgSlug: string, ref: RefLocation) =>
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
