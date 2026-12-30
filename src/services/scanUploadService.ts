// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { apiFetch, browserClient, unwrap } from "@/services/apiClient";
import { scopeParams, type ConfigScope } from "@/services/configFileService";

export interface ScanTarget {
  assetName: string;
  branchOrTagName: string;
  isTag: boolean;
  isDefault: boolean;
  artifactName: string;
  origin: string;
}

export interface AssetScope {
  organization: string;
  projectSlug: string;
  assetSlug: string;
}

// Multipart, so not the generated client: openapi-fetch would serialize the
// FormData and drop the boundary.
export const uploadSbomFile = (
  scope: AssetScope,
  target: ScanTarget,
  file: File,
) => {
  const body = new FormData();
  body.append("file", file);

  return apiFetch(
    `/organizations/${scope.organization}/projects/${scope.projectSlug}/assets/${scope.assetSlug}/sbom-file`,
    {
      method: "POST",
      body,
      headers: {
        "X-Asset-Name": target.assetName,
        "X-Asset-Ref": target.branchOrTagName,
        "X-Asset-Default-Branch": target.isDefault
          ? target.branchOrTagName
          : "",
        "X-Tag": target.isTag ? "1" : "0",
        "X-Artifact-Name": target.artifactName,
        "X-Origin": target.origin,
      },
    },
  );
};

const raw = {
  bodySerializer: (body: Record<string, never>) => body as unknown as string,
};

export const uploadSarif = async (target: ScanTarget, sarif: string) =>
  unwrap(
    await browserClient.POST("/sarif-scan", {
      ...raw,
      params: {
        header: {
          "X-Asset-Name": target.assetName,
          "X-Asset-Ref": target.branchOrTagName,
          "X-Asset-Default-Branch": target.isDefault
            ? target.branchOrTagName
            : "",
          "X-Tag": target.isTag ? "1" : "0",
          "X-Scanner": target.origin,
        },
      },
      body: sarif as never,
    }),
  );

const vexPath = {
  organization: "/organizations/{organization}/vex",
  project: "/organizations/{organization}/projects/{projectSlug}/vex",
  asset: "/vex",
} as const;

export const uploadVex = async (
  scope: ConfigScope,
  origin: string,
  vex: string,
) => {
  const path = scopeParams(scope);
  return unwrap(
    await browserClient.POST(vexPath[scope.level], {
      ...raw,
      params: {
        // /vex has no path parameters
        path: path as never,
        header: {
          "X-Asset-Name": `${path.organization}/${path.projectSlug}/${path.assetSlug}`,
          "X-Origin": origin,
        },
      },
      body: vex as never,
    }),
  );
};
