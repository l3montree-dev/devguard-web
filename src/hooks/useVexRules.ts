// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import useSWR, { useSWRConfig } from "swr";

import { fetcher } from "@/data-fetcher/fetcher";
import type { AssetScope } from "@/services/vexRuleService";
import type { ExternalReference } from "@/types/dto";
import type { Paged } from "@/types/view/pagination";
import type {
  VexDataset,
  VexRulePackage,
  VexRulesByVulnerability,
  VexRuleSource,
} from "@/types/view/vexRules";

const vexRulesPath = (scope: AssetScope) =>
  `/organizations/${scope.organization}/projects/${scope.projectSlug}/assets/${scope.assetSlug}/vex-rules`;

export const vexRulePackagesPath = (scope: AssetScope) =>
  `${vexRulesPath(scope)}/packages/`;

export const vexRuleRecommendationPackagesPath = (scope: AssetScope) =>
  `${vexRulesPath(scope)}/recommendations/packages/`;

export const vexDatasetPackagesPath = (scope: AssetScope, dataset: string) =>
  `${vexRulesPath(scope)}/datasets/${encodeURIComponent(dataset)}/packages/`;

// The rules of an expanded package are fetched below the same path, mutate
// revalidates them too.
export const useVexRulePackages = (
  path: string | null,
  query: URLSearchParams,
) => {
  const { mutate } = useSWRConfig();
  const { data, error, isLoading } = useSWR<Paged<VexRulePackage>>(
    path && `${path}?${query.toString()}`,
    fetcher,
  );
  return {
    data,
    error,
    isLoading,
    mutate: () =>
      mutate(
        (key) => typeof key === "string" && !!path && key.startsWith(path),
      ),
  };
};

export const useVexRulePackageVulns = <T>(
  path: string,
  query: URLSearchParams,
  packageName: string,
  page: number,
) => {
  const vulnsQuery = new URLSearchParams(query);
  vulnsQuery.set("package", packageName);
  vulnsQuery.set("page", String(page));
  vulnsQuery.set("pageSize", "10");
  return useSWR<Paged<VexRulesByVulnerability<T>>>(
    `${path}vulns/?${vulnsQuery.toString()}`,
    fetcher,
  );
};

// Not on the generated client: the sources list takes dynamic
// filterQuery keys. Type "unknown" references are already excluded by the API.
export const useVexSources = (scope: AssetScope, query: URLSearchParams) =>
  useSWR<Paged<ExternalReference>>(
    `/organizations/${scope.organization}/projects/${scope.projectSlug}/assets/${scope.assetSlug}/external-references/?${query.toString()}`,
    fetcher,
  );

export const useVexDatasets = (scope: AssetScope | null) =>
  useSWR<VexDataset[]>(
    scope
      ? `/organizations/${scope.organization}/projects/${scope.projectSlug}/assets/${scope.assetSlug}/vex-rules/datasets/`
      : null,
    fetcher,
  );

export const useVexRuleSources = (scope: AssetScope) =>
  useSWR<VexRuleSource[]>(
    `/organizations/${scope.organization}/projects/${scope.projectSlug}/assets/${scope.assetSlug}/vex-rules/sources/`,
    fetcher,
  );
