// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { components } from "@/types/api/generated";

export type LabelStatistics = components["schemas"]["dtos.LabelStatistics"];
export type ArtifactStatistics =
  components["schemas"]["dtos.ArtifactStatistics"];
type VulnSeverityDistribution =
  components["schemas"]["dtos.VulnSeverityDistribution"];
type RemediationTimeAverages =
  components["schemas"]["dtos.RemediationTimeAverages"];
type RiskHistory = components["schemas"]["dtos.OrgRiskHistory"];

const DAY_MS = 864e5;

// artifacts without a new sbom for longer than this are outdated
export const OUTDATED_AFTER_DAYS = 30;

export const highAndCritical = (
  distribution: VulnSeverityDistribution,
  mode: "risk" | "cvss",
) =>
  mode === "risk"
    ? distribution.high + distribution.critical
    : distribution.highCvss + distribution.criticalCvss;

export const openedClosedRatio = (opened: number, closed: number) =>
  opened + closed === 0 ? null : closed / (opened + closed);

export const highAndCriticalRemediationSeconds = (
  averages: RemediationTimeAverages,
  closed: VulnSeverityDistribution,
  mode: "risk" | "cvss",
) => {
  const [high, critical, highSeconds, criticalSeconds] =
    mode === "risk"
      ? [
          closed.high,
          closed.critical,
          averages.riskAvgHigh,
          averages.riskAvgCritical,
        ]
      : [
          closed.highCvss,
          closed.criticalCvss,
          averages.cvssAvgHigh,
          averages.cvssAvgCritical,
        ];
  return high + critical === 0
    ? 0
    : (high * highSeconds + critical * criticalSeconds) / (high + critical);
};

// the number of chart points per time range, longer ranges are grouped by week or month
const bucketCount = (days: number) =>
  days <= 30 ? days : days <= 90 ? 13 : 12;

// open high and critical vulns at the end of each bucket of the time range, counted per artifact
export const openHighAndCriticalOverTime = (
  history: RiskHistory[],
  days: number,
  mode: "risk" | "cvss",
) => {
  const size = Math.max(1, Math.ceil(history.length / bucketCount(days)));
  const points: { day: string; open: number }[] = [];
  for (let i = size - 1; i < history.length + size - 1; i += size) {
    const day = history[Math.min(i, history.length - 1)];
    points.push({
      day: day.day,
      open:
        mode === "risk"
          ? day.high + day.critical
          : day.highCvss + day.criticalCvss,
    });
  }
  return points;
};

export const percentage = (part: number, total: number) =>
  total === 0 ? "0%" : `${Math.round((part / total) * 100)}%`;

const sbomTime = (artifact: ArtifactStatistics) =>
  artifact.lastSbomAt ? new Date(artifact.lastSbomAt).getTime() : null;

// artifacts which received at least one sbom since the start of the time range
export const countScannedSince = (
  artifacts: ArtifactStatistics[],
  start: string,
) => {
  const startMs = new Date(start).getTime();
  return artifacts.filter((a) => (sbomTime(a) ?? 0) >= startMs).length;
};

export const outdatedArtifacts = (
  artifacts: ArtifactStatistics[],
  now: number,
) =>
  artifacts.filter((a) => {
    const time = sbomTime(a);
    return time === null || time < now - OUTDATED_AFTER_DAYS * DAY_MS;
  });

// the contact is defined per asset, every artifact of an asset carries the same value
export const assetKey = (projectSlug: string, assetSlug: string) =>
  `${projectSlug}/${assetSlug}`;

// the contact of every repository, null without a contact
export const contactsByAsset = (artifacts: ArtifactStatistics[]) => {
  const assets = new Map<string, string | null>();
  artifacts.forEach((a) =>
    assets.set(assetKey(a.projectSlug, a.assetSlug), a.contact || null),
  );
  return assets;
};

export const countAssetsWithContact = (artifacts: ArtifactStatistics[]) => {
  const assets = contactsByAsset(artifacts);
  const withContact = [...assets.values()].filter(Boolean).length;
  return { withContact, total: assets.size };
};

export const sumFixable = (artifacts: ArtifactStatistics[]) =>
  artifacts.reduce(
    (sum, a) => ({
      fixable: sum.fixable + a.fixable,
      quickFixable: sum.quickFixable + a.quickFixable,
    }),
    { fixable: 0, quickFixable: 0 },
  );

export const artifactHref = (orgSlug: string, artifact: ArtifactStatistics) =>
  `/${orgSlug}/projects/${artifact.projectSlug}/assets/${artifact.assetSlug}/refs/${artifact.assetVersionName}?artifact=${encodeURIComponent(artifact.artifactName)}`;
