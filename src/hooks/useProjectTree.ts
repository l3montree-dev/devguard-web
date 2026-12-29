// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  labelListUrl,
  usePagedList,
  type SearchSort,
} from "@/hooks/useLabelStatistics";

const CHILD_PAGE_SIZE = 10;

export interface ProjectTreeScope {
  orgSlug: string;
  projectSlug?: string;
  assetSlug?: string;
  labels: string[];
}

export interface AssetPath {
  projectSlug: string;
  assetSlug: string;
}

export interface ProjectTreeUrls {
  nodes: (page: number, parentId?: string) => string;
  refs: (asset: AssetPath, page: number) => string;
}

export const projectTreeUrls = (
  path: string,
  { orgSlug, projectSlug, assetSlug, labels }: ProjectTreeScope,
  {
    query,
    sort,
    pageSize = CHILD_PAGE_SIZE,
  }: {
    query?: Record<string, string>;
    sort?: SearchSort | null;
    pageSize?: number;
  } = {},
): ProjectTreeUrls => {
  const url = (
    urlPath: string,
    page: number,
    levelQuery?: Record<string, string>,
  ) =>
    labelListUrl(urlPath, {
      organization: orgSlug,
      projectSlug,
      assetSlug,
      labels,
      page,
      pageSize,
      sort,
      query: { ...query, ...levelQuery },
    });
  return {
    nodes: (page, parentId) =>
      url(`${path}tree/`, page, parentId ? { parentId } : undefined),
    refs: (asset, page) =>
      url(`${path}asset-versions/`, page, {
        asset: `${asset.projectSlug}/${asset.assetSlug}`,
      }),
  };
};

export const scopedAsset = ({
  projectSlug,
  assetSlug,
}: ProjectTreeScope): AssetPath | null =>
  projectSlug && assetSlug ? { projectSlug, assetSlug } : null;

export const useProjectTreeRoot = <T>(
  urls: ProjectTreeUrls,
  scope: ProjectTreeScope,
  page: number,
) => {
  const asset = scopedAsset(scope);
  return usePagedList<T>(asset ? urls.refs(asset, page) : urls.nodes(page));
};
