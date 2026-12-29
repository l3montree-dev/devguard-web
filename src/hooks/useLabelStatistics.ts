// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { fetcher } from "@/data-fetcher/fetcher";
import { useApiQuery } from "@/hooks/useApiQuery";
import type { Paged } from "@/types/view/pagination";
import useSWR from "swr";

export const useUsedLabels = (
  organization: string,
  projectSlug?: string,
  assetSlug?: string,
) => {
  const orgLabels = useApiQuery(
    projectSlug ? null : "/organizations/{organization}/stats/labels/",
    { params: { path: { organization } } },
  );
  const projectLabels = useApiQuery(
    projectSlug && !assetSlug
      ? "/organizations/{organization}/projects/{projectSlug}/stats/labels/"
      : null,
    { params: { path: { organization, projectSlug: projectSlug ?? "" } } },
  );
  const assetLabels = useApiQuery(
    projectSlug && assetSlug
      ? "/organizations/{organization}/projects/{projectSlug}/assets/{assetSlug}/stats/labels/"
      : null,
    {
      params: {
        path: {
          organization,
          projectSlug: projectSlug ?? "",
          assetSlug: assetSlug ?? "",
        },
      },
    },
  );
  if (assetSlug) return assetLabels;
  return projectSlug ? projectLabels : orgLabels;
};

export const useLabelStatistics = (
  organization: string,
  projectSlug: string | undefined,
  assetSlug: string | undefined,
  labels: string[],
  start: string,
  end: string,
) => {
  const query = { labels, start, end };
  const config = { keepPreviousData: true, revalidateOnFocus: false };
  const orgStatistics = useApiQuery(
    labels.length > 0 && !projectSlug
      ? "/organizations/{organization}/stats/label-statistics/"
      : null,
    { params: { path: { organization }, query } },
    config,
  );
  const projectStatistics = useApiQuery(
    labels.length > 0 && projectSlug && !assetSlug
      ? "/organizations/{organization}/projects/{projectSlug}/stats/label-statistics/"
      : null,
    {
      params: {
        path: { organization, projectSlug: projectSlug ?? "" },
        query,
      },
    },
    config,
  );
  const assetStatistics = useApiQuery(
    labels.length > 0 && projectSlug && assetSlug
      ? "/organizations/{organization}/projects/{projectSlug}/assets/{assetSlug}/stats/label-statistics/"
      : null,
    {
      params: {
        path: {
          organization,
          projectSlug: projectSlug ?? "",
          assetSlug: assetSlug ?? "",
        },
        query,
      },
    },
    config,
  );
  if (assetSlug) return assetStatistics;
  return projectSlug ? projectStatistics : orgStatistics;
};

export interface SearchSort {
  field: string;
  direction: "asc" | "desc";
}

export const nextSort = (
  sort: SearchSort | null,
  field: string,
): SearchSort | null => {
  if (sort?.field !== field) {
    return { field, direction: "asc" };
  }
  return sort.direction === "asc" ? { field, direction: "desc" } : null;
};

interface ListParams {
  organization: string;
  projectSlug?: string;
  assetSlug?: string;
  search?: string;
  labels: string[];
  page: number;
  pageSize: number;
  sort?: SearchSort | null;
  query?: Record<string, string>;
}

export const labelListUrl = (
  path: string,
  {
    organization,
    projectSlug,
    assetSlug,
    search,
    labels,
    page,
    pageSize,
    sort,
    query: extraQuery,
  }: ListParams,
) => {
  const query = new URLSearchParams({
    ...extraQuery,
    page: String(page),
    pageSize: String(pageSize),
  });
  if (search) {
    query.set("search", search);
  }
  labels.forEach((label) => query.append("labels", label));
  if (sort) {
    query.set(`sort[${sort.field}]`, sort.direction);
  }
  let scope = `/organizations/${organization}`;
  if (projectSlug) {
    scope += `/projects/${projectSlug}`;
    if (assetSlug) {
      scope += `/assets/${assetSlug}`;
    }
  }
  return `${scope}${path}?${query.toString()}`;
};

export const usePagedList = <T>(url: string) =>
  useSWR<Paged<T>>(url, fetcher, {
    keepPreviousData: true,
    revalidateOnFocus: false,
  });

export const useLabelList = <T>(path: string, params: ListParams) =>
  usePagedList<T>(labelListUrl(path, params));
