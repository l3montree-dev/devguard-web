// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import AuthGuard from "@/components/AuthGuard";
import { DocDrawer } from "@/components/common/DocDrawer";
import EmptyParty from "@/components/common/EmptyParty";
import Err from "@/components/common/Err";
import Section from "@/components/common/Section";
import Filter from "@/components/Filter";
import Page from "@/components/Page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AddVexRuleDialog from "@/components/vex-rules/AddVexRuleDialog";
import CelPlayground from "@/components/vex-rules/CelPlayground";
import VexExportDialog from "@/components/vex-rules/VexExportDialog";
import VexRuleRecommendationsTable from "@/components/vex-rules/VexRuleRecommendationsTable";
import VexRulesTable from "@/components/vex-rules/VexRulesTable";
import VexRuleStateFilter from "@/components/vex-rules/VexRuleStateFilter";
import VexSourcesBrowser from "@/components/vex-rules/VexSourcesBrowser";
import {
  isVexSourceType,
  toVexRuleState,
  type VexRuleState,
  type VexSource,
} from "@/types/view/vexRules";
import VexUploadModal from "@/components/vex-rules/VexUploadModal";
import useDebouncedQuerySearch from "@/hooks/useDebouncedQuerySearch";
import useDecodedParams from "@/hooks/useDecodedParams";
import useFilter from "@/hooks/useFilter";
import useRouterQuery from "@/hooks/useRouterQuery";
import { toast } from "@/lib/toast";
import { uploadVex } from "@/services/scanUploadService";
import {
  useVexRuleSources,
  useVexRules,
  useVexSources,
} from "@/hooks/useVexRules";
import { buildFilterSearchParams } from "@/utils/url";
import { useSearchParams } from "next/navigation";
import { useMemo, useState, type FunctionComponent } from "react";
import useVexRuleRecommendations from "@/hooks/useVexRuleRecommendations";
import { useActiveAsset } from "@/hooks/useActiveAsset";

const recommendationFilterOptions = [
  {
    label: "Recommendation",
    value: "title",
    operators: [
      { value: "ilike", label: "contains" },
      { value: "is" },
      { value: "is not" },
    ],
  },
  {
    label: "Justification",
    value: "justification",
    operators: [{ value: "ilike", label: "contains" }],
  },
  {
    label: "Result",
    value: "event_type",
    operators: [{ value: "is" }, { value: "is not" }],
    filterValues: [
      { value: "accepted", label: "Accepted" },
      { value: "falsePositive", label: "False Positive" },
      { value: "reopened", label: "Reopened" },
      { value: "comment", label: "Comment" },
    ],
  },
];

const filterOptions = [
  {
    label: "Rule",
    value: "title",
    operators: [
      { value: "ilike", label: "contains" },
      { value: "is" },
      { value: "is not" },
    ],
  },
  {
    label: "CVE ID",
    value: "cveId",
    operators: [
      { value: "ilike", label: "contains" },
      { value: "is" },
      { value: "is not" },
    ],
  },
  {
    label: "Justification",
    value: "justification",
    operators: [{ value: "ilike", label: "contains" }],
    filterValues: [],
  },
  {
    label: "Source",
    value: "vex_source",
    operators: [{ value: "ilike", label: "contains" }],
    filterValues: [],
  },
  {
    label: "Result",
    value: "event_type",
    operators: [{ value: "is" }, { value: "is not" }],
    filterValues: [
      { value: "accepted", label: "Accepted" },
      { value: "falsePositive", label: "False Positive" },
      { value: "reopened", label: "Reopened" },
      { value: "comment", label: "Comment" },
    ],
  },
];

const VexRulesPage: FunctionComponent = () => {
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);

  const searchParams = useSearchParams();
  const handleSearch = useDebouncedQuerySearch();
  const { handleFilter, removeFilter, clearAllFilters } = useFilter();
  const pushQuery = useRouterQuery();

  const activeTab = searchParams?.get("tab") ?? "rules";
  const asset = useActiveAsset();

  const { organizationSlug, projectSlug, assetSlug } = useDecodedParams() as {
    organizationSlug: string;
    projectSlug: string;
    assetSlug: string;
  };

  const scope = { organization: organizationSlug, projectSlug, assetSlug };
  const query = useMemo(
    () => buildFilterSearchParams(searchParams),
    [searchParams],
  );
  const defaultQuery = useMemo(
    () => new URLSearchParams({ page: "1", pageSize: "25" }),
    [],
  );

  // the sources are tiles, there is no paging
  const allSourcesQuery = useMemo(
    () => new URLSearchParams({ page: "1", pageSize: "100" }),
    [],
  );

  const ruleState = toVexRuleState(searchParams?.get("state"));
  const rulesQuery = new URLSearchParams(
    activeTab === "rules" ? query : defaultQuery,
  );
  if (ruleState !== "all") {
    rulesQuery.set("filterQuery[enabled][is]", String(ruleState === "enabled"));
  }

  const handleRuleStateChange = (state: VexRuleState) =>
    pushQuery({
      state: state === "enabled" ? undefined : state,
      page: undefined,
    });

  const recommendationsQuery =
    activeTab === "recommendations" ? query : defaultQuery;

  const {
    data: vexRulesResponse,
    error,
    isLoading,
    mutate,
  } = useVexRules(scope, rulesQuery);
  const vexRules = vexRulesResponse?.data ?? [];

  const handleVexUpload = async (params: { file: File }) => {
    try {
      await uploadVex(
        {
          assetName: `${organizationSlug}/${projectSlug}/${assetSlug}`,
          // becomes the source of the rules, which the sources tab shows
          origin: params.file.name,
        },
        await params.file.text(),
      );
    } catch (error) {
      toast.error("Failed to upload VEX file: " + String(error));
      throw error;
    }

    toast.success("VEX file uploaded successfully");
    refreshSources();
  };

  const {
    setRulePrefill,
    canSeeRecommendations,
    addRuleDialogOpen,
    rulePrefill,
    recommendationsResponse,
    isRecommendationsLoading,
    mutateRecommendations,
    setAddRuleDialogOpen,
    createRuleFromRecommendation,
  } = useVexRuleRecommendations(recommendationsQuery, () => mutate());

  const openCreateDialog = (celExpression?: string) => {
    setRulePrefill(celExpression ? { celExpression } : undefined);
    setAddRuleDialogOpen(true);
  };

  const {
    data: vexSourcesResponse,
    isLoading: isVexSourcesLoading,
    mutate: mutateVexSources,
  } = useVexSources(scope, allSourcesQuery);
  const { mutate: mutateRuleSources } = useVexRuleSources(scope);

  const refreshSources = () => {
    mutateVexSources();
    mutateRuleSources();
    mutate();
  };

  // The API already excludes references of type "unknown", so every returned
  // reference is a VEX source. This only narrows the type - it must not drop
  // rows, or `total` would no longer match the tab badge and the pagination.
  const vexSources = useMemo(
    () =>
      vexSourcesResponse && {
        ...vexSourcesResponse,
        data: vexSourcesResponse.data.filter((ref): ref is VexSource =>
          isVexSourceType(ref.type),
        ),
      },
    [vexSourcesResponse],
  );

  const handleTabChange = (tab: string) => {
    const reset: Record<string, undefined> = {
      search: undefined,
      page: undefined,
      state: undefined,
    };
    searchParams?.forEach((_, key) => {
      if (key.startsWith("filterQuery[") || key.startsWith("sort["))
        reset[key] = undefined;
    });
    pushQuery({ ...reset, tab });
  };

  if (isLoading && !vexRulesResponse) {
    return (
      <Page title="Loading VEX rules...">
        <div className="space-y-4">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </Page>
    );
  }

  if (error) {
    return (
      <Page title={"VEX Rules (" + asset.name + ")"}>
        <Err />
      </Page>
    );
  }

  return (
    <Page title={"VEX Rules (" + asset.name + ")"}>
      <Section
        primaryHeadline
        forceVertical
        title="VEX Rules"
        description="VEX rules decide how vulnerabilities of this repository are handled - dismissed as a false positive, accepted as a known risk, or reopened. Rules are either written here or synced from an upstream supplier."
        className="mb-6 mt-4"
        Button={
          <div className="flex flex-row gap-2">
            <Button
              variant="secondary"
              data-testid="share-vex-button"
              onClick={() => setExportDialogOpen(true)}
            >
              Share your VEX
            </Button>
            <AuthGuard require="member">
              <Button
                variant="secondary"
                data-testid="upload-vex-button"
                onClick={() => setUploadDialogOpen(true)}
              >
                Add a VEX-File or VEX-URL
              </Button>
            </AuthGuard>
          </div>
        }
      >
        <div className="-mt-2">
          <DocDrawer
            triggerLabel="Learn about CSAF/VEX"
            drawerTitle="CSAF/VEX Explained"
            mdxUrl="https://raw.githubusercontent.com/l3montree-dev/devguard-documentation/main/src/pages/explanations/compliance/csaf-vex-explained.mdx"
            docsUrl="https://docs.devguard.org/explanations/compliance/csaf-vex-explained/"
          />
        </div>

        <AuthGuard require="member">
          <CelPlayground scope={scope} onCreateRule={openCreateDialog} />
        </AuthGuard>
      </Section>

      <Section forceVertical className="mb-6 border-t pt-6">
        <Tabs value={activeTab}>
          <TabsList>
            <TabsTrigger
              data-testid="vex-rules-tab-rules"
              onClick={() => handleTabChange("rules")}
              value="rules"
            >
              VEX rules
              {!!vexRulesResponse?.total && (
                <Badge variant="secondary" className="ml-2 font-medium">
                  {vexRulesResponse.total}
                </Badge>
              )}
            </TabsTrigger>
            {canSeeRecommendations && (
              <TabsTrigger
                data-testid="vex-rules-tab-recommendations"
                onClick={() => handleTabChange("recommendations")}
                value="recommendations"
              >
                Recommendations
                {!!recommendationsResponse?.total && (
                  <Badge variant="secondary" className="ml-2 font-medium">
                    {recommendationsResponse.total}
                  </Badge>
                )}
              </TabsTrigger>
            )}
            <TabsTrigger
              data-testid="vex-rules-tab-sources"
              onClick={() => handleTabChange("sources")}
              value="sources"
            >
              Sources
              {!!vexSources?.total && (
                <Badge variant="secondary" className="ml-2 font-medium">
                  {vexSources.total}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="rules" className="mt-4">
            <div className="mb-4 flex flex-row items-start gap-2">
              <VexRuleStateFilter
                value={ruleState}
                onChange={handleRuleStateChange}
              />
              <Filter
                options={filterOptions}
                onFilter={handleFilter}
                onRemoveFilter={removeFilter}
                onClearAllFilters={clearAllFilters}
                search={{
                  onChange: handleSearch,
                  defaultValue: searchParams?.get("search") ?? "",
                  placeholder:
                    "Search VEX rules by title, justification, or CVE ID...",
                }}
              />
            </div>
            {vexRules.length === 0 ? (
              <EmptyParty
                title="No VEX rules found."
                description="VEX rules define how vulnerabilities are handled based on their context. Try an expression in the playground above to create your first rule, or sync one from an upstream source."
              />
            ) : (
              <VexRulesTable
                rules={
                  vexRulesResponse ?? {
                    data: [],
                    total: 0,
                    page: 1,
                    pageSize: 25,
                  }
                }
                scope={scope}
                isLoading={isLoading}
                onMutate={() => mutate()}
              />
            )}
          </TabsContent>

          {canSeeRecommendations && (
            <TabsContent value="recommendations" className="mt-4">
              <p className="mb-4 text-sm leading-6 text-muted-foreground">
                VEX datasets and other users of DevGuard assessed
                vulnerabilities that are found in your repository already.
                Recommendations reaching the confidence threshold of this
                repository are applied automatically, you can change it in the
                repository settings. All others are only applied once you accept
                them.
              </p>
              <div className="mb-4 flex flex-row gap-2">
                <Filter
                  options={recommendationFilterOptions}
                  onFilter={handleFilter}
                  onRemoveFilter={removeFilter}
                  onClearAllFilters={clearAllFilters}
                  search={{
                    onChange: handleSearch,
                    defaultValue: searchParams?.get("search") ?? "",
                    placeholder:
                      "Search recommendations by title, justification, or CVE ID...",
                  }}
                />
              </div>
              {recommendationsResponse?.data.length === 0 &&
              !isRecommendationsLoading ? (
                <EmptyParty
                  title="No recommendations yet."
                  description="Recommendations appear once other DevGuard users or VEX datasets have assessed vulnerabilities that also show up in this repository."
                />
              ) : (
                <VexRuleRecommendationsTable
                  recommendations={
                    recommendationsResponse ?? {
                      data: [],
                      total: 0,
                      page: 1,
                      pageSize: 25,
                    }
                  }
                  isLoading={isRecommendationsLoading}
                  onCreateRule={createRuleFromRecommendation}
                />
              )}
            </TabsContent>
          )}

          <TabsContent value="sources" className="mt-4">
            <VexSourcesBrowser
              scope={scope}
              sources={vexSources?.data ?? []}
              isSourcesLoading={isVexSourcesLoading}
              onSourcesChanged={refreshSources}
              onAddSource={() => setUploadDialogOpen(true)}
              showDatasets={canSeeRecommendations}
            />
          </TabsContent>
        </Tabs>
      </Section>

      <VexUploadModal
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
        onUpload={handleVexUpload}
        onSourceAdded={refreshSources}
      />
      <AddVexRuleDialog
        open={addRuleDialogOpen}
        onOpenChange={setAddRuleDialogOpen}
        scope={scope}
        onCreated={() => {
          mutate();
          mutateRecommendations();
        }}
        prefill={rulePrefill}
      />
      <VexExportDialog
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
      />
    </Page>
  );
};

export default VexRulesPage;
