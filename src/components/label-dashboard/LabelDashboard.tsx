// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import Section from "@/components/common/Section";
import DependencyAge from "@/components/organization/DependencyAge";
import MostUsedEcosystems from "@/components/organization/MostUsedEcosystems";
import StructureCard from "@/components/organization/StructureCard";
import { RiskHistoryDistributionDiagram } from "@/components/RiskHistoryDistributionDiagram";
import type { FunctionComponent } from "react";
import ArtifactTable from "./ArtifactTable";
import AttentionList from "./AttentionList";
import BacklogChange from "./BacklogChange";
import KpiCard from "./KpiCard";
import KpiRow from "./KpiRow";
import OpenOverTimeChart from "./OpenOverTimeChart";
import ScorecardScore from "./ScorecardScore";
import { timeRangeLabel } from "./TimeRangeTabs";
import TrendBadge from "./TrendBadge";
import { getHumanReadableDuration } from "@/utils/common";
import {
  artifactHref,
  countAssetsWithContact,
  countScannedSince,
  dependencyVulnHref,
  highAndCritical,
  highAndCriticalRemediationSeconds,
  openHighAndCriticalOverTime,
  OUTDATED_AFTER_DAYS,
  outdatedArtifacts,
  percentage,
  percentChange,
  signedCount,
  sumFixable,
  type LabelStatistics,
} from "@/utils/labelStatistics";

interface Props {
  orgSlug: string;
  statistics: LabelStatistics;
  mode: "risk" | "cvss";
  start: string;
  now: number;
  range: number;
  isLoading: boolean;
}

const LabelDashboard: FunctionComponent<Props> = ({
  orgSlug,
  statistics,
  mode,
  start,
  now,
  range,
  isLoading,
}) => {
  const { artifacts } = statistics;
  const severityLabel = mode === "risk" ? "risk" : "CVSS";
  const rangeLabel = timeRangeLabel(range);

  const scanned = countScannedSince(artifacts, start);
  const contacts = countAssetsWithContact(artifacts);
  const fixable = sumFixable(artifacts);

  const opened = highAndCritical(statistics.openedVulns, mode);
  const closed = highAndCritical(statistics.closedVulns, mode);
  const previousNet =
    highAndCritical(statistics.previousOpenedVulns, mode) -
    highAndCritical(statistics.previousClosedVulns, mode);
  const openPoints = openHighAndCriticalOverTime(
    statistics.riskHistory,
    range,
    mode,
  );
  const hasOpen = openPoints.some((point) => point.open > 0);
  const openAtEnd = openPoints.at(-1)?.open ?? 0;
  const openAtStart = statistics.riskHistory[0]
    ? highAndCritical(statistics.riskHistory[0], mode)
    : 0;
  const remediationSeconds = highAndCriticalRemediationSeconds(
    statistics.averageRemediationTimes,
    statistics.closedVulns,
    mode,
  );
  const previousRemediationSeconds = highAndCriticalRemediationSeconds(
    statistics.previousAverageRemediationTimes,
    statistics.previousClosedVulns,
    mode,
  );
  const remediation = getHumanReadableDuration(remediationSeconds);
  const outdated = outdatedArtifacts(artifacts, now);
  const { structure } = statistics;

  return (
    <>
      <Section
        forceVertical
        title="Are we set up to react?"
        description="Leading indicators for the selected artifacts."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <KpiCard
            title="Scan up-to-dateness"
            description="Artifacts which received at least one SBOM in the time range"
            value={percentage(scanned, artifacts.length)}
            detail={`${scanned} of ${artifacts.length} artifacts`}
            timeRange={rangeLabel}
            isLoading={isLoading}
          />
          <KpiCard
            title="Contact assigned"
            description="Repositories with a contact label on the repository, its groups or the organization"
            value={percentage(contacts.withContact, contacts.total)}
            detail={`${contacts.withContact} of ${contacts.total} repositories`}
          />
          <KpiCard
            title="Fixable backlog"
            description="Open dependency vulnerabilities with a fixed version available, counted per artifact"
            value={fixable.fixable}
            detail={`${fixable.quickFixable} fixable by updating a direct dependency`}
          />
        </div>
      </Section>

      <Section
        forceVertical
        title="Did we deliver?"
        description="Lagging indicators for the selected time range."
      >
        <KpiRow
          title={`Dependency vulnerabilities (high & critical ${severityLabel})`}
        >
          <KpiCard
            title="Opened vs. closed"
            description="Opened minus closed in the time range. Below 0 means the backlog shrank. Opened includes reopened, closed includes fixed, accepted, false positive and removed from the artifact. A vulnerability found in several artifacts is counted per artifact."
            detail={`Previous ${rangeLabel}: ${signedCount(previousNet)}`}
            timeRange={rangeLabel}
            isLoading={isLoading}
            emptyText={
              opened + closed === 0
                ? "No high or critical opened/ closed in this time range"
                : undefined
            }
          >
            <BacklogChange opened={opened} closed={closed} />
          </KpiCard>
          <KpiCard
            title="Mean time to remediate"
            description="Average time the vulnerabilities closed in the time range were open. Closed includes fixed, accepted, false positive and removed from the artifact, counted per artifact."
            value={remediation.duration}
            detail={remediation.type}
            trend={
              <TrendBadge
                percent={percentChange(
                  remediationSeconds,
                  previousRemediationSeconds,
                )}
                title={`Compared to the ${rangeLabel} before`}
              />
            }
            timeRange={rangeLabel}
            isLoading={isLoading}
            emptyText={
              closed === 0
                ? "No high or critical closed in this time range"
                : undefined
            }
          />
          <KpiCard
            title="Open over time"
            description="Open vulnerabilities over the time range, a vulnerability found in several artifacts is counted per artifact"
            detail={
              <>
                {openAtEnd} open now
                <TrendBadge
                  percent={percentChange(openAtEnd, openAtStart)}
                  title="Compared to the start of the time range"
                />
              </>
            }
            timeRange={rangeLabel}
            isLoading={isLoading}
            emptyText={
              hasOpen
                ? undefined
                : "No high or critical open in this time range"
            }
          >
            <OpenOverTimeChart points={openPoints} />
          </KpiCard>
        </KpiRow>
        {["Code risks", "License risks"].map((title) => (
          <KpiRow key={title} title={title} defaultOpen={false}>
            <KpiCard
              title="Opened vs. closed"
              description="Ratio of closed to opened in the time range"
              comingSoon
            />
            <KpiCard
              title="Mean time to remediate"
              description="Average time from opening to closing"
              comingSoon
            />
            <KpiCard
              title="Open over time"
              description="Open findings over the time range"
              comingSoon
            />
          </KpiRow>
        ))}
        <RiskHistoryDistributionDiagram
          data={statistics.riskHistory}
          mode={mode}
          countBy="artifact"
          isLoading={isLoading}
        />
      </Section>

      <Section
        forceVertical
        title="Needs attention"
        description="Current findings, independent of the time range."
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <AttentionList
            title="Known exploited"
            description="Open dependency vulnerabilities which are known to be exploited (CISA KEV or EUVD), listed per artifact"
            emptyText="No known exploited vulnerabilities."
            entries={statistics.knownExploitedVulns.map((vuln) => ({
              key: `${vuln.id}/${vuln.artifactName}`,
              title: vuln.cveID,
              subtitle: `${vuln.componentPurl} in ${vuln.artifactName}`,
              href: dependencyVulnHref(orgSlug, vuln),
            }))}
          />
          <AttentionList
            title="Malicious packages"
            description="Known malicious packages in the dependencies, listed per ref"
            emptyText="No malicious packages found."
            entries={statistics.maliciousPackages.map((pkg) => ({
              key: `${pkg.maliciousPackageID}/${pkg.component}/${pkg.assetName}/${pkg.assetVersionName}`,
              title: pkg.component,
              subtitle: `${pkg.maliciousPackageID} in ${pkg.assetName} (${pkg.assetVersionName})`,
            }))}
          />
          <AttentionList
            title="Outdated artifacts"
            description={`No SBOM received for more than ${OUTDATED_AFTER_DAYS} days or never`}
            emptyText="All artifacts are up to date."
            entries={outdated.map((artifact) => {
              const href = artifactHref(orgSlug, artifact);
              return {
                key: href,
                href,
                title: artifact.artifactName,
                subtitle: artifact.lastSbomAt
                  ? `${artifact.assetName}, last SBOM ${new Date(artifact.lastSbomAt).toLocaleDateString()}`
                  : `${artifact.assetName}, no SBOM yet`,
              };
            })}
          />
        </div>
      </Section>

      <Section
        forceVertical
        title="Dependency insights"
        description="The dependencies of the selected artifacts, independent of the time range."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <DependencyAge
            averageAge={statistics.averageAgeOfDependencies}
            footnote={`based on ${statistics.numDependenciesWithAge} of ${statistics.numDependencies} dependencies`}
          />
          <ScorecardScore
            averageScore={statistics.averageScorecardScore}
            footnote={`based on ${statistics.numDependenciesWithScorecard} of ${statistics.numDependencies} dependencies`}
          />
          <MostUsedEcosystems ecosystems={statistics.ecosystems} />
        </div>
      </Section>

      <Section
        forceVertical
        title="Breakdown"
        description="Where the selected artifacts live, independent of the time range."
      >
        <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StructureCard label="Groups" amount={structure.numProjects} />
          <StructureCard label="Repositories" amount={structure.numAssets} />
          <StructureCard label="Refs" amount={structure.numAssetVersions} />
          <StructureCard label="Artifacts" amount={structure.numArtifacts} />
        </div>
        <ArtifactTable orgSlug={orgSlug} mode={mode} artifacts={artifacts} />
      </Section>
    </>
  );
};

export default LabelDashboard;
