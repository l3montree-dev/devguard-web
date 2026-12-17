// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import { AsyncButton, Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import useRecommendationSelection from "@/hooks/useRecommendationSelection";
import type { AcceptVexRuleRecommendationsRequest } from "@/services/vexRuleService";
import type { Paged } from "@/types/view/pagination";
import {
  isStoredRecommendation,
  type VexRuleRecommendation,
  type VexRulePackage,
} from "@/types/view/vexRules";
import { useState, type FunctionComponent } from "react";
import VexRuleRecommendationCells from "./VexRuleRecommendationCells";
import VexRuleRecommendationDialog from "./VexRuleRecommendationDialog";
import VexRulesByPackageTable from "./VexRulesByPackageTable";

interface Props {
  packages?: Paged<VexRulePackage>;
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
  const selection = useRecommendationSelection();

  return (
    <>
      {!selection.isEmpty && (
        <div className="mb-2 flex flex-row items-center justify-end gap-2 rounded-lg border bg-muted/50 px-4 py-2">
          <span className="mr-auto text-sm text-muted-foreground">
            {[
              selection.packages.size > 0 &&
                `All recommendations of ${plural(selection.packages.size, "package")}`,
              selection.ids.size > 0 &&
                plural(selection.ids.size, "recommendation"),
            ]
              .filter(Boolean)
              .join(" and ")}{" "}
            selected
          </span>
          <AsyncButton
            variant="secondary"
            onClick={async () => {
              await onAcceptRecommendations({
                recommendationIds: [...selection.ids],
                packages: [...selection.packages],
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
          { header: "Result", className: "w-56" },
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
              checked={selection.packages.has(packageName)}
              onCheckedChange={() => selection.togglePackage(packageName)}
              aria-label="Select all recommendations of this package"
            />
          </span>
        )}
        renderRule={(recommendation, packageName) => (
          <VexRuleRecommendationCells
            recommendation={recommendation}
            checkbox={
              isStoredRecommendation(recommendation) && (
                <span
                  className="flex pt-0.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Checkbox
                    checked={
                      selection.packages.has(packageName) ||
                      selection.ids.has(recommendation.id)
                    }
                    disabled={selection.packages.has(packageName)}
                    onCheckedChange={() =>
                      selection.toggleId(recommendation.id)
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
