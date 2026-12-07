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

export const highAndCritical = (distribution: SeverityCounts, mode: Mode) => {
  const { high, critical } = severityCounts(distribution, mode);
  return high + critical;
};

export const signedCount = (count: number) =>
  count > 0 ? `+${count}` : String(count);

export const percentChange = (current: number, previous: number) =>
  previous === 0 ? null : ((current - previous) / previous) * 100;

export const highAndCriticalRemediationSeconds = (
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

export const openHighAndCriticalOverTime = (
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

export const percentage = (part: number, total: number) =>
  total === 0 ? "0%" : `${Math.round((part / total) * 100)}%`;

const sbomTime = (artifact: ArtifactStatistics) =>
  artifact.lastSbomAt ? new Date(artifact.lastSbomAt).getTime() : null;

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

export const countAssetsWithContact = (artifacts: ArtifactStatistics[]) => {
  const contacts = new Map(
    artifacts.map((a) => [`${a.projectSlug}/${a.assetSlug}`, a.contact]),
  );
  return {
    withContact: [...contacts.values()].filter(Boolean).length,
    total: contacts.size,
  };
};

export const sumFixable = (artifacts: ArtifactStatistics[]) =>
  artifacts.reduce(
    (sum, a) => ({
      fixable: sum.fixable + a.fixable,
      quickFixable: sum.quickFixable + a.quickFixable,
    }),
    { fixable: 0, quickFixable: 0 },
  );

type RefLocation = Pick<
  ArtifactStatistics,
  "projectSlug" | "assetSlug" | "assetVersionSlug"
>;

const refHref = (orgSlug: string, ref: RefLocation) =>
  `/${orgSlug}/projects/${ref.projectSlug}/assets/${ref.assetSlug}/refs/${ref.assetVersionSlug}`;

export const artifactHref = (
  orgSlug: string,
  artifact: RefLocation & { artifactName?: string | null },
) =>
  `${refHref(orgSlug, artifact)}?artifact=${encodeURIComponent(artifact.artifactName ?? "")}`;

export const dependencyVulnHref = (
  orgSlug: string,
  vuln: RefLocation & { id: string },
) => `${refHref(orgSlug, vuln)}/dependency-risks/${vuln.id}`;
