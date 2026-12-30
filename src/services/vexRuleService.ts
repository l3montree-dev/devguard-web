// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { browserClient, unwrap } from "@/services/apiClient";
import type { components } from "@/types/api/generated";

export interface AssetScope {
  organization: string;
  projectSlug: string;
  assetSlug: string;
}

const VEX_RULES =
  "/organizations/{organization}/projects/{projectSlug}/assets/{assetSlug}/vex-rules" as const;

export type CreateVexRuleRequest =
  components["schemas"]["dtos.CreateVEXRuleRequest"];
export type TestVexRulesRequest =
  components["schemas"]["dtos.TestVEXRulesRequest"];
export type AcceptVexRuleRecommendationsRequest =
  components["schemas"]["dtos.AcceptVEXRuleRecommendationsRequest"];

export const createVexRule = async (
  scope: AssetScope,
  body: CreateVexRuleRequest,
) =>
  unwrap(
    await browserClient.POST(VEX_RULES, { params: { path: scope }, body }),
  );

export const deleteVexRule = async (scope: AssetScope, ruleId: string) =>
  unwrap(
    await browserClient.DELETE(`${VEX_RULES}/{ruleId}`, {
      params: { path: { ...scope, ruleId } },
    }),
  );

export const deleteUploadedVexDataset = async (
  scope: AssetScope,
  datasetID: string,
) =>
  unwrap(
    await browserClient.DELETE(`${VEX_RULES}/datasets/{datasetID}`, {
      params: { path: { ...scope, datasetID } },
    }),
  );

export const acceptVexRuleRecommendation = async (
  scope: AssetScope,
  recommendationId: string,
) =>
  unwrap(
    await browserClient.POST(
      `${VEX_RULES}/recommendations/{recommendationId}/accept`,
      { params: { path: { ...scope, recommendationId } } },
    ),
  );

export const acceptVexRuleRecommendations = async (
  scope: AssetScope,
  body: AcceptVexRuleRecommendationsRequest,
  query: URLSearchParams,
) =>
  unwrap(
    await browserClient.POST(`${VEX_RULES}/recommendations/accept`, {
      params: { path: scope },
      body,
      querySerializer: () => query.toString(),
    }),
  );

export const testVexRules = async (
  scope: AssetScope,
  body: TestVexRulesRequest,
) =>
  unwrap(
    await browserClient.POST(`${VEX_RULES}/test`, {
      params: { path: scope },
      body,
    }),
  );
