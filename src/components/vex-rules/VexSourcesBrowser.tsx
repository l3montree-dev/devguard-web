// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import AuthGuard from "@/components/AuthGuard";
import CustomPagination from "@/components/common/CustomPagination";
import { PathPattern } from "@/components/common/DependencyPath";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useVexDatasetRules,
  useVexDatasets,
  useVexRuleSources,
  useVexRules,
} from "@/hooks/useVexRules";
import { toast } from "@/lib/toast";
import {
  deleteExternalReference,
  syncExternalReferences,
} from "@/services/externalReferenceService";
import type { AssetScope } from "@/services/vexRuleService";
import type { Paged } from "@/types/view/pagination";
import type {
  VexRule,
  VexRulePrefill,
  VexRuleRecommendation,
  VexSource,
  VexSourceType,
} from "@/types/view/vexRules";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import AddVexRuleDialog from "./AddVexRuleDialog";
import VexRuleCard from "./VexRuleCard";
import VexRuleRecommendationCard from "./VexRuleRecommendationCard";
import { classNames } from "@/utils/common";
import { formatDate } from "@/utils/format";
import { FileUp, Link2, Loader2, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { FunctionComponent, ReactNode } from "react";
import {
  VexConfidenceBadge,
  VexDatasetLegal,
  datasetLook,
} from "./VexDatasetBadge";
import VexRuleResult from "./VexRuleResult";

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
type Selection =
  { kind: "applied"; vexSource: string } | { kind: "dataset"; dataset: string };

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

const RuleRow: FunctionComponent<{
  rule: BrowsedRule;
  striped: boolean;
  onOpen: () => void;
}> = ({ rule, striped, onOpen }) => (
  <tr
    data-testid="vex-source-rule-row"
    onClick={onOpen}
    className={classNames(
      "cursor-pointer border-b transition-colors last:border-0 hover:bg-muted/50",
      striped && "bg-card/50",
    )}
  >
    <td className="whitespace-nowrap p-4 font-medium">
      {rule.cveId || "Any vulnerability"}
    </td>
    <td className="p-4">
      {rule.type === "pathPattern" ? (
        <PathPattern pattern={rule.pathPattern} />
      ) : (
        <code className="line-clamp-2 break-all text-xs">
          {rule.celExpression}
        </code>
      )}
    </td>
    <td className="p-4">
      <VexRuleResult
        eventType={rule.eventType}
        mechanicalJustification={rule.mechanicalJustification}
      />
    </td>
    <td className="p-4">
      {typeof rule.confidence === "number" && (
        <VexConfidenceBadge confidence={rule.confidence} />
      )}
    </td>
  </tr>
);

const RulesTable: FunctionComponent<{
  rules?: Paged<BrowsedRule>;
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onOpenRule: (rule: BrowsedRule) => void;
}> = ({ rules, isLoading, onPageChange, onOpenRule }) => (
  <>
    <div className="overflow-x-auto">
      <div className="overflow-hidden rounded-lg border">
        <table className="w-full text-sm">
          <thead className="border-b bg-card text-foreground">
            <tr>
              <th className="whitespace-nowrap p-4 text-left font-medium">
                Vulnerability
              </th>
              <th className="p-4 text-left font-medium">Matches</th>
              <th className="p-4 text-left font-medium">Result</th>
              <th className="p-4 text-left font-medium">Confidence</th>
            </tr>
          </thead>
          <tbody className="text-foreground">
            {isLoading
              ? Array.from({ length: 5 }).map((_, row) => (
                  <tr key={row} className="border-b last:border-0">
                    {Array.from({ length: 4 }).map((_, cell) => (
                      <td key={cell} className="p-4">
                        <Skeleton className="h-4 w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              : rules?.data.map((rule, index) => (
                  <RuleRow
                    key={rule.id}
                    rule={rule}
                    striped={index % 2 !== 0}
                    onOpen={() => onOpenRule(rule)}
                  />
                ))}
          </tbody>
        </table>
      </div>
    </div>
    {rules && rules.data.length === 0 && !isLoading && (
      <p className="mt-4 text-sm text-muted-foreground">
        No rules match your search.
      </p>
    )}
    <div className="mt-4">
      {rules && <CustomPagination {...rules} onPageChange={onPageChange} />}
    </div>
  </>
);

const pluralRules = (count: number) =>
  `${count.toLocaleString()} ${count === 1 ? "rule" : "rules"}`;

const hostnameOf = (url: string) => {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
};

// Every source fills the same slots, so the tiles of a row line up: a header,
// a description of two lines and a footer pinned to the bottom.
const Tile: FunctionComponent<{
  icon: ReactNode;
  title: string;
  subtitle: string;
  description: ReactNode;
  footer: ReactNode;
  selected: boolean;
  onSelect: () => void;
  action?: ReactNode;
}> = ({
  icon,
  title,
  subtitle,
  description,
  footer,
  selected,
  onSelect,
  action,
}) => (
  <div
    role="button"
    tabIndex={0}
    data-testid="vex-source-tile"
    onClick={onSelect}
    onKeyDown={(e) => {
      if (e.key === "Enter" || e.key === " ") onSelect();
    }}
    className={classNames(
      "flex h-full cursor-pointer flex-col gap-3 rounded-lg border bg-card p-4 text-left hyphens-none transition-colors hover:bg-muted/50",
      selected && "border-primary",
    )}
  >
    <div className="flex flex-row items-center gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border bg-background text-foreground">
        {icon}
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <span title={title} className="truncate font-semibold leading-5">
          {title}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {subtitle}
        </span>
      </div>
      {action && (
        <div onClick={(e) => e.stopPropagation()} className="shrink-0">
          {action}
        </div>
      )}
    </div>
    <div className="line-clamp-2 min-h-8 text-xs leading-4 text-muted-foreground">
      {description}
    </div>
    <div className="mt-auto flex flex-col gap-2 border-t pt-3 text-xs text-muted-foreground">
      {footer}
    </div>
  </div>
);

const TileGrid: FunctionComponent<{ children: ReactNode }> = ({ children }) => (
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
    {children}
  </div>
);

interface Props {
  scope: AssetScope;
  // all upstream URLs of the asset, also those that have no rules yet
  sources: VexSource[];
  isSourcesLoading: boolean;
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
  sources,
  isSourcesLoading,
  onSourcesChanged,
  onAddSource,
  showDatasets,
}) => {
  const { data: ruleSources, isLoading: isRuleSourcesLoading } =
    useVexRuleSources(scope);
  const { data: datasets } = useVexDatasets(showDatasets ? scope : null);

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

  const sourceUrls = useMemo(
    () => new Set(sources.map((source) => source.url)),
    [sources],
  );
  // Rules without an upstream URL came from an uploaded document, rules
  // copied from a recommendation carry their dataset as source.
  const uploads = (ruleSources ?? []).filter(
    (source) => !source.recommended && !sourceUrls.has(source.vexSource),
  );
  const ruleCountBySource = new Map(
    (ruleSources ?? [])
      .filter((source) => !source.recommended)
      .map((source) => [source.vexSource, source.ruleCount]),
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
      query.set("filterQuery[vex_source][is]", selection.vexSource);
    }
    return query;
  }, [page, search, selection]);

  const appliedRules = useVexRules(
    selection?.kind === "applied" ? scope : null,
    appliedQuery,
  );
  const datasetRules = useVexDatasetRules(
    scope,
    selection?.kind === "dataset" ? selection.dataset : null,
    appliedQuery,
  );
  const rules = selection?.kind === "dataset" ? datasetRules : appliedRules;

  const select = (next: Selection) => {
    setSelection(next);
    setPage(1);
    setSearchInput("");
  };
  const isSelected = (next: Selection) =>
    selection?.kind === next.kind &&
    (next.kind === "applied"
      ? selection.kind === "applied" && selection.vexSource === next.vexSource
      : selection.kind === "dataset" && selection.dataset === next.dataset);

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

  const handleDelete = async (source: VexSource) => {
    setDeletingUrl(source.url);
    try {
      await deleteExternalReference(scope, source.url);
      toast.success(`Removed ${source.url}`);
      if (selection?.kind === "applied" && selection.vexSource === source.url) {
        setSelection(undefined);
      }
      onSourcesChanged();
    } catch {
      toast.error("Failed to remove VEX source");
    } finally {
      setDeletingUrl(null);
    }
  };

  const selectedTitle =
    selection?.kind === "dataset"
      ? datasetLook(selection.dataset).label
      : selection?.vexSource === LEGACY_UPLOAD_SOURCE
        ? "Uploaded VEX files"
        : selection?.vexSource;

  return (
    <div className="flex flex-col gap-8">
      <section>
        <div className="mb-3 flex flex-row items-end justify-between gap-4">
          <div>
            <h3 className="font-semibold">VEX sources</h3>
            <p className="text-sm text-muted-foreground">
              Upstream URLs, usually provided by your suppliers, uploaded VEX
              documents and the datasets DevGuard syncs from the VEX exchange.
              Rules of URLs and documents apply right away, unless paranoid mode
              is enabled. Rules of datasets apply once they reach the confidence
              threshold of this repository, below it they show up as
              recommendations.
            </p>
          </div>
          {sources.length > 0 && (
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
        {isSourcesLoading || isRuleSourcesLoading ? (
          <TileGrid>
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-36 w-full" />
            ))}
          </TileGrid>
        ) : (
          <TileGrid>
            {sources.map((source) => {
              const next: Selection = {
                kind: "applied",
                vexSource: source.url,
              };
              return (
                <Tile
                  key={source.url}
                  icon={<Link2 className="h-4 w-4" />}
                  title={hostnameOf(source.url)}
                  subtitle={`URL · ${pluralRules(ruleCountBySource.get(source.url) ?? source.vexRuleCount)}`}
                  description={
                    <span className="break-all font-mono">{source.url}</span>
                  }
                  selected={isSelected(next)}
                  onSelect={() => select(next)}
                  action={
                    <AuthGuard require="member">
                      <Button
                        variant="ghost"
                        size="sm"
                        data-testid="vex-source-remove-button"
                        aria-label={`Remove ${source.url}`}
                        disabled={deletingUrl === source.url}
                        onClick={() => handleDelete(source)}
                      >
                        {deletingUrl === source.url ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4 text-destructive" />
                        )}
                      </Button>
                    </AuthGuard>
                  }
                  footer={
                    <>
                      <div>
                        <Badge variant="secondary">
                          {SOURCE_TYPE_LABEL[source.type]}
                        </Badge>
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
            {uploads.map((upload) => {
              const next: Selection = {
                kind: "applied",
                vexSource: upload.vexSource,
              };
              return (
                <Tile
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
            {showDatasets &&
              datasets?.map((dataset) => {
                const {
                  label,
                  description,
                  icon: Icon,
                  legal,
                } = datasetLook(dataset.name);
                const applied = appliedByDataset.get(dataset.name);
                const next: Selection = {
                  kind: "dataset",
                  dataset: dataset.name,
                };
                return (
                  <Tile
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
                          <span>Updated {formatDate(dataset.updatedAt)}</span>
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
              <button
                type="button"
                data-testid="vex-sources-add-button"
                onClick={onAddSource}
                className="flex h-full min-h-36 flex-row items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-sm text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
              >
                <Plus className="h-4 w-4" />
                Add a VEX file or URL
              </button>
            </AuthGuard>
          </TileGrid>
        )}
        {showDatasets && !!datasets?.length && (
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
                recommendation={asRecommendation(openRule, selection.dataset)}
                actionLabel="Copy to this repository"
                footnote="Copying creates a rule of this repository, even if it handles none of its vulnerabilities yet."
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
            placeholder="Search rules by vulnerability..."
          />
          <RulesTable
            rules={rules.data as Paged<BrowsedRule> | undefined}
            isLoading={rules.isLoading}
            onPageChange={setPage}
            onOpenRule={setOpenRule}
          />
        </section>
      )}
    </div>
  );
};

export default VexSourcesBrowser;
