// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { AsyncButton } from "@/components/ui/button";
import {
  isStoredRecommendation,
  type VexRuleRecommendation,
} from "@/types/view/vexRules";
import type { FunctionComponent, ReactNode } from "react";
import { VexConfidenceBadge, VexDatasetBadge } from "./VexDatasetBadge";
import VexRuleMatcher from "./VexRuleMatcher";
import VexRuleResult from "./VexRuleResult";

interface Props {
  recommendation: VexRuleRecommendation;
  checkbox?: ReactNode;
  onCreateRule: (recommendation: VexRuleRecommendation) => Promise<void>;
}

const VexRuleRecommendationPathCells: FunctionComponent<Props> = ({
  recommendation,
  checkbox,
  onCreateRule,
}) => (
  <>
    <td className="px-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        {checkbox}
        <VexRuleMatcher celExpression={recommendation.celExpression} />
      </div>
    </td>
    <td className="px-4 py-3">
      {recommendation.source ? (
        <VexDatasetBadge dataset={recommendation.source} />
      ) : (
        <span className="text-xs text-muted-foreground">Your organization</span>
      )}
    </td>
    <td className="px-4 py-3">
      <VexRuleResult
        eventType={recommendation.eventType}
        mechanicalJustification={recommendation.mechanicalJustification}
      />
    </td>
    <td className="px-4 py-3">
      <VexConfidenceBadge confidence={recommendation.confidence} />
    </td>
    <td className="px-4 py-2" onClick={(e) => e.stopPropagation()}>
      <AsyncButton
        size="xs"
        variant="secondary"
        onClick={() => onCreateRule(recommendation)}
      >
        {isStoredRecommendation(recommendation) ? "Accept" : "Create rule"}
      </AsyncButton>
    </td>
  </>
);

export default VexRuleRecommendationPathCells;
