// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { useLabelList, type SearchSort } from "./useLabelStatistics";

const PAGE_SIZE = 10;

export interface AttentionScope {
  orgSlug: string;
  projectSlug?: string;
  assetSlug?: string;
  labels: string[];
  search?: string;
}

export const useAttentionList = <T>(
  { orgSlug, projectSlug, assetSlug, labels, search }: AttentionScope,
  path: string,
  page = 1,
  sort: SearchSort | null = null,
) =>
  useLabelList<T>(path, {
    organization: orgSlug,
    projectSlug,
    assetSlug,
    labels,
    search,
    page,
    pageSize: PAGE_SIZE,
    sort,
  });
