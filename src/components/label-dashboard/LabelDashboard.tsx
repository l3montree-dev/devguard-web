// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import Section from "@/components/common/Section";
import DependencyAge from "@/components/organization/DependencyAge";
import MostUsedEcosystems from "@/components/organization/MostUsedEcosystems";
import {
  RiskHistoryDistributionChart,
  riskHistoryDescription,
  riskHistoryTitle,
} from "@/components/RiskHistoryDistributionDiagram";
import SeverityBadges from "@/components/SeverityBadges";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { capitalize } from "lodash";
import { useState, type FunctionComponent } from "react";
import ArtifactTable from "./ArtifactTable";
import BacklogChange from "./BacklogChange";
import KpiCard from "./KpiCard";
import KpiRow from "./KpiRow";
import NeedsAttentionTabs from "./NeedsAttentionTabs";
import ScorecardScore from "./ScorecardScore";
import { timeRangeLabel } from "./TimeRangeTabs";
import TrendBadge from "./TrendBadge";
import { classNames, getHumanReadableDuration } from "@/utils/common";
import {
  deliveryIndicators,
  percentage,
  percentChange,
  signedCount,
  type LabelStatistics,
} from "@/utils/labelStatistics";

const structureCards: {
  title: string;
  description: string;
  amount: keyof LabelStatistics["structure"];
  hideOnAsset?: boolean;
}[] = [
  {
    title: "Groups",
    description: "Groups containing the selected artifacts",
    amount: "numProjects",
    hideOnAsset: true,
  },
  {
    title: "Repositories",
    description: "Repositories containing the selected artifacts",
    amount: "numAssets",
    hideOnAsset: true,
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

type SeverityCardSpec = {
  variant: "critical" | "high" | "medium" | "low";
  current: keyof Omit<LabelStatistics["riskHistory"][number], "day">;
  fixable: keyof Omit<LabelStatistics["riskHistory"][number], "day">;
};

const severityCards: Record<
  "artifact" | "cvePurl",
  Record<"risk" | "cvss", SeverityCardSpec[]>
> = {
  artifact: {
    risk: [
      { variant: "critical", current: "critical", fixable: "fixableCritical" },
      { variant: "high", current: "high", fixable: "fixableHigh" },
      { variant: "medium", current: "medium", fixable: "fixableMedium" },
      { variant: "low", current: "low", fixable: "fixableLow" },
    ],
    cvss: [
      {
        variant: "critical",
        current: "criticalCvss",
        fixable: "fixableCriticalCvss",
      },
      { variant: "high", current: "highCvss", fixable: "fixableHighCvss" },
      {
        variant: "medium",
        current: "mediumCvss",
        fixable: "fixableMediumCvss",
      },
      { variant: "low", current: "lowCvss", fixable: "fixableLowCvss" },
    ],
  },
  cvePurl: {
    risk: [
      {
        variant: "critical",
        current: "cvePurlCritical",
        fixable: "cvePurlFixableCritical",
      },
      {
        variant: "high",
        current: "cvePurlHigh",
        fixable: "cvePurlFixableHigh",
      },
      {
        variant: "medium",
        current: "cvePurlMedium",
        fixable: "cvePurlFixableMedium",
      },
      { variant: "low", current: "cvePurlLow", fixable: "cvePurlFixableLow" },
    ],
    cvss: [
      {
        variant: "critical",
        current: "cvePurlCriticalCvss",
        fixable: "cvePurlFixableCriticalCvss",
      },
      {
        variant: "high",
        current: "cvePurlHighCvss",
        fixable: "cvePurlFixableHighCvss",
      },
      {
        variant: "medium",
        current: "cvePurlMediumCvss",
        fixable: "cvePurlFixableMediumCvss",
      },
      {
        variant: "low",
        current: "cvePurlLowCvss",
        fixable: "cvePurlFixableLowCvss",
      },
    ],
  },
};

interface Props {
  orgSlug: string;
  projectSlug?: string;
  assetSlug?: string;
  labels: string[];
  statistics?: LabelStatistics;
  mode: "risk" | "cvss";
  range: number;
  isLoading: boolean;
}

const LabelDashboard: FunctionComponent<Props> = ({
  orgSlug,
  projectSlug,
  assetSlug,
  labels,
  statistics,
  mode,
  range,
  isLoading,
}) => {
  const [countBy, setCountBy] = useState<"artifact" | "cvePurl">("artifact");
  const severityLabel = mode === "risk" ? "risk" : "CVSS";
  const rangeLabel = timeRangeLabel(range);
  const scope = { orgSlug, projectSlug, assetSlug, labels };

  const delivery = statistics && deliveryIndicators(statistics, mode);
  const structure = statistics?.structure;
  const latestRisk = statistics?.riskHistory.at(-1);

  return (
    <>
      {!assetSlug && (
        <Section
          forceVertical
          title="Are we set up to react?"
          description="Leading indicators for the selected artifacts."
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
          </div>
        </Section>
      )}

      <Section
        forceVertical
        title="Did we deliver?"
        description="Lagging indicators for the selected time range."
      >
        <KpiRow
          title="Dependency vulnerabilities"
          className="md:grid-cols-2 xl:grid-cols-4"
          action={
            <Tabs
              value={countBy}
              onValueChange={(value) =>
                setCountBy(value as "artifact" | "cvePurl")
              }
            >
              <TabsList>
                <TabsTrigger value="artifact">Per artifact</TabsTrigger>
                <TabsTrigger value="cvePurl">Unique</TabsTrigger>
              </TabsList>
            </Tabs>
          }
        >
          {severityCards[countBy][mode].map(({ variant, current, fixable }) => {
            const remediation = delivery?.remediation.find(
              ({ severity }) => severity === variant,
            );
            const duration =
              remediation && getHumanReadableDuration(remediation.seconds);
            return (
              <KpiCard
                key={variant}
                title={capitalize(variant)}
                description={`Open dependency vulnerabilities with ${variant} ${severityLabel}, ${countBy === "artifact" ? "counted per artifact" : "the same CVE in the same package counts once"}. Mean time to remediate is the average time the ones closed in the time range were open, closed includes fixed, accepted, false positive and removed from the artifact. Both are always counted per artifact.`}
                value={latestRisk?.[current] ?? 0}
                trend={
                  <SeverityBadges
                    variant={variant}
                    fixableAmount={latestRisk?.[fixable] ?? 0}
                  />
                }
                isLoading={isLoading}
              >
                <div className="mt-4 border-t pt-3">
                  <p className="text-xs text-muted-foreground">
                    Mean time to remediate · {rangeLabel}
                    {countBy === "cvePurl" && " · per artifact"}
                  </p>
                  {remediation && duration && remediation.closed > 0 ? (
                    <>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="text-lg font-semibold">
                          {duration.duration} {duration.type}
                        </span>
                        <TrendBadge
                          percent={percentChange(
                            remediation.seconds,
                            remediation.previousSeconds,
                          )}
                          title={`Compared to the ${rangeLabel} before`}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {remediation.closed} closed
                      </p>
                    </>
                  ) : (
                    <p className="mt-1 text-sm text-muted-foreground">
                      None closed in this time range
                    </p>
                  )}
                </div>
              </KpiCard>
            );
          })}
          <KpiCard
            className="md:col-span-2 xl:col-span-3 xl:row-span-2"
            title={riskHistoryTitle(mode)}
            description={riskHistoryDescription(mode, countBy)}
            timeRange={rangeLabel}
          >
            <RiskHistoryDistributionChart
              data={statistics?.riskHistory ?? []}
              mode={mode}
              countBy={countBy}
              isLoading={isLoading}
            />
          </KpiCard>
          <KpiCard
            className="xl:col-span-1"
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
                ? "Nothing opened or closed in this time range"
                : undefined
            }
          />
          <KpiCard
            title="Fixable backlog"
            description="Open dependency vulnerabilities with a fixed version available, counted per artifact"
            value={statistics?.fixable}
            detail={`${statistics?.quickFixable} fixable by updating a direct dependency`}
            isLoading={!statistics}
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
      </Section>

      <Section
        forceVertical
        title="Needs attention"
        description="Current findings, independent of the time range."
      >
        <NeedsAttentionTabs key={labels.join("|")} {...scope} />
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
        <div
          className={classNames(
            "grid grid-cols-2 gap-4",
            !assetSlug && "lg:grid-cols-4",
          )}
        >
          {structureCards
            .filter(({ hideOnAsset }) => !(assetSlug && hideOnAsset))
            .map(({ title, description, amount }) => (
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
        description="Open dependency vulnerabilities of the selected artifacts by group, repository and ref, counted per artifact."
      >
        <ArtifactTable key={labels.join("|")} {...scope} mode={mode} />
      </Section>
    </>
  );
};

export default LabelDashboard;
