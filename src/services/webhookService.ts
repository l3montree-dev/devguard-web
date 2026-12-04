// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { browserClient, unwrap } from "@/services/apiClient";
import type { components } from "@/types/api/generated";

export type WebhookScope =
  | { level: "organization"; organization: string }
  | { level: "project"; organization: string; projectSlug: string }
  | {
      level: "asset";
      organization: string;
      projectSlug: string;
      assetSlug: string;
    };

export type WebhookSaveRequest =
  components["schemas"]["dtos.WebhookCreateRequest"];
export type WebhookUpdateRequest =
  components["schemas"]["dtos.WebhookUpdateRequest"];
export type WebhookTestRequest =
  components["schemas"]["dtos.WebhookTestRequest"];

export const saveWebhook = async (
  scope: WebhookScope,
  body: WebhookSaveRequest,
) => {
  switch (scope.level) {
    case "organization":
      return unwrap(
        await browserClient.POST(
          "/organizations/{organization}/integrations/webhook/test-and-save",
          { params: { path: { organization: scope.organization } }, body },
        ),
      );
    case "project":
      return unwrap(
        await browserClient.POST(
          "/organizations/{organization}/projects/{projectSlug}/integrations/webhook/test-and-save",
          {
            params: {
              path: {
                organization: scope.organization,
                projectSlug: scope.projectSlug,
              },
            },
            body,
          },
        ),
      );
    case "asset":
      return unwrap(
        await browserClient.POST(
          "/organizations/{organization}/projects/{projectSlug}/assets/{assetSlug}/integrations/webhook/test-and-save",
          {
            params: {
              path: {
                organization: scope.organization,
                projectSlug: scope.projectSlug,
                assetSlug: scope.assetSlug,
              },
            },
            body,
          },
        ),
      );
  }
};

export const updateWebhook = async (
  scope: WebhookScope,
  id: string,
  body: WebhookUpdateRequest,
) => {
  switch (scope.level) {
    case "organization":
      return unwrap(
        await browserClient.PUT(
          "/organizations/{organization}/integrations/webhook/{id}",
          { params: { path: { organization: scope.organization, id } }, body },
        ),
      );
    case "project":
      return unwrap(
        await browserClient.PUT(
          "/organizations/{organization}/projects/{projectSlug}/integrations/webhook/{id}",
          {
            params: {
              path: {
                organization: scope.organization,
                projectSlug: scope.projectSlug,
                id,
              },
            },
            body,
          },
        ),
      );
    case "asset":
      return unwrap(
        await browserClient.PUT(
          "/organizations/{organization}/projects/{projectSlug}/assets/{assetSlug}/integrations/webhook/{id}",
          {
            params: {
              path: {
                organization: scope.organization,
                projectSlug: scope.projectSlug,
                assetSlug: scope.assetSlug,
                id,
              },
            },
            body,
          },
        ),
      );
  }
};

export const deleteWebhook = async (scope: WebhookScope, id: string) => {
  switch (scope.level) {
    case "organization":
      return unwrap(
        await browserClient.DELETE(
          "/organizations/{organization}/integrations/webhook/{id}",
          { params: { path: { organization: scope.organization, id } } },
        ),
      );
    case "project":
      return unwrap(
        await browserClient.DELETE(
          "/organizations/{organization}/projects/{projectSlug}/integrations/webhook/{id}",
          {
            params: {
              path: {
                organization: scope.organization,
                projectSlug: scope.projectSlug,
                id,
              },
            },
          },
        ),
      );
    case "asset":
      return unwrap(
        await browserClient.DELETE(
          "/organizations/{organization}/projects/{projectSlug}/assets/{assetSlug}/integrations/webhook/{id}",
          {
            params: {
              path: {
                organization: scope.organization,
                projectSlug: scope.projectSlug,
                assetSlug: scope.assetSlug,
                id,
              },
            },
          },
        ),
      );
  }
};

export const testWebhook = async (
  scope: WebhookScope,
  body: WebhookTestRequest,
) => {
  switch (scope.level) {
    case "organization":
      return unwrap(
        await browserClient.POST(
          "/organizations/{organization}/integrations/webhook/test",
          { params: { path: { organization: scope.organization } }, body },
        ),
      );
    case "project":
      return unwrap(
        await browserClient.POST(
          "/organizations/{organization}/projects/{projectSlug}/integrations/webhook/test",
          {
            params: {
              path: {
                organization: scope.organization,
                projectSlug: scope.projectSlug,
              },
            },
            body,
          },
        ),
      );
    case "asset":
      return unwrap(
        await browserClient.POST(
          "/organizations/{organization}/projects/{projectSlug}/assets/{assetSlug}/integrations/webhook/test",
          {
            params: {
              path: {
                organization: scope.organization,
                projectSlug: scope.projectSlug,
                assetSlug: scope.assetSlug,
              },
            },
            body,
          },
        ),
      );
  }
};
