// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { AsyncButton } from "@/components/ui/button";
import {
  isStoredRecommendation,
  type VexRuleRecommendation,
} from "@/types/view/vexRules";
import type { FunctionComponent, ReactNode } from "react";
import { VexConfidenceBadge, VexDatasetBadge } from "./VexDatasetBadge";
import VexRuleResult from "./VexRuleResult";

interface Props {
  recommendation: VexRuleRecommendation;
  checkbox?: ReactNode;
  onCreateRule: (recommendation: VexRuleRecommendation) => Promise<void>;
}

const VexRuleRecommendationCells: FunctionComponent<Props> = ({
  recommendation,
  checkbox,
  onCreateRule,
}) => {
  const isStored = isStoredRecommendation(recommendation);
  return (
    <>
      <td className="max-w-[420px] px-4 py-3">
        <div className="flex items-start gap-3">
          {checkbox}
          <div className="min-w-0">
            {recommendation.type === "session" && (
              <span className="block text-xs text-muted-foreground">
                Created by your organization
              </span>
            )}
            {recommendation.type !== "session" && recommendation.source && (
              <span className="mb-1 flex flex-row flex-wrap items-center gap-1.5">
                <VexDatasetBadge dataset={recommendation.source} />
                <VexConfidenceBadge confidence={recommendation.confidence} />
              </span>
            )}
            <span className="block truncate font-medium">
              {recommendation.title}
            </span>
            {recommendation.justification && (
              <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                {recommendation.justification}
              </span>
            )}
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <VexRuleResult
          eventType={recommendation.eventType}
          mechanicalJustification={recommendation.mechanicalJustification}
        />
      </td>
      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
        <AsyncButton
          size="sm"
          variant="secondary"
          onClick={() => onCreateRule(recommendation)}
        >
          {isStored ? "Accept" : "Create rule"}
        </AsyncButton>
      </td>
    </>
  );
};

export default VexRuleRecommendationCells;
