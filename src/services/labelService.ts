// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { browserClient, unwrap } from "@/services/apiClient";
import type { AssetVersionScope } from "@/hooks/useAssetVersionStats";
import type { ConfigScope } from "@/services/configFileService";
import type { components } from "@/types/api/generated";

export type LabelCreateRequest = components["schemas"]["dtos.LabelRequest"];
export type Label = components["schemas"]["dtos.Label"];

const labelsPath = {
  organization: "/organizations/{organization}/labels/",
  project: "/organizations/{organization}/projects/{projectSlug}/labels/",
  asset:
    "/organizations/{organization}/projects/{projectSlug}/assets/{assetSlug}/labels/",
} as const;

const labelPath = {
  organization: "/organizations/{organization}/labels/{labelID}/",
  project:
    "/organizations/{organization}/projects/{projectSlug}/labels/{labelID}/",
  asset:
    "/organizations/{organization}/projects/{projectSlug}/assets/{assetSlug}/labels/{labelID}/",
} as const;

const scopeParams = (scope: ConfigScope) => ({
  organization: scope.organization,
  projectSlug: scope.level === "organization" ? "" : scope.projectSlug,
  assetSlug: scope.level === "asset" ? scope.assetSlug : "",
});

export const labelsUrl = (scope: ConfigScope) => {
  const params = scopeParams(scope);
  return labelsPath[scope.level].replace(
    /\{(\w+)\}/g,
    (_, key: keyof typeof params) => params[key],
  );
};

export const createLabel = async (
  scope: ConfigScope,
  body: LabelCreateRequest,
) =>
  unwrap(
    await browserClient.POST(labelsPath[scope.level], {
      params: { path: scopeParams(scope) },
      body,
    }),
  );

export const updateLabel = async (
  scope: ConfigScope,
  body: LabelCreateRequest,
  labelID: string,
) =>
  unwrap(
    await browserClient.PUT(labelPath[scope.level], {
      params: { path: { ...scopeParams(scope), labelID } },
      body,
    }),
  );

export const deleteLabel = async (scope: ConfigScope, labelID: string) =>
  unwrap(
    await browserClient.DELETE(labelPath[scope.level], {
      params: { path: { ...scopeParams(scope), labelID } },
    }),
  );

export const attachLabelsToArtifact = async (
  scope: AssetVersionScope,
  artifactName: string,
  labelIDs: string[],
) =>
  unwrap(
    await browserClient.POST(
      "/organizations/{organization}/projects/{projectSlug}/assets/{assetSlug}/refs/{assetVersionSlug}/artifacts/{artifactName}/labels/attach/",
      {
        params: { path: { ...scope, artifactName } },
        body: { label: labelIDs },
      },
    ),
  );

export const detachLabelsFromArtifact = async (
  scope: AssetVersionScope,
  artifactName: string,
  labelIDs: string[],
) =>
  unwrap(
    await browserClient.POST(
      "/organizations/{organization}/projects/{projectSlug}/assets/{assetSlug}/refs/{assetVersionSlug}/artifacts/{artifactName}/labels/detach/",
      {
        params: { path: { ...scope, artifactName } },
        body: { label: labelIDs },
      },
    ),
  );

export const contactColor = "#64748b";

const CONTACT_PREFIX = "contact=";

export const isContactLabel = (label: Label) =>
  label.label.startsWith(CONTACT_PREFIX);

export const contactLabel = (name: string) => CONTACT_PREFIX + name;

export const contactName = (label: string) =>
  label.slice(CONTACT_PREFIX.length);
