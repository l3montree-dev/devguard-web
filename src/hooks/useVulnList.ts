// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import useSWR, { useSWRConfig } from "swr";

import { fetcher } from "@/data-fetcher/fetcher";
import type { AssetVersionScope } from "@/hooks/useAssetVersionStats";
import type { Group } from "@/types/view/group";
import type { Paged } from "@/types/view/pagination";

// Not on the generated client: the lists take dynamic filterQuery[field][op]
// keys, which OpenAPI cannot express.
const useVulnPage = <T>(
  scope: AssetVersionScope,
  resource: string,
  query: URLSearchParams,
) =>
  useSWR<Paged<T>>(
    `/organizations/${scope.organization}/projects/${scope.projectSlug}/assets/${scope.assetSlug}/refs/${scope.assetVersionSlug}/${resource}/?${query.toString()}`,
    fetcher,
    { keepPreviousData: true },
  );

export const dependencyVulnPackagesPath = (scope: AssetVersionScope) =>
  `/organizations/${scope.organization}/projects/${scope.projectSlug}/assets/${scope.assetSlug}/refs/${scope.assetVersionSlug}/dependency-vulns/packages/`;

// The CVEs of an expanded package are fetched below the same path, mutate
// revalidates them too.
export const useDependencyVulnPackages = (
  scope: AssetVersionScope,
  query: URLSearchParams,
) => {
  const { mutate } = useSWRConfig();
  const path = dependencyVulnPackagesPath(scope);
  const { data, isLoading } = useSWR<Paged<Group>>(
    `${path}?${query.toString()}`,
    fetcher,
    { keepPreviousData: true },
  );
  return {
    data,
    isLoading,
    path,
    mutate: () =>
      mutate((key) => typeof key === "string" && key.startsWith(path)),
  };
};

export const useFirstPartyVulnList = <T>(
  scope: AssetVersionScope,
  query: URLSearchParams,
) => useVulnPage<T>(scope, "first-party-vulns", query);

export const useLicenseRiskList = <T>(
  scope: AssetVersionScope,
  query: URLSearchParams,
) => useVulnPage<T>(scope, "license-risks", query);
