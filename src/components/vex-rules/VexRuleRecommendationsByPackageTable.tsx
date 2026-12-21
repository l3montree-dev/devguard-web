// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import { AsyncButton, Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import useBulkSelection from "@/hooks/useBulkSelection";
import type { AcceptVexRuleRecommendationsRequest } from "@/services/vexRuleService";
import type { Paged } from "@/types/view/pagination";
import type { Group } from "@/types/view/group";
import {
  isStoredRecommendation,
  type VexRuleRecommendation,
} from "@/types/view/vexRules";
import { useState, type FunctionComponent } from "react";
import VexConfidenceHeader from "./VexConfidenceHeader";
import VexRuleRecommendationDialog from "./VexRuleRecommendationDialog";
import VexRuleRecommendationPathCells from "./VexRuleRecommendationPathCells";
import VexRulesByPackageTable from "./VexRulesByPackageTable";

interface Props {
  packages?: Paged<Group>;
  path: string;
  query: URLSearchParams;
  isLoading?: boolean;
  onCreateRule: (recommendation: VexRuleRecommendation) => Promise<void>;
  onAcceptRecommendations: (
    body: AcceptVexRuleRecommendationsRequest,
  ) => Promise<void>;
}

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;

const VexRuleRecommendationsByPackageTable: FunctionComponent<Props> = ({
  packages,
  path,
  query,
  isLoading,
  onCreateRule,
  onAcceptRecommendations,
}) => {
  const [selected, setSelected] = useState<VexRuleRecommendation>();
  const selection = useBulkSelection();

  return (
    <>
      {!selection.isEmpty && (
        <div className="mb-2 flex flex-row items-center justify-end gap-2 rounded-lg border bg-muted/50 px-4 py-2">
          <span className="mr-auto text-sm text-muted-foreground">
            {[
              selection.groups.size > 0 &&
                `All recommendations of ${plural(selection.groups.size, "package")}`,
              selection.ids.size > 0 &&
                plural(selection.ids.size, "recommendation"),
            ]
              .filter(Boolean)
              .join(" and ")}{" "}
            selected
            {selection.excludedIds.length > 0 &&
              `, except ${plural(selection.excludedIds.length, "recommendation")}`}
          </span>
          <AsyncButton
            variant="secondary"
            onClick={async () => {
              await onAcceptRecommendations({
                recommendationIds: [...selection.ids],
                packages: [...selection.groups.keys()],
                excludedRecommendationIds: selection.excludedIds,
              });
              selection.clear();
            }}
          >
            Accept selected
          </AsyncButton>
          <Button variant="ghost" onClick={selection.clear}>
            Clear
          </Button>
        </div>
      )}
      <VexRulesByPackageTable<VexRuleRecommendation>
        packages={packages}
        path={path}
        query={query}
        columns={[
          { header: "Package" },
          { header: "Source", className: "w-56" },
          { header: "Result", className: "w-56" },
          { header: <VexConfidenceHeader />, className: "w-36" },
          { header: "", className: "w-32" },
        ]}
        isLoading={isLoading}
        ruleKey={(recommendation) =>
          recommendation.id ?? recommendation.celExpression
        }
        onOpenRule={(recommendation) =>
          isStoredRecommendation(recommendation)
            ? setSelected(recommendation)
            : onCreateRule(recommendation)
        }
        renderPackageAction={(packageName) => (
          <span className="flex" onClick={(e) => e.stopPropagation()}>
            <Checkbox
              checked={
                selection.groups.get(packageName)?.size
                  ? "indeterminate"
                  : selection.groups.has(packageName)
              }
              onCheckedChange={() => selection.toggleGroup(packageName)}
              aria-label="Select all recommendations of this package"
            />
          </span>
        )}
        renderVulnAction={(vuln, packageName) => {
          const ids = vuln.items
            .filter(isStoredRecommendation)
            .map((r) => r.id);
          const selectedCount = ids.filter((id) =>
            selection.isSelected(id, packageName),
          ).length;
          return (
            ids.length > 0 && (
              <span className="flex" onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  checked={
                    selectedCount === ids.length ||
                    (selectedCount > 0 && "indeterminate")
                  }
                  onCheckedChange={() => selection.toggleMany(ids, packageName)}
                  aria-label={`Select all recommendations of ${vuln.key || "this vulnerability"}`}
                />
              </span>
            )
          );
        }}
        renderRule={(recommendation, packageName) => (
          <VexRuleRecommendationPathCells
            recommendation={recommendation}
            checkbox={
              isStoredRecommendation(recommendation) && (
                <span
                  className="ml-6 flex"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Checkbox
                    checked={selection.isSelected(
                      recommendation.id,
                      packageName,
                    )}
                    onCheckedChange={() =>
                      selection.toggle(recommendation.id, packageName)
                    }
                    aria-label="Select this recommendation"
                  />
                </span>
              )
            }
            onCreateRule={onCreateRule}
          />
        )}
      />
      <VexRuleRecommendationDialog
        recommendation={selected}
        onClose={() => setSelected(undefined)}
        onCreateRule={onCreateRule}
      />
    </>
  );
};

export default VexRuleRecommendationsByPackageTable;
