// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import CelCodeBlock from "@/components/common/CelCodeBlock";

import { formatDate } from "@/utils/format";
import { Lock } from "lucide-react";
import Link from "next/link";
import type { FunctionComponent, ReactNode } from "react";
import Markdown from "../common/Markdown";
import type { VexRule } from "@/types/view/vexRules";
import MechanicalJustificationBadge from "./MechanicalJustificationBadge";
import { VexDatasetLegal, datasetLook } from "./VexDatasetBadge";
import VexRuleResult from "./VexRuleResult";
import VexRuleSourceBadge from "./VexRuleSourceBadge";

interface VexRuleCardProps {
  vexRule: VexRule;
  // Optional link to the VEX rules page where the rule can be managed / deleted.
  vexRulesUrl?: string;
  heading?: string;
  matchStatus?: ReactNode;
  // Off inside a dialog whose title already names the rule's origin, which
  // would otherwise be repeated by the heading and the source badge.
  showHeading?: boolean;
}

const VexRuleCard: FunctionComponent<VexRuleCardProps> = ({
  vexRule,
  vexRulesUrl,
  heading = "Handled by a VEX rule",
  matchStatus,
  showHeading = true,
}) => {
  const mechanical = vexRule.mechanicalJustification;
  const legal = vexRule.recommendedRule
    ? datasetLook(vexRule.vexSource).legal
    : undefined;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3">
        {showHeading && (
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary-muted-foreground">
              <Lock className="h-4 w-4" />
            </span>
            <div className="flex flex-col">
              <span className="text-base font-medium text-muted-foreground">
                {heading}
              </span>
              <span className="text-base font-semibold">
                {vexRule.title || "VEX rule"}
              </span>
            </div>
          </div>
        )}
        <div className="flex flex-row flex-wrap items-center gap-1.5">
          {showHeading && (
            <VexRuleSourceBadge
              vexSource={vexRule.vexSource}
              recommended={vexRule.recommendedRule}
            />
          )}
          <VexRuleResult eventType={vexRule.eventType} />
          {mechanical && (
            <MechanicalJustificationBadge justification={mechanical} />
          )}
        </div>
      </div>

      {vexRule.justification && (
        <div className="mt-2 flex flex-col gap-2">
          <span className="text-sm font-semibold">Justification</span>
          <div className="border-l-2 border-primary pl-3 text-sm text-foreground">
            <Markdown>{vexRule.justification}</Markdown>
          </div>
        </div>
      )}

      {vexRule.celExpression && (
        <div>
          <CelCodeBlock
            value={vexRule.celExpression}
            readOnly
            label="Matching rule (CEL)"
          />
          {matchStatus && <div className="mt-1.5">{matchStatus}</div>}
        </div>
      )}

      <div className="mt-2 flex flex-row flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
        <div className="flex flex-col gap-1">
          <span>
            Created {formatDate(vexRule.createdAt)} · to reopen, delete this
            rule
          </span>
          {legal && <VexDatasetLegal legal={legal} />}
        </div>
        {vexRulesUrl && (
          <Link href={vexRulesUrl} className="text-link hover:opacity-80">
            Manage rules
          </Link>
        )}
      </div>
    </div>
  );
};

export default VexRuleCard;
