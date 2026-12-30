// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import CelCodeBlock from "@/components/common/CelCodeBlock";
import { AsyncButton } from "@/components/ui/button";
import { documentationLinks } from "@/const/documentationLinks";
import { Users } from "lucide-react";
import Markdown from "@/components/common/Markdown";
import Link from "next/link";
import type { FunctionComponent, ReactNode } from "react";
import {
  VexConfidenceBadge,
  VexDatasetBadge,
  VexDatasetLegal,
  datasetLook,
  recommendedByDataset,
} from "./VexDatasetBadge";
import MechanicalJustificationBadge from "./MechanicalJustificationBadge";
import VexRuleResult from "./VexRuleResult";
import type { VexRuleRecommendation } from "@/types/view/vexRules";

interface VexRuleRecommendationCardProps {
  recommendation: VexRuleRecommendation;
  // Accepts a stored recommendation, or hands a session one over to the create dialog.
  // Missing where there is no repository to create the rule in.
  onCreateRule?: () => Promise<void>;
  actionLabel?: string;
  footnote?: ReactNode;
  // Off inside a dialog whose title already names the recommender, which would
  // otherwise be repeated by the heading and the dataset badge.
  showRecommender?: boolean;
}

export const recommendedBy = (recommendation: VexRuleRecommendation) => {
  if (recommendation.type === "session") {
    return "Recommended by your organization";
  }
  if (recommendation.source) {
    return recommendedByDataset(recommendation.source);
  }
  return recommendation.type === "upstream"
    ? "Recommended by a VEX dataset"
    : "Recommended by other DevGuard users";
};

/**
 * A rule other organizations already apply to this vulnerability. Shaped like the
 * "handled by a VEX rule" card.
 */
const VexRuleRecommendationCard: FunctionComponent<
  VexRuleRecommendationCardProps
> = ({
  recommendation,
  onCreateRule,
  actionLabel,
  footnote,
  showRecommender = true,
}) => {
  const mechanical = recommendation.mechanicalJustification;
  const legal =
    recommendation.type !== "session" && recommendation.source
      ? datasetLook(recommendation.source).legal
      : undefined;

  return (
    <div
      data-testid="vex-rule-recommendation-card"
      className="flex flex-col gap-3"
    >
      {showRecommender && (
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-success-muted text-success">
            <Users className="h-4 w-4" />
          </span>
          <div className="flex flex-col">
            <span className="text-base font-medium text-muted-foreground">
              {recommendedBy(recommendation)}
            </span>
            <span className="text-base font-semibold">
              {recommendation.title || "VEX rule"}
            </span>
          </div>
        </div>
      )}
      <div className="flex flex-row flex-wrap items-center gap-1.5">
        {recommendation.type !== "session" && recommendation.source && (
          <>
            {showRecommender && (
              <VexDatasetBadge dataset={recommendation.source} />
            )}
            <VexConfidenceBadge confidence={recommendation.confidence} />
          </>
        )}
        <VexRuleResult eventType={recommendation.eventType} />
        {mechanical && (
          <MechanicalJustificationBadge justification={mechanical} />
        )}
      </div>

      {recommendation.justification && (
        <div className="mt-2 flex flex-col gap-2">
          <span className="text-sm font-semibold">Justification</span>
          <div className="border-l-2 border-primary pl-3 text-sm text-foreground">
            <Markdown>{recommendation.justification}</Markdown>
          </div>
        </div>
      )}

      {recommendation.celExpression && (
        <CelCodeBlock
          value={recommendation.celExpression}
          readOnly
          label="Recommended rule (CEL)"
        />
      )}

      <div className="mt-2 flex flex-row items-center justify-between gap-4 border-t pt-4 text-xs text-muted-foreground">
        <div className="flex flex-col gap-1">
          <span>
            {footnote ??
              "Nothing is applied until you accept it, unless it reaches the confidence threshold of this repository."}{" "}
            Read the{" "}
            <Link
              href={documentationLinks.vexRecommendationWhitepaper}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link hover:underline"
            >
              VEX sharing whitepaper
            </Link>
            .
          </span>
          {legal && <VexDatasetLegal legal={legal} />}
        </div>
        {onCreateRule && (
          <AsyncButton size="sm" className="shrink-0" onClick={onCreateRule}>
            {actionLabel ??
              (recommendation.id
                ? "Accept recommendation"
                : "Create VEX rule from recommendation")}
          </AsyncButton>
        )}
      </div>
    </div>
  );
};

export default VexRuleRecommendationCard;
