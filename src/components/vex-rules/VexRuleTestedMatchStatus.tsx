// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import { useVexRuleMatchCount } from "@/hooks/useVexRuleMatchCount";
import type { AssetScope } from "@/services/vexRuleService";
import type { VexRule } from "@/types/view/vexRules";
import type { FunctionComponent } from "react";
import VexRuleMatchStatus from "./VexRuleMatchStatus";

const VexRuleTestedMatchStatus: FunctionComponent<{
  scope: AssetScope;
  vexRule: VexRule;
}> = ({ scope, vexRule }) => (
  <VexRuleMatchStatus
    status={useVexRuleMatchCount(
      scope,
      vexRule.celExpression,
      vexRule.eventType,
    )}
    scope={vexRule.eventType === "reopened" ? "closed" : "open"}
  />
);

export default VexRuleTestedMatchStatus;
