// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import EcosystemImage from "@/components/common/EcosystemImage";
import Purl from "@/components/common/Purl";
import Section from "@/components/common/Section";
import DependencyAge from "@/components/organization/DependencyAge";
import MostUsedEcosystems from "@/components/organization/MostUsedEcosystems";
import {
  RiskHistoryDistributionChart,
  riskHistoryDescription,
  riskHistoryTitle,
} from "@/components/RiskHistoryDistributionDiagram";
import Severity from "@/components/common/Severity";
import PackageTable, {
  type PackageTableColumn,
} from "@/components/package-table/PackageTable";
import SeverityBadges from "@/components/SeverityBadges";
import { Skeleton } from "@/components/ui/skeleton";
import { capitalize } from "lodash";
import type { FunctionComponent } from "react";
import type { Group } from "@/types/view/group";
import ArtifactTable from "./ArtifactTable";
import AttentionList from "./AttentionList";
import BacklogChange from "./BacklogChange";
import KpiCard from "./KpiCard";
import KnownExploitedRows from "./KnownExploitedRows";
import KpiRow from "./KpiRow";
import OpenOverTimeChart from "./OpenOverTimeChart";
import ScorecardScore from "./ScorecardScore";
import { timeRangeLabel } from "./TimeRangeTabs";
import TrendBadge from "./TrendBadge";
import { getHumanReadableDuration } from "@/utils/common";
import {
  artifactHref,
  deliveryIndicators,
  OUTDATED_AFTER_DAYS,
  percentage,
  percentChange,
  signedCount,
  type LabelStatistics,
  type MaliciousPackageInOrg,
  type OutdatedArtifact,
} from "@/utils/labelStatistics";

const structureCards: {
  title: string;
  description: string;
  amount: keyof LabelStatistics["structure"];
}[] = [
  {
    title: "Groups",
    description: "Groups containing the selected artifacts",
    amount: "numProjects",
  },
  {
    title: "Repositories",
    description: "Repositories containing the selected artifacts",
    amount: "numAssets",
  },
  {
    title: "Refs",
    description: "Branches and tags containing the selected artifacts",
    amount: "numAssetVersions",
  },
  {
    title: "Artifacts",
    description: "Artifacts with all selected labels and the selected contact",
    amount: "numArtifacts",
  },
];

const knownExploitedColumns: PackageTableColumn[] = [
  { header: "Package" },
  { header: "Repository", className: "w-1/5" },
  { header: "Risk", className: "w-40" },
];

type SeverityCardSpec = {
  variant: "critical" | "high" | "medium" | "low";
  current: keyof Omit<LabelStatistics["riskHistory"][number], "day">;
  fixable: keyof Omit<LabelStatistics["riskHistory"][number], "day">;
};

const riskSeverityCards: SeverityCardSpec[] = [
  { variant: "critical", current: "critical", fixable: "fixableCritical" },
  { variant: "high", current: "high", fixable: "fixableHigh" },
  { variant: "medium", current: "medium", fixable: "fixableMedium" },
  { variant: "low", current: "low", fixable: "fixableLow" },
];

const cvssSeverityCards: SeverityCardSpec[] = [
  {
    variant: "critical",
    current: "criticalCvss",
    fixable: "fixableCriticalCvss",
  },
  { variant: "high", current: "highCvss", fixable: "fixableHighCvss" },
  { variant: "medium", current: "mediumCvss", fixable: "fixableMediumCvss" },
  { variant: "low", current: "lowCvss", fixable: "fixableLowCvss" },
];

interface Props {
  orgSlug: string;
  projectSlug?: string;
  labels: string[];
  statistics?: LabelStatistics;
  mode: "risk" | "cvss";
  range: number;
  isLoading: boolean;
}

const LabelDashboard: FunctionComponent<Props> = ({
  orgSlug,
  projectSlug,
  labels,
  statistics,
  mode,
  range,
  isLoading,
}) => {
  const severityLabel = mode === "risk" ? "risk" : "CVSS";
  const rangeLabel = timeRangeLabel(range);
  const scope = { orgSlug, projectSlug, labels };

  const delivery = statistics && deliveryIndicators(statistics, mode, range);
  const remediation =
    delivery && getHumanReadableDuration(delivery.remediationSeconds);
  const structure = statistics?.structure;
  const latestRisk = statistics?.riskHistory.at(-1);
  const severityCards = mode === "risk" ? riskSeverityCards : cvssSeverityCards;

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
            value={
              statistics &&
              percentage(
                statistics.scannedArtifacts,
                statistics.structure.numArtifacts,
              )
            }
            detail={`${statistics?.scannedArtifacts} of ${structure?.numArtifacts} artifacts`}
            timeRange={rangeLabel}
            isLoading={isLoading}
          />
          <KpiCard
            title="Contact assigned"
            description="Repositories with a contact label on the repository, its groups or the organization"
            value={
              statistics &&
              percentage(
                statistics.assetsWithContact,
                statistics.structure.numAssets,
              )
            }
            detail={`${statistics?.assetsWithContact} of ${structure?.numAssets} repositories (with matching artifacts)`}
            isLoading={!statistics}
          />
          <KpiCard
            title="Fixable backlog"
            description="Open dependency vulnerabilities with a fixed version available, counted per artifact"
            value={statistics?.fixable}
            detail={`${statistics?.quickFixable} fixable by updating a direct dependency`}
            isLoading={!statistics}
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
          className="md:grid-cols-2 xl:grid-cols-4"
        >
          <KpiCard
            className="md:col-span-2 xl:row-span-2"
            title="Open over time"
            description="Open vulnerabilities over the time range, a vulnerability found in several artifacts is counted per artifact"
            value={delivery?.openAtEnd}
            trend={
              delivery && (
                <TrendBadge
                  percent={percentChange(
                    delivery.openAtEnd,
                    delivery.openAtStart,
                  )}
                  title="Compared to the start of the time range"
                />
              )
            }
            timeRange={rangeLabel}
            isLoading={isLoading}
            emptyText={
              delivery && !delivery.hasOpen
                ? "No high or critical open in this time range"
                : undefined
            }
          >
            {delivery && <OpenOverTimeChart points={delivery.openPoints} />}
          </KpiCard>
          <KpiCard
            className="xl:col-span-2"
            title="Opened vs. closed"
            description="Opened minus closed in the time range. Below 0 means the backlog shrank. Opened includes reopened, closed includes fixed, accepted, false positive and removed from the artifact. A vulnerability found in several artifacts is counted per artifact."
            value={delivery && signedCount(delivery.opened - delivery.closed)}
            trend={
              delivery && (
                <BacklogChange net={delivery.opened - delivery.closed} />
              )
            }
            detail={
              delivery &&
              `${delivery.closed} closed · ${delivery.opened} opened · previous ${rangeLabel}: ${signedCount(delivery.previousNet)}`
            }
            timeRange={rangeLabel}
            isLoading={isLoading}
            emptyText={
              delivery && delivery.opened + delivery.closed === 0
                ? "No high or critical opened/ closed in this time range"
                : undefined
            }
          />
          <KpiCard
            className="xl:col-span-2"
            title="Mean time to remediate"
            description="Average time the vulnerabilities closed in the time range were open. Closed includes fixed, accepted, false positive and removed from the artifact, counted per artifact."
            value={remediation && `${remediation.duration} ${remediation.type}`}
            trend={
              delivery && (
                <TrendBadge
                  percent={percentChange(
                    delivery.remediationSeconds,
                    delivery.previousRemediationSeconds,
                  )}
                  title={`Compared to the ${rangeLabel} before`}
                />
              )
            }
            timeRange={rangeLabel}
            isLoading={isLoading}
            emptyText={
              delivery?.closed === 0
                ? "No high or critical closed in this time range"
                : undefined
            }
          />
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
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {severityCards.map(({ variant, current, fixable }) => (
            <KpiCard
              key={variant}
              title={capitalize(variant)}
              description={`Open dependency vulnerabilities with ${variant} ${severityLabel}, counted per artifact`}
              value={latestRisk?.[current] ?? 0}
              detail={
                <SeverityBadges
                  variant={variant}
                  fixableAmount={latestRisk?.[fixable] ?? 0}
                />
              }
              isLoading={isLoading}
            />
          ))}
        </div>
        <KpiCard
          title={riskHistoryTitle(mode)}
          description={riskHistoryDescription(mode, "artifact")}
          timeRange={rangeLabel}
        >
          <RiskHistoryDistributionChart
            data={statistics?.riskHistory ?? []}
            mode={mode}
            countBy="artifact"
            isLoading={isLoading}
          />
        </KpiCard>
      </Section>

      <Section
        forceVertical
        title="Needs attention"
        description="Current findings, independent of the time range."
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <AttentionList<Group>
            {...scope}
            path="/stats/label-statistics/known-exploited-vulns/packages/"
            title="Known exploited"
            description="Packages with open dependency vulnerabilities which are known to be exploited (CISA KEV or EUVD)"
            emptyText="No known exploited vulnerabilities."
            toEntry={(pkg) => ({
              key: pkg.key,
              icon: <EcosystemImage size={20} packageName={pkg.key} />,
              title: <Purl purl={pkg.key} showIcon={false} />,
              badge: <Severity risk={pkg.maxRisk ?? 0} />,
              subtitle: `${pkg.total} ${pkg.total === 1 ? "CVE" : "CVEs"}`,
            })}
            renderItems={(packages, search) => (
              <PackageTable columns={knownExploitedColumns}>
                <KnownExploitedRows
                  key={search}
                  {...scope}
                  search={search}
                  packages={packages}
                  columnCount={knownExploitedColumns.length}
                />
              </PackageTable>
            )}
          />
          <AttentionList<MaliciousPackageInOrg>
            {...scope}
            path="/stats/label-statistics/malicious-packages/"
            title="Malicious packages"
            description="Known malicious packages in the dependencies, listed per ref"
            emptyText="No malicious packages found."
            toEntry={(pkg) => ({
              key: `${pkg.maliciousPackageID}/${pkg.component}/${pkg.projectName}/${pkg.assetName}/${pkg.assetVersionName}`,
              icon: <EcosystemImage size={20} packageName={pkg.component} />,
              title: <Purl purl={pkg.component} showIcon={false} />,
              subtitle: `${pkg.maliciousPackageID} in ${pkg.assetName} (${pkg.assetVersionName})`,
            })}
          />
          <AttentionList<OutdatedArtifact>
            {...scope}
            path="/stats/label-statistics/outdated-artifacts/"
            title="Outdated artifacts"
            description={`No SBOM received for more than ${OUTDATED_AFTER_DAYS} days or never`}
            emptyText="All artifacts are up to date."
            toEntry={(artifact) => {
              const href = artifactHref(orgSlug, artifact);
              return {
                key: href,
                href,
                icon: (
                  <EcosystemImage
                    size={20}
                    packageName={artifact.artifactName}
                  />
                ),
                title: <Purl purl={artifact.artifactName} showIcon={false} />,
                subtitle: artifact.lastSbomAt
                  ? `Last SBOM ${new Date(artifact.lastSbomAt).toLocaleDateString()} in ${artifact.assetName}`
                  : `No SBOM yet in ${artifact.assetName}`,
              };
            }}
          />
        </div>
      </Section>

      <Section
        forceVertical
        title="Dependency insights"
        description="The dependencies of the selected artifacts, independent of the time range."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {statistics ? (
            <>
              <DependencyAge
                className="xl:col-span-2"
                averageAge={statistics.averageAgeOfDependencies}
                footnote={`based on ${statistics.numDependenciesWithAge} of ${statistics.numDependencies} dependencies`}
              />
              <ScorecardScore
                className="xl:col-span-2"
                averageScore={statistics.averageScorecardScore}
                footnote={`based on ${statistics.numDependenciesWithScorecard} of ${statistics.numDependencies} dependencies`}
              />
              <MostUsedEcosystems
                className="md:col-span-2 xl:col-start-3 xl:row-span-2 xl:row-start-1"
                ecosystems={statistics.ecosystems}
              />
            </>
          ) : (
            <>
              <Skeleton className="h-48 w-full rounded-xl xl:col-span-2" />
              <Skeleton className="h-48 w-full rounded-xl xl:col-span-2" />
              <Skeleton className="h-full min-h-48 w-full rounded-xl md:col-span-2 xl:col-start-3 xl:row-span-2 xl:row-start-1" />
            </>
          )}
        </div>
      </Section>

      <Section
        forceVertical
        title="Breakdown"
        description="Where the selected artifacts live, independent of the time range."
      >
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {structureCards.map(({ title, description, amount }) => (
            <KpiCard
              key={title}
              title={title}
              description={description}
              value={structure?.[amount]}
              isLoading={!structure}
            />
          ))}
        </div>
      </Section>

      <Section
        forceVertical
        title="Artifacts"
        description="All selected artifacts and their open dependency vulnerabilities."
      >
        <ArtifactTable {...scope} mode={mode} />
      </Section>
    </>
  );
};

export default LabelDashboard;
