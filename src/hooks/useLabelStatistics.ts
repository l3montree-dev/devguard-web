// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { fetcher } from "@/data-fetcher/fetcher";
import { useApiQuery } from "@/hooks/useApiQuery";
import type { Paged } from "@/types/view/pagination";
import useSWR from "swr";

export const useUsedLabels = (organization: string, projectSlug?: string) => {
  const orgLabels = useApiQuery(
    projectSlug ? null : "/organizations/{organization}/stats/labels/",
    { params: { path: { organization } } },
  );
  const projectLabels = useApiQuery(
    projectSlug
      ? "/organizations/{organization}/projects/{projectSlug}/stats/labels/"
      : null,
    { params: { path: { organization, projectSlug: projectSlug ?? "" } } },
  );
  return projectSlug ? projectLabels : orgLabels;
};

export const useLabelStatistics = (
  organization: string,
  projectSlug: string | undefined,
  labels: string[],
  start: string,
  end: string,
) => {
  const query = { labels, start, end };
  const config = { keepPreviousData: true };
  const orgStatistics = useApiQuery(
    labels.length > 0 && !projectSlug
      ? "/organizations/{organization}/stats/label-statistics/"
      : null,
    { params: { path: { organization }, query } },
    config,
  );
  const projectStatistics = useApiQuery(
    labels.length > 0 && projectSlug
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
  return projectSlug ? projectStatistics : orgStatistics;
};

export interface SearchSort {
  field: string;
  direction: "asc" | "desc";
}

interface SearchParams {
  organization: string;
  projectSlug?: string;
  search: string;
  labels: string[];
  page: number;
  pageSize: number;
  sort: SearchSort | null;
}

const searchUrl = (
  path: string,
  {
    organization,
    projectSlug,
    search,
    labels,
    page,
    pageSize,
    sort,
  }: SearchParams,
) => {
  if (!search) {
    return null;
  }
  const query = new URLSearchParams({
    search,
    page: String(page),
    pageSize: String(pageSize),
  });
  labels.forEach((label) => query.append("labels", label));
  if (sort) {
    query.set(`sort[${sort.field}]`, sort.direction);
  }
  const scope = projectSlug
    ? `/organizations/${organization}/projects/${projectSlug}`
    : `/organizations/${organization}`;
  return `${scope}${path}?${query.toString()}`;
};

export const useImpactSearch = <T>(path: string, params: SearchParams) =>
  useSWR<Paged<T>>(searchUrl(path, params), fetcher, {
    keepPreviousData: true,
  });
