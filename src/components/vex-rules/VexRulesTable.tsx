// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import type { AssetScope } from "@/services/vexRuleService";
import type { Paged } from "@/types/view/pagination";
import type { Group } from "@/types/view/group";
import type { VexRule } from "@/types/view/vexRules";
import { useState, type FunctionComponent } from "react";
import VexRuleActionsCell from "./VexRuleActionsCell";
import VexRuleDetailsDialog from "./VexRuleDetailsDialog";
import VexRuleResult from "./VexRuleResult";
import VexRulesByPackageTable from "./VexRulesByPackageTable";
import VexRuleSourceBadge from "./VexRuleSourceBadge";

interface VexRulesTableProps {
  packages?: Paged<Group>;
  path: string;
  query: URLSearchParams;
  scope: AssetScope;
  isLoading?: boolean;
  onMutate: () => void;
}

const VexRulesTable: FunctionComponent<VexRulesTableProps> = ({
  packages,
  path,
  query,
  scope,
  isLoading,
  onMutate,
}) => {
  const [selectedRule, setSelectedRule] = useState<VexRule | null>(null);

  return (
    <>
      <VexRulesByPackageTable<VexRule>
        packages={packages}
        path={path}
        query={query}
        columns={[
          { header: "Package" },
          { header: "Source", className: "w-56" },
          { header: "Result", className: "w-56" },
          { header: "", className: "w-16" },
        ]}
        isLoading={isLoading}
        ruleKey={(rule) => rule.id}
        onOpenRule={setSelectedRule}
        renderRule={(rule) => (
          <>
            <td className="px-4 py-3">
              <span className="block truncate font-medium">
                {rule.title || rule.cveId || "Untitled rule"}
              </span>
              {rule.justification && (
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                  {rule.justification}
                </span>
              )}
            </td>
            <td className="px-4 py-3">
              <VexRuleSourceBadge
                vexSource={rule.vexSource}
                recommended={rule.recommendedRule}
              />
            </td>
            <td className="px-4 py-3">
              <VexRuleResult
                eventType={rule.eventType}
                mechanicalJustification={rule.mechanicalJustification}
              />
            </td>
            <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
              <VexRuleActionsCell
                scope={scope}
                ruleId={rule.id}
                recommended={rule.recommendedRule}
                onEdit={() => setSelectedRule(rule)}
                onChanged={onMutate}
              />
            </td>
          </>
        )}
      />

      <VexRuleDetailsDialog
        vexRule={selectedRule}
        isOpen={selectedRule !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedRule(null);
        }}
        scope={scope}
        onChanged={onMutate}
      />
    </>
  );
};

export default VexRulesTable;
