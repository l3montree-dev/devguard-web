// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import AuthGuard from "@/components/AuthGuard";
import { AddTile, Tile, TileGrid } from "@/components/common/Tile";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useVexDatasets,
  useVexRulePackages,
  vexDatasetPackagesPath,
} from "@/hooks/useVexRules";
import { toast } from "@/lib/toast";
import {
  deleteExternalReference,
  syncExternalReferences,
} from "@/services/externalReferenceService";
import { useLabelSource } from "@/hooks/useLabels";
import type { ConfigScope } from "@/services/configFileService";
import { deleteUploadedVexDataset } from "@/services/vexRuleService";
import {
  isVexSourceType,
  type VexDataset,
  type VexRule,
  type VexRulePrefill,
  type VexRuleRecommendation,
  type VexSourceType,
} from "@/types/view/vexRules";
import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
import AddVexRuleDialog from "./AddVexRuleDialog";
import VexConfidenceHeader from "./VexConfidenceHeader";
import VexRuleRecommendationCard, {
  recommendedBy,
} from "./VexRuleRecommendationCard";
import RemoveVexSourceButton from "./RemoveVexSourceButton";
import { beautifyPurl } from "@/utils/common";
import { formatDate } from "@/utils/format";
import { FileUp, Link2, Loader2, RefreshCw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { FunctionComponent } from "react";
import {
  RecommendedByDialogTitle,
  VexConfidenceBadge,
  VexDatasetLegal,
  datasetLook,
} from "./VexDatasetBadge";
import VexRuleMatcher from "./VexRuleMatcher";
import VexRuleResult from "./VexRuleResult";
import VexRulesByPackageTable from "./VexRulesByPackageTable";

const SOURCE_TYPE_LABEL: Record<VexSourceType, string> = {
  cyclonedx: "CycloneDX VEX",
  csaf: "CSAF",
  openvex: "OpenVEX",
};

const PAGE_SIZE = "40";
const SEARCH_DEBOUNCE_MS = 300;

type BrowsedRule = VexRule & { confidence?: number | null };

// The recommendation card shows a dataset rule like the recommendation it
// would become for a matching vulnerability.
const asRecommendation = (
  rule: BrowsedRule,
  dataset: string,
): VexRuleRecommendation => ({
  title: rule.title,
  celExpression: rule.celExpression,
  justification: rule.justification,
  mechanicalJustification: rule.mechanicalJustification,
  eventType: rule.eventType,
  type: dataset.endsWith("crowdsourced-vexing") ? "crowdsourced" : "upstream",
  source: dataset,
  confidence: rule.confidence ?? 1,
  verifiedVotes: 0,
  totalVotes: 0,
  assetSignature: "",
  dependencyVulnSignature: "",
});

const pluralRules = (count: number) =>
  `${count.toLocaleString()} ${count === 1 ? "rule" : "rules"}`;

const hostnameOf = (url: string) => {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
};

const productsOf = ({ products, name }: VexDataset) => {
  const [product, ...more] = products ?? [];
  if (!product) return hostnameOf(name);
  const label = beautifyPurl(product);
  return more.length > 0 ? `${label} +${more.length} more` : label;
};

interface Props {
  scope: ConfigScope;
  onSourcesChanged: () => void | Promise<unknown>;
  onAddSource: () => void;
  // the dataset endpoints are not available for public requests
  showDatasets: boolean;
}

/**
 * Every source of VEX rules as a tile: upstream URLs, uploaded documents and
 * the datasets of the instance. Only a repository has rules of its own.
 * Selecting a tile lists its rules.
 */
const VexSourcesBrowser: FunctionComponent<Props> = ({
  scope,
  onSourcesChanged,
  onAddSource,
  showDatasets,
}) => {
  const { data: datasets, isLoading: isDatasetsLoading } = useVexDatasets(
    showDatasets ? scope : null,
  );

  const inheritedFrom = useLabelSource(scope);
  const parentOf = ({ projectId, assetId }: VexDataset) =>
    inheritedFrom({ projectID: projectId, assetID: assetId });
  const assetScope = scope.level === "asset" ? scope : undefined;

  const [selection, setSelection] = useState<string>();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [openRule, setOpenRule] = useState<BrowsedRule>();
  const [copyPrefill, setCopyPrefill] = useState<VexRulePrefill>();

  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  const urlSources = (datasets ?? []).filter((d) => d.kind === "url");
  const uploadedDocuments = (datasets ?? []).filter((d) => d.kind === "upload");
  const instanceDatasets = (datasets ?? []).filter(
    (d) => d.kind === "instance",
  );
  const query = useMemo(
    () =>
      new URLSearchParams({
        page: String(page),
        pageSize: PAGE_SIZE,
        search,
      }),
    [page, search],
  );

  const selected = datasets?.find((dataset) => dataset.id === selection);
  const packagesPath = selected
    ? vexDatasetPackagesPath(scope, selected.id)
    : null;
  const packages = useVexRulePackages(packagesPath, query);

  const select = (next: string) => {
    setSelection(next);
    setPage(1);
    setSearchInput("");
  };

  // The endpoint takes no source: it re-syncs all of them, hence one button.
  const handleSyncAll = async () => {
    setIsSyncing(true);
    try {
      await syncExternalReferences(scope);
      toast.success("Syncing all upstream VEX sources");
      onSourcesChanged();
    } catch {
      toast.error("Failed to trigger sync");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleRemove = async (
    source: VexDataset,
    remove: () => Promise<unknown>,
  ) => {
    try {
      await remove();
    } catch {
      toast.error("Failed to remove VEX source");
      return;
    }
    toast.success(`Removed ${source.name}`);
    if (selection === source.id) {
      setSelection(undefined);
    }
    await onSourcesChanged();
  };

  const selectedTitle =
    selected &&
    (selected.kind === "instance"
      ? datasetLook(selected.name).label
      : productsOf(selected));

  return (
    <div className="flex flex-col gap-8">
      <section>
        <div className="mb-3 flex flex-row items-end justify-between gap-4">
          <div>
            <h3 className="font-semibold">VEX sources</h3>
            <p className="text-sm text-muted-foreground">
              Upstream URLs, usually provided by your suppliers, uploaded VEX
              documents
              {!assetScope && ", both inherited by every repository below,"} and
              the datasets DevGuard syncs from the VEX exchange. All of them are
              datasets: their rules apply once they reach the confidence
              threshold of {assetScope ? "this" : "a"} repository, below it or
              without a threshold they show up as recommendations. A statement
              without confidence, as in most VEX documents, applies whenever a
              threshold is set. An applied rule stays, even if its source
              changes or no longer lists it.
            </p>
          </div>
          {urlSources.some((source) => !parentOf(source)) && (
            <AuthGuard require="member">
              <Button
                variant="secondary"
                size="sm"
                data-testid="vex-sources-sync-all-button"
                disabled={isSyncing}
                onClick={handleSyncAll}
              >
                {isSyncing ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="mr-2 h-4 w-4" />
                )}
                Sync all sources
              </Button>
            </AuthGuard>
          )}
        </div>
        {isDatasetsLoading ? (
          <TileGrid>
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-36 w-full" />
            ))}
          </TileGrid>
        ) : (
          <TileGrid>
            {urlSources.map((source) => {
              const parent = parentOf(source);
              return (
                <Tile
                  data-testid="vex-source-tile"
                  key={source.id}
                  icon={<Link2 className="h-4 w-4" />}
                  title={productsOf(source)}
                  subtitle={`URL · ${pluralRules(source.ruleCount)}`}
                  description={
                    <span className="break-all font-mono">{source.name}</span>
                  }
                  selected={selection === source.id}
                  onSelect={() => select(source.id)}
                  action={
                    !parent && (
                      <RemoveVexSourceButton
                        name={source.name}
                        description="The URL is no longer synced. Rules repositories already applied from it stay."
                        onRemove={() =>
                          handleRemove(source, () =>
                            deleteExternalReference(scope, source.name),
                          )
                        }
                      />
                    )
                  }
                  footer={
                    <>
                      <div className="flex flex-row flex-wrap items-center justify-between gap-2">
                        {parent && (
                          <Badge variant="secondary">
                            Inherited from {parent}
                          </Badge>
                        )}
                        {source.type && isVexSourceType(source.type) && (
                          <Badge variant="secondary">
                            {SOURCE_TYPE_LABEL[source.type]}
                          </Badge>
                        )}
                        {source.appliedRuleCount > 0 && (
                          <Badge variant="success">
                            {source.appliedRuleCount.toLocaleString()} applied
                            here
                          </Badge>
                        )}
                      </div>
                      {source.error && (
                        <span className="text-destructive">
                          Sync failed: {source.error}
                        </span>
                      )}
                    </>
                  }
                />
              );
            })}
            {uploadedDocuments.map((upload) => {
              const parent = parentOf(upload);
              return (
                <Tile
                  data-testid="vex-source-tile"
                  key={upload.id}
                  icon={<FileUp className="h-4 w-4" />}
                  title={productsOf(upload)}
                  subtitle={`Uploaded file · ${pluralRules(upload.ruleCount)}`}
                  description={
                    <span className="break-all font-mono">{upload.name}</span>
                  }
                  selected={selection === upload.id}
                  onSelect={() => select(upload.id)}
                  action={
                    !parent && (
                      <RemoveVexSourceButton
                        name={upload.name}
                        description="Its rules are no longer recommended. Rules repositories already applied from this document stay."
                        onRemove={() =>
                          handleRemove(upload, () =>
                            deleteUploadedVexDataset(scope, upload.id),
                          )
                        }
                      />
                    )
                  }
                  footer={
                    <div className="flex flex-row flex-wrap items-center justify-between gap-2">
                      {parent && (
                        <Badge variant="secondary">
                          Inherited from {parent}
                        </Badge>
                      )}
                      {upload.updatedAt && (
                        <span>Uploaded {formatDate(upload.updatedAt)}</span>
                      )}
                      {upload.appliedRuleCount > 0 && (
                        <Badge variant="success">
                          {upload.appliedRuleCount.toLocaleString()} applied
                          here
                        </Badge>
                      )}
                    </div>
                  }
                />
              );
            })}
            {instanceDatasets.map((dataset) => {
              const {
                label,
                description,
                icon: Icon,
                legal,
              } = datasetLook(dataset.name);
              return (
                <Tile
                  data-testid="vex-source-tile"
                  key={dataset.id}
                  icon={<Icon className="h-5 w-5" />}
                  title={label}
                  subtitle={`Dataset · ${pluralRules(dataset.ruleCount)}`}
                  description={description}
                  selected={selection === dataset.id}
                  onSelect={() => select(dataset.id)}
                  footer={
                    <>
                      <div className="flex flex-row flex-wrap items-center justify-between gap-2">
                        {dataset.updatedAt && (
                          <span>Updated {formatDate(dataset.updatedAt)}</span>
                        )}
                        {dataset.appliedRuleCount > 0 && (
                          <Badge variant="success">
                            {dataset.appliedRuleCount.toLocaleString()} applied
                            here
                          </Badge>
                        )}
                      </div>
                      {legal && <VexDatasetLegal legal={legal} />}
                    </>
                  }
                />
              );
            })}
            <AuthGuard require="member">
              <AddTile
                label="Add a VEX file or URL"
                data-testid="vex-sources-add-button"
                onClick={onAddSource}
              />
            </AuthGuard>
          </TileGrid>
        )}
        {!!instanceDatasets.length && (
          <p className="mt-3 text-xs text-muted-foreground">
            Names and logos of datasets are trademarks of their respective
            owners. Their use identifies the source of the data and does not
            imply endorsement. The data is provided as is, without warranty.
          </p>
        )}
      </section>

      <Dialog
        open={openRule !== undefined}
        onOpenChange={(open) => !open && setOpenRule(undefined)}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <RecommendedByDialogTitle
              title={
                openRule && selected
                  ? recommendedBy(asRecommendation(openRule, selected.name))
                  : "VEX rule"
              }
              source={selected?.name}
            />
          </DialogHeader>
          {openRule && selected && (
            <VexRuleRecommendationCard
              recommendation={asRecommendation(openRule, selected.name)}
              showRecommender={false}
              actionLabel="Apply to this repository"
              footnote={
                assetScope
                  ? "Applying creates a rule of this repository, even if it handles none of its vulnerabilities yet."
                  : "The rule applies to a repository once it reaches its confidence threshold."
              }
              onCreateRule={
                assetScope &&
                (async () => {
                  setCopyPrefill({
                    title: openRule.title,
                    celExpression: openRule.celExpression,
                    justification: openRule.justification,
                    mechanicalJustification:
                      openRule.mechanicalJustification || undefined,
                  });
                  setOpenRule(undefined);
                })
              }
            />
          )}
        </DialogContent>
      </Dialog>

      {assetScope && (
        <AddVexRuleDialog
          open={copyPrefill !== undefined}
          onOpenChange={(open) => !open && setCopyPrefill(undefined)}
          scope={assetScope}
          prefill={copyPrefill}
          onCreated={onSourcesChanged}
        />
      )}

      {selected && (
        <section>
          <h3 className="mb-3 truncate font-semibold" title={selectedTitle}>
            Rules of {selectedTitle}
          </h3>
          <Input
            className="mb-4"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search rules by vulnerability or package..."
          />
          <VexRulesByPackageTable<BrowsedRule>
            packages={packages.data}
            path={packagesPath ?? ""}
            query={query}
            columns={[
              { header: "Package" },
              { header: "Result", className: "w-56" },
              { header: <VexConfidenceHeader />, className: "w-36" },
            ]}
            isLoading={packages.isLoading}
            ruleKey={(rule) => rule.id}
            onOpenRule={setOpenRule}
            onPageChange={setPage}
            renderRule={(rule) => (
              <>
                <td className="px-4 py-3">
                  <VexRuleMatcher celExpression={rule.celExpression} />
                </td>
                <td className="px-4 py-3">
                  <VexRuleResult
                    eventType={rule.eventType}
                    mechanicalJustification={rule.mechanicalJustification}
                  />
                </td>
                <td className="px-4 py-3">
                  <VexConfidenceBadge confidence={rule.confidence ?? 1} />
                </td>
              </>
            )}
          />
          {packages.data?.data.length === 0 && !packages.isLoading && (
            <p className="mt-4 text-sm text-muted-foreground">
              No rules match your search.
            </p>
          )}
        </section>
      )}
    </div>
  );
};

export default VexSourcesBrowser;
