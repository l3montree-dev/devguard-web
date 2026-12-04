// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { useApiQuery } from "@/hooks/useApiQuery";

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
  const orgStatistics = useApiQuery(
    labels.length > 0 && !projectSlug
      ? "/organizations/{organization}/stats/label-statistics/"
      : null,
    { params: { path: { organization }, query } },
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
  );
  return projectSlug ? projectStatistics : orgStatistics;
};

export const useDependencyVulnSearch = (
  organization: string,
  projectSlug: string | undefined,
  search: string,
  labels: string[],
  pageSize: number,
) => {
  const query = { search, labels, page: 1, pageSize };
  const orgVulns = useApiQuery(
    search && !projectSlug
      ? "/organizations/{organization}/dependency-vulns/"
      : null,
    { params: { path: { organization }, query } },
  );
  const projectVulns = useApiQuery(
    search && projectSlug
      ? "/organizations/{organization}/projects/{projectSlug}/dependency-vulns/"
      : null,
    {
      params: {
        path: { organization, projectSlug: projectSlug ?? "" },
        query,
      },
    },
  );
  return projectSlug ? projectVulns : orgVulns;
};
