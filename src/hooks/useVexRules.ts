// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import useSWR, { useSWRConfig } from "swr";

import { fetcher } from "@/data-fetcher/fetcher";
import { scopeUrl, type ConfigScope } from "@/services/configFileService";
import { vexDatasetsPath, type AssetScope } from "@/services/vexRuleService";
import type { Group } from "@/types/view/group";
import type { Paged } from "@/types/view/pagination";
import type { VexDataset } from "@/types/view/vexRules";

const vexRulesPath = (scope: AssetScope) =>
  `/organizations/${scope.organization}/projects/${scope.projectSlug}/assets/${scope.assetSlug}/vex-rules`;

export const vexRulePackagesPath = (scope: AssetScope) =>
  `${vexRulesPath(scope)}/packages/`;

export const vexRuleRecommendationPackagesPath = (scope: AssetScope) =>
  `${vexRulesPath(scope)}/recommendations/packages/`;

export const vexDatasetPackagesPath = (scope: ConfigScope, datasetID: string) =>
  `${scopeUrl(vexDatasetsPath[scope.level], scope)}/${datasetID}/packages/`;

// The rules of an expanded package are fetched below the same path, mutate
// revalidates them too.
export const useVexRulePackages = (
  path: string | null,
  query: URLSearchParams,
) => {
  const { mutate } = useSWRConfig();
  const { data, error, isLoading } = useSWR<Paged<Group>>(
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

export const useVexDatasets = (scope: ConfigScope | null) =>
  useSWR<VexDataset[]>(
    scope && `${scopeUrl(vexDatasetsPath[scope.level], scope)}/`,
    fetcher,
  );
