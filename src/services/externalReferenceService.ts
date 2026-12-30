// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { browserClient, unwrap } from "@/services/apiClient";
import { scopeParams, type ConfigScope } from "@/services/configFileService";
import type { components } from "@/types/api/generated";

const externalReferencesPath = {
  organization: "/organizations/{organization}/external-references",
  project:
    "/organizations/{organization}/projects/{projectSlug}/external-references",
  asset:
    "/organizations/{organization}/projects/{projectSlug}/assets/{assetSlug}/external-references",
} as const;

export type CreateExternalReferenceRequest =
  components["schemas"]["dtos.CreateExternalReferenceRequest"];

export const createExternalReference = async (
  scope: ConfigScope,
  body: CreateExternalReferenceRequest,
) =>
  unwrap(
    await browserClient.POST(externalReferencesPath[scope.level], {
      params: { path: scopeParams(scope) },
      body,
    }),
  );

export const deleteExternalReference = async (
  scope: ConfigScope,
  url: string,
) =>
  unwrap(
    await browserClient.DELETE(`${externalReferencesPath[scope.level]}/{url}`, {
      params: { path: { ...scopeParams(scope), url } },
    }),
  );

export const syncExternalReferences = async (scope: ConfigScope) =>
  unwrap(
    await browserClient.POST(`${externalReferencesPath[scope.level]}/sync`, {
      params: { path: scopeParams(scope) },
    }),
  );
