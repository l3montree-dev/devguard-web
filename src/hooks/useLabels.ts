// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import useSWR from "swr";

import { fetcher } from "@/data-fetcher/fetcher";
import { useActiveAsset } from "@/hooks/useActiveAsset";
import { useActiveOrg } from "@/hooks/useActiveOrg";
import { useActiveProject } from "@/hooks/useActiveProject";
import type { ConfigScope } from "@/services/configFileService";
import { labelsUrl } from "@/services/labelService";
import type { Label } from "@/services/labelService";

export const useLabels = (scope: ConfigScope | null) =>
  useSWR<Label[]>(scope && labelsUrl(scope), fetcher);

export const useLabelSource = (scope: ConfigScope) => {
  const org = useActiveOrg();
  const project = useActiveProject();
  const asset = useActiveAsset();
  const projectID = scope.level === "organization" ? undefined : project.id;
  const assetID = scope.level === "asset" ? asset.id : undefined;

  return (label: Pick<Label, "projectID" | "assetID">): string | undefined => {
    if (label.assetID) return undefined;
    if (!label.projectID) return projectID ? org.name : undefined;
    if (label.projectID !== projectID) return "a parent group";
    return assetID ? project.name : undefined;
  };
};
