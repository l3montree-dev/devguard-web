// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import DependencyAge from "@/components/organization/DependencyAge";
import MostUsedEcosystems from "@/components/organization/MostUsedEcosystems";
import StructureCard from "@/components/organization/StructureCard";
import { RiskHistoryDistributionDiagram } from "@/components/RiskHistoryDistributionDiagram";
import type { FunctionComponent, ReactNode } from "react";
import ArtifactTable from "./ArtifactTable";
import AttentionList from "./AttentionList";
import ImpactSearch from "./ImpactSearch";
import KpiCard from "./KpiCard";
import OpenOverTimeChart from "./OpenOverTimeChart";
import ScorecardScore from "./ScorecardScore";
import { getHumanReadableDuration } from "@/utils/common";
import {
  artifactHref,
  contactsByAsset,
  countAssetsWithContact,
  countScannedSince,
  highAndCritical,
  highAndCriticalRemediationSeconds,
  openedClosedRatio,
  openHighAndCriticalOverTime,
  OUTDATED_AFTER_DAYS,
  outdatedArtifacts,
  percentage,
  sumFixable,
  type LabelStatistics,
} from "./labelStatistics";

interface Props {
  orgSlug: string;
  projectSlug?: string;
  labels: string[];
  statistics: LabelStatistics;
  mode: "risk" | "cvss";
  start: string;
  now: number;
  range: number;
}

const Section: FunctionComponent<{
  title: string;
  description: string;
  children: ReactNode;
}> = ({ title, description, children }) => (
  <section className="mb-10">
    <h2 className="text-lg font-semibold">{title}</h2>
    <p className="mb-4 text-sm text-muted-foreground">{description}</p>
    {children}
  </section>
);

const Row: FunctionComponent<{ title: string; children: ReactNode }> = ({
  title,
  children,
}) => (
  <div className="mb-6">
    <h3 className="mb-2 text-sm font-medium">{title}</h3>
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">{children}</div>
  </div>
);

const LabelDashboard: FunctionComponent<Props> = ({
  orgSlug,
  projectSlug,
  labels,
  statistics,
  mode,
  start,
  now,
  range,
}) => {
  const { artifacts } = statistics;
  const severityLabel = mode === "risk" ? "risk" : "CVSS";

  const scanned = countScannedSince(artifacts, start);
  const contacts = countAssetsWithContact(artifacts);
  const fixable = sumFixable(artifacts);

  const opened = highAndCritical(statistics.openedVulns, mode);
  const closed = highAndCritical(statistics.closedVulns, mode);
  const remediation = getHumanReadableDuration(
    highAndCriticalRemediationSeconds(
      statistics.averageRemediationTimes,
      statistics.closedVulns,
      mode,
    ),
  );
  const outdated = outdatedArtifacts(artifacts, now);

  return (
    <>
      <section className="mb-10">
        <ImpactSearch
          orgSlug={orgSlug}
          projectSlug={projectSlug}
          labels={labels}
          contacts={contactsByAsset(artifacts)}
        />
      </section>

      <Section
        title="Are we set up to react?"
        description="Leading indicators for the selected artifacts."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <KpiCard
            title="Scan up-to-dateness"
            description="Artifacts which received at least one SBOM in the time range"
            value={percentage(scanned, artifacts.length)}
            detail={`${scanned} of ${artifacts.length} artifacts`}
          />
          <KpiCard
            title="Contact assigned"
            description="Repositories with a contact label on the repository, its groups or the organization"
            value={percentage(contacts.withContact, contacts.total)}
            detail={`${contacts.withContact} of ${contacts.total} repositories`}
          />
          <KpiCard
            title="Fixable backlog"
            description="Open dependency vulnerabilities with a fixed version available"
            value={fixable.fixable}
            detail={`${fixable.quickFixable} fixable by updating a direct dependency`}
          />
        </div>
      </Section>

      <Section
        title="Did we deliver?"
        description="Lagging indicators for the selected time range."
      >
        <Row
          title={`Dependency vulnerabilities (high & critical ${severityLabel})`}
        >
          <KpiCard
            title="Opened vs. closed"
            description="closed / (opened + closed) in the time range: 1 means only closed, 0 only opened, 0.5 as many closed as opened. Closed includes fixed, accepted and false positive. A vulnerability found in several artifacts is counted per artifact."
            value={openedClosedRatio(opened, closed)?.toFixed(2) ?? "–"}
            detail={`${opened} opened, ${closed} closed`}
          />
          <KpiCard
            title="Mean time to remediate"
            description="Average time from opening to closing of the vulnerabilities closed in the time range, counted per artifact"
            value={closed === 0 ? "–" : remediation.duration}
            detail={closed === 0 ? "nothing closed yet" : remediation.type}
          />
          <KpiCard
            title="Open over time"
            description="Open vulnerabilities over the time range, a vulnerability found in several artifacts is counted per artifact"
          >
            <OpenOverTimeChart
              points={openHighAndCriticalOverTime(
                statistics.riskHistory,
                range,
                mode,
              )}
            />
          </KpiCard>
        </Row>
        {["Code risks", "License risks"].map((title) => (
          <Row key={title} title={title}>
            <KpiCard
              title="Opened vs. closed"
              description="Ratio of closed to opened in the time range"
              value="–"
              detail="Coming soon"
            />
            <KpiCard
              title="Mean time to remediate"
              description="Average time from opening to closing"
              value="–"
              detail="Coming soon"
            />
            <KpiCard
              title="Open over time"
              description="Open findings over the time range"
              value="–"
              detail="Coming soon"
            />
          </Row>
        ))}
        <RiskHistoryDistributionDiagram
          data={statistics.riskHistory}
          mode={mode}
          countBy="artifact"
          isLoading={false}
        />
      </Section>

      <Section
        title="Needs attention"
        description="Current findings, independent of the time range."
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <AttentionList
            title="Known exploited"
            description="Open dependency vulnerabilities which are actively exploited, listed per artifact"
            emptyText="No known exploited vulnerabilities."
            entries={statistics.knownExploitedVulns.map((vuln) => ({
              key: `${vuln.id}/${vuln.artifactName}`,
              title: vuln.cveID,
              subtitle: `${vuln.componentPurl} in ${vuln.artifactName}`,
              href: `/${orgSlug}/projects/${vuln.projectSlug}/assets/${vuln.assetSlug}/refs/${vuln.assetVersionSlug}/dependency-risks/${vuln.id}`,
            }))}
          />
          <AttentionList
            title="Malicious packages"
            description="Known malicious packages in the dependencies"
            emptyText="No malicious packages found."
            entries={statistics.maliciousPackages.map((pkg) => ({
              key: `${pkg.maliciousPackageID}/${pkg.component}/${pkg.assetName}/${pkg.assetVersionName}`,
              title: pkg.component,
              subtitle: `${pkg.maliciousPackageID} in ${pkg.assetName} (${pkg.assetVersionName})`,
            }))}
          />
          <AttentionList
            title="Outdated artifacts"
            description={`No SBOM received for more than ${OUTDATED_AFTER_DAYS} days`}
            emptyText="All artifacts are up to date."
            entries={outdated.map((artifact) => ({
              key: artifactHref(orgSlug, artifact),
              title: artifact.artifactName,
              subtitle: artifact.lastSbomAt
                ? `${artifact.assetName}, last SBOM ${new Date(artifact.lastSbomAt).toLocaleDateString()}`
                : `${artifact.assetName}, no SBOM yet`,
              href: artifactHref(orgSlug, artifact),
            }))}
          />
        </div>
      </Section>

      <Section
        title="Breakdown"
        description="Where the selected artifacts live, independent of the time range."
      >
        <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StructureCard
            type="Projects"
            currentAmount={statistics.structure.numProjects}
            isLoading={false}
          />
          <StructureCard
            type="Assets"
            currentAmount={statistics.structure.numAssets}
            isLoading={false}
          />
          <StructureCard
            type="Refs"
            currentAmount={statistics.structure.numAssetVersions}
            isLoading={false}
          />
          <StructureCard
            type="Artifacts"
            currentAmount={statistics.structure.numArtifacts}
            isLoading={false}
          />
        </div>
        <ArtifactTable orgSlug={orgSlug} mode={mode} artifacts={artifacts} />
      </Section>

      <Section
        title="Dependency insights"
        description="The dependencies of the selected artifacts, independent of the time range."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <DependencyAge
            averageAge={statistics.averageAgeOfDependencies}
            description="Average age of the dependencies by publish date"
            footnote={`based on ${statistics.numDependenciesWithAge} of ${statistics.numDependencies} dependencies`}
          />
          <ScorecardScore
            averageScore={statistics.averageScorecardScore}
            footnote={`based on ${statistics.numDependenciesWithScorecard} of ${statistics.numDependencies} dependencies`}
          />
          <MostUsedEcosystems ecosystems={statistics.ecosystems} />
        </div>
      </Section>
    </>
  );
};

export default LabelDashboard;
