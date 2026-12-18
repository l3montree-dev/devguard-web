// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { useState } from "react";
import { toast } from "@/lib/toast";
import {
  acceptVexRuleRecommendation,
  acceptVexRuleRecommendations,
  type AcceptVexRuleRecommendationsRequest,
} from "@/services/vexRuleService";
import {
  isStoredRecommendation,
  type VexRulePrefill,
  type VexRuleRecommendation,
} from "@/types/view/vexRules";
import useDecodedParams from "./useDecodedParams";

export default function useCreateRuleFromRecommendation(
  onRuleCreated: () => void,
) {
  const { organizationSlug, projectSlug, assetSlug } = useDecodedParams() as {
    organizationSlug: string;
    projectSlug: string;
    assetSlug: string;
  };
  const scope = { organization: organizationSlug, projectSlug, assetSlug };
  const [rulePrefill, setRulePrefill] = useState<VexRulePrefill>();
  const [addRuleDialogOpen, setAddRuleDialogOpen] = useState(false);

  const createRuleFromRecommendation = async (
    recommendation: VexRuleRecommendation,
  ) => {
    if (!isStoredRecommendation(recommendation)) {
      setRulePrefill({
        celExpression: recommendation.celExpression,
        justification: recommendation.justification,
        mechanicalJustification: recommendation.mechanicalJustification,
        title: recommendation.title,
      });
      setAddRuleDialogOpen(true);
      return;
    }

    try {
      await acceptVexRuleRecommendation(scope, recommendation.id);
    } catch (error) {
      toast.error("Failed to accept recommendation: " + String(error));
      return;
    }
    toast.success("VEX rule created from recommendation");
    onRuleCreated();
  };

  const acceptRecommendations = async (
    body: AcceptVexRuleRecommendationsRequest,
    query: URLSearchParams,
  ) => {
    try {
      const { createdRules } = await acceptVexRuleRecommendations(
        scope,
        body,
        query,
      );
      toast.success(
        `${createdRules} VEX ${createdRules === 1 ? "rule" : "rules"} created from the recommendations`,
      );
    } catch (error) {
      toast.error("Failed to accept the recommendations: " + String(error));
      return;
    }
    onRuleCreated();
  };

  return {
    rulePrefill,
    setRulePrefill,
    addRuleDialogOpen,
    setAddRuleDialogOpen,
    createRuleFromRecommendation,
    acceptRecommendations,
  };
}
