// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import AcceptRiskDialog from "@/components/AcceptRiskDialog";
import AuthGuard from "@/components/AuthGuard";
import { BranchTagSelector } from "@/components/BranchTagSelector";
import CustomPagination from "@/components/common/CustomPagination";
import EmptyParty from "@/components/common/EmptyParty";
import Section from "@/components/common/Section";
import FalsePositiveDialog from "@/components/FalsePositiveDialog";
import Filter from "@/components/Filter";
import InfoTooltip from "@/components/common/InfoTooltip";
import PackageTable from "@/components/package-table/PackageTable";
import Page from "@/components/Page";
import BulkActionBar from "@/components/risk-handling/BulkActionBar";
import DependencyRiskRows from "@/components/risk-handling/DependencyRiskRows";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { documentationLinks } from "@/const/documentationLinks";
import {
  useActiveAssetVersion,
  useAssetBranchesAndTags,
} from "@/hooks/useActiveAssetVersion";
import { useInstanceInfo } from "@/hooks/useInstanceSettings";
import useTable from "@/hooks/useTable";
import { createAppColumnHelper } from "@/hooks/useTable";
import type { TableColumnDef } from "@/hooks/useTable";
import { batchUpdateDependencyVulns } from "@/services/vulnService";
import { useDependencyVulnPackages } from "@/hooks/useVulnList";
import type { Group } from "@/types/view/group";
import { buildFilterSearchParams } from "@/utils/url";
import { flexRender } from "@tanstack/react-table";
import { CircleFadingArrowUp, CircleHelp, Info, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { FunctionComponent } from "react";
import { useCallback, useMemo, useState } from "react";
import useBulkSelection from "@/hooks/useBulkSelection";
import { toast } from "@/lib/toast";
import SbomDownloadModal from "../../../../../../../../../../components/dependencies/SbomDownloadModal";
import VexDownloadModal from "../../../../../../../../../../components/dependencies/VexDownloadModal";
import VulnerabilityReportButton from "@/components/dependencies/VulnerabilityReportButton";
import DependencyRiskScannerDialog from "../../../../../../../../../../components/RiskScannerDialog";
import AddVexRuleDialog from "../../../../../../../../../../components/vex-rules/AddVexRuleDialog";
import VexRuleRecommendationsTable from "../../../../../../../../../../components/vex-rules/VexRuleRecommendationsTable";
import { useArtifacts } from "../../../../../../../../../../context/AssetVersionContext";
import { useConfig } from "../../../../../../../../../../context/ConfigContext";
import { useActiveAsset } from "../../../../../../../../../../hooks/useActiveAsset";
import useDebouncedQuerySearch from "../../../../../../../../../../hooks/useDebouncedQuerySearch";
import useDecodedParams from "../../../../../../../../../../hooks/useDecodedParams";
import useDecodedPathname from "../../../../../../../../../../hooks/useDecodedPathname";
import useRouterQuery from "../../../../../../../../../../hooks/useRouterQuery";
import useScannerImage from "../../../../../../../../../../hooks/useScannerImage";
import useVexRuleRecommendations from "@/hooks/useVexRuleRecommendations";
import { useRiskHistory } from "@/hooks/useAssetVersionStats";

const severityRanges: Record<string, [number | null, number | null]> = {
  low: [null, 4],
  medium: [3.9, 7],
  high: [6.9, 9],
  critical: [8.9, null],
};

const rangeFilterFields = ["CVE.cvss", "risk_assessment"];

const columnHelper = createAppColumnHelper<Group>();

// the ids are the sort keys of the packages endpoint
const columnsDef: TableColumnDef<Group, any>[] = [
  columnHelper.accessor("key", {
    header: "Package",
    id: "key",
    enableSorting: true,
  }),
  columnHelper.accessor("maxRisk", {
    header: () => (
      <>
        Risk
        <InfoTooltip>
          Risk Value is a context-aware score that adjusts the CVSS by factoring
          in real-world exploitability and system relevance. It reflects the{" "}
          <span className="font-bold">actual risk a vulnerability poses</span>,
          not just its theoretical severity.{" "}
          <Link href={documentationLinks.riskCalculation} target="_blank">
            Learn more about the risk calculation
          </Link>
        </InfoTooltip>
      </>
    ),
    enableSorting: true,
    id: "maxRisk",
  }),
  columnHelper.accessor("maxCvss", {
    header: () => (
      <>
        CVSS
        <InfoTooltip>
          CVSS (Common Vulnerability Scoring System) is a standardized framework
          that rates security vulnerabilities on a scale from 0-10. It measures
          the theoretical severity of a vulnerability, based on factors like
          attack complexity and impact.
        </InfoTooltip>
      </>
    ),
    enableSorting: true,
    id: "maxCvss",
  }),
  columnHelper.accessor("total", {
    header: "Vulnerabilities",
    id: "total",
    enableSorting: true,
  }),
];

const columnClassNames: Record<string, string> = {
  maxRisk: "w-[160px]",
  maxCvss: "w-[130px]",
  total: "w-[220px]",
};

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;

const Index: FunctionComponent = () => {
  const [showSBOMModal, setShowSBOMModal] = useState(false);
  const [showVexModal, setShowVexModal] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const bulkSelection = useBulkSelection();

  // Batch action dialog state
  const [acceptDialogOpen, setAcceptDialogOpen] = useState(false);
  const [falsePositiveDialogOpen, setFalsePositiveDialogOpen] = useState(false);
  const config = useConfig();
  const latestScannerImage = useScannerImage();

  const instanceInfo = useInstanceInfo();
  const asset = useActiveAsset();
  const assetVersion = useActiveAssetVersion();

  const router = useRouter();
  const { branches, tags } = useAssetBranchesAndTags();
  const pathname = useDecodedPathname();
  const params = useSearchParams();

  const artifacts = useArtifacts();
  const push = useRouterQuery();

  let { organizationSlug, projectSlug, assetSlug, assetVersionSlug } =
    useDecodedParams() as {
      organizationSlug: string;
      projectSlug: string;
      assetSlug: string;
      assetVersionSlug: string;
    };

  const searchParams = useSearchParams();

  const queryWithState = useMemo(() => {
    const p = buildFilterSearchParams(searchParams);
    const state = searchParams?.get("state");
    if (!Boolean(state) || state === "open") {
      p.append("filterQuery[state][is]", "open");
    } else {
      p.append("filterQuery[state][is not]", "open");
    }

    if (searchParams?.has("artifact")) {
      p.append(
        "filterQuery[artifact_dependency_vulns.artifact_artifact_name][is]",
        searchParams.get("artifact") as string,
      );
    }

    return p;
  }, [searchParams]);

  const vulnScope = useMemo(
    () => ({
      organization: organizationSlug,
      projectSlug,
      assetSlug,
      assetVersionSlug,
    }),
    [organizationSlug, projectSlug, assetSlug, assetVersionSlug],
  );

  const {
    data: vulns,
    isLoading,
    path: packagesPath,
    mutate: mutateVulns,
  } = useDependencyVulnPackages(vulnScope, queryWithState);

  const fixableFilterParams = useMemo(() => {
    const p = new URLSearchParams(queryWithState);
    p.append("filterQuery[direct_dependency_fixed_version][is not null]", "1");
    return p;
  }, [queryWithState]);

  const selectedArtifact = searchParams?.get("artifact") || undefined;

  const { data: riskHistory } = useRiskHistory(
    vulnScope,
    extractDateOnly(last3Month),
    extractDateOnly(today),
    selectedArtifact,
  );

  const latest = riskHistory?.length
    ? riskHistory[riskHistory.length - 1]
    : null;

  const fixableVulnsCount =
    (latest?.cvePurlFixableLowCvss ?? 0) +
    (latest?.cvePurlFixableMediumCvss ?? 0) +
    (latest?.cvePurlFixableHighCvss ?? 0) +
    (latest?.cvePurlFixableCriticalCvss ?? 0);

  const handleBulkAction = useCallback(
    async (params: {
      status: string;
      justification: string;
      mechanicalJustification?: string;
    }) => {
      await batchUpdateDependencyVulns(
        vulnScope,
        {
          vulnIds: [...bulkSelection.ids],
          packages: [...bulkSelection.groups.keys()],
          excludedVulnIds: bulkSelection.excludedIds,
          status: params.status,
          justification: params.justification,
          mechanicalJustification: params.mechanicalJustification ?? "",
        } as never,
        queryWithState,
      );
      bulkSelection.clear();
      await mutateVulns();
    },
    [vulnScope, bulkSelection, queryWithState, mutateVulns],
  );

  const handleSearch = useDebouncedQuerySearch();

  const isClosed = params?.get("state") === "closed";

  const filterOptions: {
    label: string;
    value: string;
    operators: Array<{ value: string; label?: string }>;
    filterValues?: Array<{ value: string; label?: string }>;
  }[] = [
    {
      label: "Artifact",
      value: "artifact_dependency_vulns.artifact_artifact_name",
      operators: [
        { value: "is" },
        { value: "is not" },
        { value: "ilike", label: "contains" },
      ],
      filterValues: artifacts.map((a) => ({ value: a.artifactName })),
    },
    ...(isClosed
      ? [
          {
            label: "State",
            value: "state",
            operators: [{ value: "is" }],
            filterValues: [
              { value: "accepted", label: "Accepted" },
              { value: "falsePositive", label: "False Positive" },
              { value: "fixed", label: "Fixed" },
            ],
          },
        ]
      : []),
    {
      label: "Package Name",
      value: "component_purl",
      operators: [
        { value: "ilike", label: "contains" },
        { value: "is" },
        { value: "is not" },
      ],
    },
    {
      label: "Direct Dependency Fix",
      value: "direct_dependency_fixed_version",
      operators: [
        { value: "is not null", label: "available" },
        { value: "is null", label: "not available" },
      ],
    },
    {
      label: "Component Fix",
      value: "component_fixed_version",
      operators: [
        { value: "is not null", label: "available" },
        { value: "is null", label: "not available" },
      ],
    },
    {
      label: "CVE",
      value: "cve_id",
      operators: [
        { value: "ilike", label: "contains" },
        { value: "is" },
        { value: "is not" },
      ],
    },
    {
      label: "CVSS",
      value: "CVE.cvss",
      operators: [
        { value: "is less than" },
        { value: "is greater than" },
        { value: "is" },
      ],
      filterValues: [
        { value: "low", label: "Low (0-4)" },
        { value: "medium", label: "Medium (4-7)" },
        { value: "high", label: "High (7-9)" },
        { value: "critical", label: "Critical (9-10)" },
      ],
    },
    {
      label: "Risk",
      value: "risk_assessment",
      operators: [
        { value: "is less than" },
        { value: "is greater than" },
        { value: "is" },
      ],
      filterValues: [
        { value: "low", label: "Low (0-4)" },
        { value: "medium", label: "Medium (4-7)" },
        { value: "high", label: "High (7-9)" },
        { value: "critical", label: "Critical (9-10)" },
      ],
    },
  ];

  const { table, handleFilter, removeFilter, clearAllFilters } = useTable({
    columnsDef,
    data: vulns?.data || [],
  });

  const handleDependencyFilter = useCallback(
    (data: Parameters<typeof handleFilter>[0]) => {
      if (
        rangeFilterFields.includes(data.field) &&
        (data.operator === "is" || data.operator === "is not") &&
        severityRanges[data.value]
      ) {
        const [min, max] = severityRanges[data.value];
        const newParams = new URLSearchParams(params?.toString() ?? "");
        if (min !== null) {
          newParams.set(
            `filterQuery[${data.field}][is greater than]`,
            String(min),
          );
        }
        if (max !== null) {
          newParams.set(
            `filterQuery[${data.field}][is less than]`,
            String(max),
          );
        }
        router.push(pathname + "?" + newParams.toString());
        return;
      }
      handleFilter(data);
    },
    [handleFilter, params, pathname, router],
  );

  const {
    canSeeRecommendations,
    addRuleDialogOpen,
    rulePrefill,
    recommendationsResponse,
    isRecommendationsLoading,
    mutateRecommendations,
    setAddRuleDialogOpen,
    createRuleFromRecommendation,
  } = useVexRuleRecommendations(
    new URLSearchParams({ page: "1", pageSize: "3" }),
    () => mutateVulns(),
  );

  const hasRecommendations = (recommendationsResponse?.data.length ?? 0) > 0;

  // only open vulns are listed while selecting, closed ones cannot be selected
  const vulnSelection = isClosed
    ? undefined
    : {
        isSelected: bulkSelection.isSelected,
        toggle: bulkSelection.toggleMany,
        packageState: (packageName: string) =>
          bulkSelection.groups.has(packageName)
            ? bulkSelection.groups.get(packageName)?.size
              ? ("indeterminate" as const)
              : true
            : false,
        togglePackage: bulkSelection.toggleGroup,
      };

  const selectionLabel = [
    bulkSelection.groups.size > 0 &&
      `All vulnerabilities of ${plural(bulkSelection.groups.size, "package")}`,
    bulkSelection.ids.size > 0 &&
      plural(bulkSelection.ids.size, "vulnerability path"),
  ]
    .filter(Boolean)
    .join(" and ")
    .concat(
      bulkSelection.excludedIds.length > 0
        ? `, except ${plural(bulkSelection.excludedIds.length, "vulnerability path")}`
        : "",
    );

  return (
    <Page title={"Dependency Risks (" + asset.name + ")"}>
      <div className="flex flex-row items-center justify-between">
        <BranchTagSelector branches={branches} tags={tags} />
        <div className="flex flex-row gap-2">
          <Button
            data-testid="share-sbom-button"
            variant={"secondary"}
            onClick={() => setShowSBOMModal(true)}
          >
            Share your SBOM
          </Button>
          <Button
            data-testid="share-vex-button"
            variant={"secondary"}
            onClick={() => setShowVexModal(true)}
          >
            Share your VEX
          </Button>
          <VulnerabilityReportButton
            pathname={pathname}
            artifacts={artifacts}
          />
          <AuthGuard require="member">
            <Button onClick={() => setIsOpen(true)} variant="default">
              Identify Risks
            </Button>
          </AuthGuard>
        </div>
      </div>
      <VexDownloadModal
        showVexModal={showVexModal}
        setShowVexModal={setShowVexModal}
        pathname={pathname}
        assetName={asset?.name}
      />
      <Section
        forceVertical
        primaryHeadline
        title="Identified Dependency Risks"
        description="This table shows all the identified dependency risks for this repository."
        className="mb-4 mt-4"
      >
        <div className="flex flex-1 flex-col gap-4">
          <div className="flex flex-row gap-2">
            {canSeeRecommendations && (
              <div className="flex-3 relative flex flex-col">
                {isRecommendationsLoading || hasRecommendations ? (
                  <>
                    <small className="text-xs absolute top-5 right-5">
                      <Link
                        href={"../../vex-rules"}
                        className="text-xs !text-muted-foreground font-medium"
                      >
                        See all recommendations
                      </Link>
                    </small>
                    <VexRuleRecommendationsTable
                      hidePagination={true}
                      isLoading={isRecommendationsLoading}
                      onCreateRule={createRuleFromRecommendation}
                      recommendations={
                        recommendationsResponse ?? {
                          data: [],
                          total: 0,
                          page: 1,
                          pageSize: 3,
                        }
                      }
                    />
                  </>
                ) : (
                  <Card className="flex flex-1 flex-col">
                    <CardHeader className="pb-2">
                      <CardTitle className="flex flex-row items-center gap-2 text-base">
                        <CircleHelp className="h-5 w-5 text-muted-foreground" />
                        No VEX rule recommendations yet
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription>
                        Recommendations appear once other DevGuard users or VEX
                        datasets have assessed vulnerabilities. Learn more about
                        the{" "}
                        <Link
                          href={documentationLinks.mitigationStrategies}
                          target="_blank"
                          className="underline"
                        >
                          mitigation strategies
                        </Link>{" "}
                        and how VEX rules apply them automatically. New to VEX?
                        Read{" "}
                        <Link
                          href={documentationLinks.vexExplaining}
                          target="_blank"
                          className="underline"
                        >
                          what VEX is
                        </Link>{" "}
                        first.
                      </CardDescription>
                    </CardContent>
                  </Card>
                )}
                <AddVexRuleDialog
                  open={addRuleDialogOpen}
                  onOpenChange={setAddRuleDialogOpen}
                  scope={{
                    organization: organizationSlug,
                    projectSlug,
                    assetSlug,
                  }}
                  onCreated={() => {
                    mutateVulns();
                    mutateRecommendations();
                  }}
                  prefill={rulePrefill}
                />
              </div>
            )}

            <Card className="flex-1">
              <CardHeader className="pb-2">
                <CardTitle className="flex flex-row items-start justify-between">
                  <span className="flex flex-row items-center gap-2">
                    <CircleFadingArrowUp className="h-5 w-5 text-muted-foreground" />
                    {fixableVulnsCount !== 0 ? (
                      <span className="text-3xl">{fixableVulnsCount}</span>
                    ) : (
                      <span className="text-sm font-medium">
                        No quick fixes available
                      </span>
                    )}
                  </span>
                  {fixableVulnsCount !== 0 && (
                    <Link
                      href={`${pathname}?${fixableFilterParams.toString()}`}
                      className="text-xs !text-muted-foreground"
                    >
                      See all
                    </Link>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Vulnerabilities fixable by a direct dependency update. Learn
                  how the transitive vulnerability path analysis and the{" "}
                  <Link
                    href={documentationLinks.quickFix}
                    target="_blank"
                    className="underline"
                  >
                    Quick Fix algorithm
                  </Link>{" "}
                  works.
                </CardDescription>
              </CardContent>
            </Card>
          </div>

          <Tabs
            value={
              params?.has("state") ? (params.get("state") as string) : "open"
            }
          >
            <TabsList>
              <TabsTrigger
                data-testid="dependency-risk-open-button"
                onClick={() =>
                  push({
                    state: "open",
                  })
                }
                value="open"
              >
                Open
              </TabsTrigger>
              <TabsTrigger
                data-testid="dependency-risk-closed-button"
                onClick={() =>
                  push({
                    state: "closed",
                  })
                }
                value="closed"
              >
                Closed
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="flex flex-row gap-2">
            <Filter
              options={filterOptions}
              onFilter={handleDependencyFilter}
              onRemoveFilter={removeFilter}
              onClearAllFilters={clearAllFilters}
              search={{
                onChange: handleSearch,
                defaultValue: params?.get("search") ?? "",
                placeholder: "Search or filter results...",
              }}
            />
          </div>
        </div>
      </Section>
      {isLoading ? (
        <div className="flex min-h-64 items-center justify-center">
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        </div>
      ) : !vulns?.data?.length ? (
        <div>
          {instanceInfo?.vulndbInitialized === false && (
            <Alert>
              <Info />
              <AlertTitle>Vulnerability database is still importing</AlertTitle>
              <AlertDescription>
                This instance is importing the vulnerability database for the
                first time. Until it is done, no dependency risks can be
                identified. Please reload this page in about 5 minutes.
              </AlertDescription>
            </Alert>
          )}
          <EmptyParty
            title="No matching results."
            description="Risk identification is the process of determining what risks exist in the asset and what their characteristics are. This process is done by identifying, assessing, and prioritizing risks."
          />
          <div className="mt-4">{vulns && <CustomPagination {...vulns} />}</div>
        </div>
      ) : (
        <div>
          <PackageTable
            columns={table.getFlatHeaders().map((header) => ({
              header: flexRender(
                header.column.columnDef.header,
                header.getContext(),
              ),
              className: columnClassNames[header.id],
              sortDirection: header.column.getIsSorted(),
              onSort: header.column.getToggleSortingHandler(),
            }))}
            toolbar={
              !isClosed &&
              !bulkSelection.isEmpty && (
                <BulkActionBar
                  selectionLabel={selectionLabel}
                  onFalsePositive={() => setFalsePositiveDialogOpen(true)}
                  onAcceptRisk={() => setAcceptDialogOpen(true)}
                  onClear={bulkSelection.clear}
                />
              )
            }
          >
            <DependencyRiskRows
              key={queryWithState.toString()}
              packages={vulns.data}
              path={packagesPath}
              query={queryWithState}
              columnCount={columnsDef.length}
              selection={vulnSelection}
            />
          </PackageTable>
          <div className="mt-4">{vulns && <CustomPagination {...vulns} />}</div>
        </div>
      )}
      <SbomDownloadModal
        artifacts={artifacts}
        showSBOMModal={showSBOMModal}
        setShowSBOMModal={setShowSBOMModal}
        pathname={pathname}
        assetName={asset?.name}
        assetVersionName={assetVersion?.name}
      />
      <DependencyRiskScannerDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        apiUrl={config.devguardApiUrlPublicInternet}
        frontendUrl={config.frontendUrl}
        devguardCIComponentBase={config.devguardCIComponentBase}
        devguardWebLatestScannerImage={latestScannerImage}
        assetVersion={assetVersion}
        artifacts={artifacts || []}
      />

      <AcceptRiskDialog
        open={acceptDialogOpen}
        onOpenChange={setAcceptDialogOpen}
        onSubmit={async (justification) => {
          if (bulkSelection.isEmpty) return false;
          const label = selectionLabel;
          await handleBulkAction({
            status: "accepted",
            justification,
          });
          toast("Risk Accepted", {
            description: `${label} accepted.`,
          });
          return true;
        }}
        description={
          <>
            You are about to accept the risk for: {selectionLabel}. This
            acknowledges you are aware of the vulnerability and its potential
            impact.
          </>
        }
      />

      <FalsePositiveDialog
        open={falsePositiveDialogOpen}
        onOpenChange={setFalsePositiveDialogOpen}
        onSubmit={async (data) => {
          if (bulkSelection.isEmpty) return false;
          const label = selectionLabel;
          await handleBulkAction({
            status: "falsePositive",
            justification: data.justification,
            mechanicalJustification: data.mechanicalJustification,
          });
          toast("Marked as False Positive", {
            description: `${label} marked as false positive.`,
          });
          return true;
        }}
        description={
          <>You are about to mark as false positive: {selectionLabel}.</>
        }
      />
    </Page>
  );
};

export default Index;

const extractDateOnly = (date: Date) => date.toISOString().split("T")[0];
const today = new Date();
const last3Month = new Date(today);
last3Month.setMonth(last3Month.getMonth() - 3);
