// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import AuthGuard from "@/components/AuthGuard";
import { AddTile, Tile, TileGrid } from "@/components/common/Tile";
import DependencyPath from "@/components/common/DependencyPath";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useVexDatasets,
  useVexRuleSources,
  useVexRulePackages,
  vexDatasetPackagesPath,
  vexRulePackagesPath,
} from "@/hooks/useVexRules";
import { toast } from "@/lib/toast";
import {
  deleteExternalReference,
  syncExternalReferences,
} from "@/services/externalReferenceService";
import {
  deleteUploadedVexDataset,
  type AssetScope,
} from "@/services/vexRuleService";
import {
  isVexSourceType,
  type VexDataset,
  type VexRule,
  type VexRulePrefill,
  type VexRuleRecommendation,
  type VexSourceType,
} from "@/types/view/vexRules";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import AddVexRuleDialog from "./AddVexRuleDialog";
import VexConfidenceHeader from "./VexConfidenceHeader";
import VexRuleCard from "./VexRuleCard";
import VexRuleRecommendationCard from "./VexRuleRecommendationCard";
import { beautifyPurl } from "@/utils/common";
import { formatDate } from "@/utils/format";
import { FileUp, Link2, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { FunctionComponent } from "react";
import {
  VexConfidenceBadge,
  VexDatasetLegal,
  datasetLook,
} from "./VexDatasetBadge";
import VexRuleResult from "./VexRuleResult";
import VexRulesByPackageTable from "./VexRulesByPackageTable";

const SOURCE_TYPE_LABEL: Record<VexSourceType, string> = {
  cyclonedx: "CycloneDX VEX",
  csaf: "CSAF",
  openvex: "OpenVEX",
};

// The source of documents uploaded before the file name was sent as origin.
const LEGACY_UPLOAD_SOURCE = "vex-upload";

const PAGE_SIZE = "10";
const SEARCH_DEBOUNCE_MS = 300;

type BrowsedRule = VexRule & { confidence?: number | null };

// An upstream URL and an uploaded document are sources of rules of this
// asset, a dataset has its own rules.
interface Selection {
  kind: "applied" | "dataset";
  id: string;
}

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
  scope: AssetScope;
  onSourcesChanged: () => void;
  onAddSource: () => void;
  // the dataset endpoints are not available for public requests
  showDatasets: boolean;
}

/**
 * Every source of VEX rules as a tile: upstream URLs and uploaded documents,
 * whose rules apply to this repository, and the datasets, whose rules are only
 * recommended. Selecting a tile lists its rules.
 */
const VexSourcesBrowser: FunctionComponent<Props> = ({
  scope,
  onSourcesChanged,
  onAddSource,
  showDatasets,
}) => {
  const { data: ruleSources, isLoading: isRuleSourcesLoading } =
    useVexRuleSources(scope);
  const { data: datasets, isLoading: isDatasetsLoading } = useVexDatasets(
    showDatasets ? scope : null,
  );

  const [selection, setSelection] = useState<Selection>();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [deletingUrl, setDeletingUrl] = useState<string | null>(null);
  const [openRule, setOpenRule] = useState<BrowsedRule>();
  const [copyPrefill, setCopyPrefill] = useState<VexRulePrefill>();

  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  const datasetNames = new Set((datasets ?? []).map((d) => d.name));
  const urlSources = (datasets ?? []).filter((d) => d.kind === "url");
  const uploadedDocuments = (datasets ?? []).filter((d) => d.kind === "upload");
  const instanceDatasets = (datasets ?? []).filter(
    (d) => d.kind === "instance",
  );
  // Rules of documents uploaded before uploads became datasets, and all rules
  // without dataset access, are only known as rules of this asset.
  const legacyUploads = (ruleSources ?? []).filter(
    (source) => !source.recommended && !datasetNames.has(source.vexSource),
  );
  const appliedByDataset = new Map(
    (ruleSources ?? [])
      .filter((source) => source.recommended)
      .map((source) => [source.vexSource, source.ruleCount]),
  );

  const appliedQuery = useMemo(() => {
    const query = new URLSearchParams({
      page: String(page),
      pageSize: PAGE_SIZE,
      search,
    });
    if (selection?.kind === "applied") {
      query.set("filterQuery[vex_source][is]", selection.id);
    }
    return query;
  }, [page, search, selection]);

  const packagesPath = !selection
    ? null
    : selection.kind === "dataset"
      ? vexDatasetPackagesPath(scope, selection.id)
      : vexRulePackagesPath(scope);
  const packages = useVexRulePackages(packagesPath, appliedQuery);

  const select = (next: Selection) => {
    setSelection(next);
    setPage(1);
    setSearchInput("");
  };
  const isSelected = (next: Selection) =>
    selection?.kind === next.kind && selection.id === next.id;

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

  const handleDelete = async (url: string, isUpload = false) => {
    setDeletingUrl(url);
    try {
      if (isUpload) {
        await deleteUploadedVexDataset(scope, url);
      } else {
        await deleteExternalReference(scope, url);
      }
      toast.success(`Removed ${url}`);
      if (selection?.id === url) {
        setSelection(undefined);
      }
      onSourcesChanged();
    } catch {
      toast.error("Failed to remove VEX source");
    } finally {
      setDeletingUrl(null);
    }
  };

  const selectedSource = [...urlSources, ...uploadedDocuments].find(
    (source) => source.name === selection?.id,
  );
  const selectedTitle = selectedSource
    ? productsOf(selectedSource)
    : selection?.kind === "dataset"
      ? instanceDatasets.some((d) => d.name === selection.id)
        ? datasetLook(selection.id).label
        : selection.id
      : selection?.id === LEGACY_UPLOAD_SOURCE
        ? "Uploaded VEX files"
        : selection?.id;

  return (
    <div className="flex flex-col gap-8">
      <section>
        <div className="mb-3 flex flex-row items-end justify-between gap-4">
          <div>
            <h3 className="font-semibold">VEX sources</h3>
            <p className="text-sm text-muted-foreground">
              Upstream URLs, usually provided by your suppliers, uploaded VEX
              documents and the datasets DevGuard syncs from the VEX exchange.
              All of them are datasets: their rules apply once they reach the
              confidence threshold of this repository, below it or without a
              threshold they show up as recommendations. A statement without
              confidence, as in most VEX documents, applies whenever a threshold
              is set. A rule is removed once its source no longer lists it.
            </p>
          </div>
          {urlSources.length > 0 && (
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
        {isDatasetsLoading || isRuleSourcesLoading ? (
          <TileGrid>
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-36 w-full" />
            ))}
          </TileGrid>
        ) : (
          <TileGrid>
            {urlSources.map((source) => {
              const next: Selection = { kind: "dataset", id: source.name };
              const applied = appliedByDataset.get(source.name);
              return (
                <Tile
                  data-testid="vex-source-tile"
                  key={source.name}
                  icon={<Link2 className="h-4 w-4" />}
                  title={productsOf(source)}
                  subtitle={`URL · ${pluralRules(source.ruleCount)}`}
                  description={
                    <span className="break-all font-mono">{source.name}</span>
                  }
                  selected={isSelected(next)}
                  onSelect={() => select(next)}
                  action={
                    <AuthGuard require="member">
                      <Button
                        variant="ghost"
                        size="sm"
                        data-testid="vex-source-remove-button"
                        aria-label={`Remove ${source.name}`}
                        disabled={deletingUrl === source.name}
                        onClick={() => handleDelete(source.name)}
                      >
                        {deletingUrl === source.name ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4 text-destructive" />
                        )}
                      </Button>
                    </AuthGuard>
                  }
                  footer={
                    <>
                      <div className="flex flex-row flex-wrap items-center justify-between gap-2">
                        {source.type && isVexSourceType(source.type) && (
                          <Badge variant="secondary">
                            {SOURCE_TYPE_LABEL[source.type]}
                          </Badge>
                        )}
                        {!!applied && (
                          <Badge variant="success">
                            {applied.toLocaleString()} applied here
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
              const next: Selection = { kind: "dataset", id: upload.name };
              const applied = appliedByDataset.get(upload.name);
              return (
                <Tile
                  data-testid="vex-source-tile"
                  key={upload.name}
                  icon={<FileUp className="h-4 w-4" />}
                  title={productsOf(upload)}
                  subtitle={`Uploaded file · ${pluralRules(upload.ruleCount)}`}
                  description={
                    <span className="break-all font-mono">{upload.name}</span>
                  }
                  selected={isSelected(next)}
                  onSelect={() => select(next)}
                  action={
                    <AuthGuard require="member">
                      <Button
                        variant="ghost"
                        size="sm"
                        data-testid="vex-source-remove-button"
                        aria-label={`Remove ${upload.name}`}
                        disabled={deletingUrl === upload.name}
                        onClick={() => handleDelete(upload.name, true)}
                      >
                        {deletingUrl === upload.name ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4 text-destructive" />
                        )}
                      </Button>
                    </AuthGuard>
                  }
                  footer={
                    <div className="flex flex-row flex-wrap items-center justify-between gap-2">
                      {upload.updatedAt && (
                        <span>Uploaded {formatDate(upload.updatedAt)}</span>
                      )}
                      {!!applied && (
                        <Badge variant="success">
                          {applied.toLocaleString()} applied here
                        </Badge>
                      )}
                    </div>
                  }
                />
              );
            })}
            {legacyUploads.map((upload) => {
              const next: Selection = {
                kind: "applied",
                id: upload.vexSource,
              };
              return (
                <Tile
                  data-testid="vex-source-tile"
                  key={upload.vexSource}
                  icon={<FileUp className="h-4 w-4" />}
                  title={
                    upload.vexSource === LEGACY_UPLOAD_SOURCE
                      ? "Uploaded VEX files"
                      : upload.vexSource
                  }
                  subtitle={`Uploaded file · ${pluralRules(upload.ruleCount)}`}
                  description={
                    upload.vexSource === LEGACY_UPLOAD_SOURCE
                      ? "Rules of VEX documents uploaded before their file names were kept."
                      : "Rules of an uploaded VEX document."
                  }
                  selected={isSelected(next)}
                  onSelect={() => select(next)}
                  footer={<span>Uploaded {formatDate(upload.updatedAt)}</span>}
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
              const applied = appliedByDataset.get(dataset.name);
              const next: Selection = {
                kind: "dataset",
                id: dataset.name,
              };
              return (
                <Tile
                  data-testid="vex-source-tile"
                  key={dataset.name}
                  icon={<Icon className="h-5 w-5" />}
                  title={label}
                  subtitle={`Dataset · ${pluralRules(dataset.ruleCount)}`}
                  description={description}
                  selected={isSelected(next)}
                  onSelect={() => select(next)}
                  footer={
                    <>
                      <div className="flex flex-row flex-wrap items-center justify-between gap-2">
                        {dataset.updatedAt && (
                          <span>Updated {formatDate(dataset.updatedAt)}</span>
                        )}
                        {!!applied && (
                          <Badge variant="success">
                            {applied.toLocaleString()} applied here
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
            <DialogTitle>VEX rule</DialogTitle>
          </DialogHeader>
          {openRule &&
            (selection?.kind === "dataset" ? (
              <VexRuleRecommendationCard
                recommendation={asRecommendation(openRule, selection.id)}
                actionLabel="Apply to this repository"
                footnote="Applying creates a rule of this repository, even if it handles none of its vulnerabilities yet."
                onCreateRule={async () => {
                  setCopyPrefill({
                    title: openRule.title,
                    celExpression: openRule.celExpression,
                    justification: openRule.justification,
                    mechanicalJustification:
                      openRule.mechanicalJustification || undefined,
                  });
                  setOpenRule(undefined);
                }}
              />
            ) : (
              <VexRuleCard
                vexRule={openRule}
                heading="VEX rule of this repository"
              />
            ))}
        </DialogContent>
      </Dialog>

      <AddVexRuleDialog
        open={copyPrefill !== undefined}
        onOpenChange={(open) => !open && setCopyPrefill(undefined)}
        scope={scope}
        prefill={copyPrefill}
        onCreated={onSourcesChanged}
      />

      {selection && (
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
            query={appliedQuery}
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
                  {rule.type === "pathPattern" ? (
                    <DependencyPath path={rule.pathPattern} collapsed />
                  ) : (
                    <code className="line-clamp-2 break-all text-xs">
                      {rule.celExpression}
                    </code>
                  )}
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
