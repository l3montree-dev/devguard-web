// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import CelCodeBlock from "@/components/common/CelCodeBlock";
import { AsyncButton } from "@/components/ui/button";
import { documentationLinks } from "@/const/documentationLinks";

import { removeUnderscores, vexOptionMessages } from "@/utils/view";
import { CheckCircleIcon } from "@heroicons/react/24/outline";
import { Users } from "lucide-react";
import Link from "next/link";
import type { FunctionComponent } from "react";
import { VexConfidenceBadge, VexDatasetBadge } from "./VexDatasetBadge";
import VexRuleResult from "./VexRuleResult";
import { Badge } from "../ui/badge";
import type { VexRuleRecommendation } from "@/types/view/vexRules";

const VERIFIED_CONFIDENCE = 1;

interface VexRuleRecommendationCardProps {
  recommendation: VexRuleRecommendation;
  // Accepts a stored recommendation, or hands a session one over to the create dialog.
  onCreateRule: () => Promise<void>;
}

/**
 * A rule other organizations already apply to this vulnerability. Shaped like the
 * "handled by a VEX rule" card.
 */
const VexRuleRecommendationCard: FunctionComponent<
  VexRuleRecommendationCardProps
> = ({ recommendation, onCreateRule }) => {
  const mechanical = recommendation.mechanicalJustification;

  return (
    <div data-testid="vex-rule-recommendation-card">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-success-muted text-success">
              <Users className="h-4 w-4" />
            </span>
            <div className="flex flex-col">
              <span className="text-base font-medium text-muted-foreground">
                {recommendation.type === "session"
                  ? "Recommended by your organization"
                  : recommendation.type === "upstream"
                    ? `From the VEX dataset ${recommendation.source ?? ""}`.trim()
                    : "Recommended by other DevGuard users"}
              </span>
              <span className="text-base font-semibold">
                {recommendation.type === "session"
                  ? "Your organization"
                  : recommendation.type === "upstream"
                    ? "The dataset"
                    : "Other DevGuard users"}{" "}
                assess this vulnerability as not exploitable
              </span>
            </div>
          </div>
          <div className="flex flex-row flex-wrap items-center gap-1.5">
            {recommendation.type !== "session" && recommendation.source && (
              <>
                <VexDatasetBadge dataset={recommendation.source} />
                <VexConfidenceBadge confidence={recommendation.confidence} />
              </>
            )}
            {!recommendation.assetSlug &&
              recommendation.confidence >= VERIFIED_CONFIDENCE && (
                <Badge variant="success" className="gap-1 py-1">
                  <CheckCircleIcon className="h-4 w-4" />
                  Verified
                </Badge>
              )}
            <VexRuleResult
              eventType={recommendation.eventType}
              mechanicalJustification={mechanical}
            />
          </div>
        </div>

        {mechanical && (
          <p className="text-sm text-muted-foreground">
            {vexOptionMessages[mechanical] ?? removeUnderscores(mechanical)}
          </p>
        )}

        {recommendation.justification && (
          <p className="border-l-2 border-border pl-3 text-sm text-muted-foreground">
            {recommendation.justification}
          </p>
        )}

        {recommendation.celExpression && (
          <div className="mt-4">
            <CelCodeBlock
              value={recommendation.celExpression}
              readOnly
              label="Recommended rule (CEL)"
            />
          </div>
        )}

        <div className="mt-2 flex flex-row items-center justify-between gap-2 border-t pt-4 text-xs text-muted-foreground">
          <span className="">
            Nothing is applied until you accept it, unless it reaches the
            confidence threshold of this repository.
            <br />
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
          <AsyncButton size="sm" onClick={onCreateRule} variant="green">
            {recommendation.id
              ? "Accept recommendation"
              : "Create VEX rule from recommendation"}
          </AsyncButton>
        </div>
      </div>
    </div>
  );
};

export default VexRuleRecommendationCard;
