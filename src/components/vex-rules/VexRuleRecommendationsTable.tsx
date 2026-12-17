// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import CustomPagination from "@/components/common/CustomPagination";
import SortingCaret from "@/components/common/SortingCaret";
import { AsyncButton, Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import useTable, { createAppColumnHelper } from "@/hooks/useTable";
import type { TableColumnDef } from "@/hooks/useTable";
import type { Paged } from "@/types/view/pagination";
import type { VexRuleRecommendation } from "@/types/view/vexRules";
import { classNames } from "@/utils/common";
import { flexRender } from "@tanstack/react-table";
import { useState } from "react";
import type { FunctionComponent } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import VexRuleRecommendationCard from "./VexRuleRecommendationCard";
import { VexConfidenceBadge, VexDatasetBadge } from "./VexDatasetBadge";
import VexRuleResult from "./VexRuleResult";

interface VexRuleRecommendationsTableProps {
  recommendations: Paged<VexRuleRecommendation>;
  isLoading?: boolean;
  hidePagination?: boolean;
  onCreateRule: (recommendation: VexRuleRecommendation) => Promise<void>;
}

const columnHelper = createAppColumnHelper<VexRuleRecommendation>();

const columnsDef: TableColumnDef<VexRuleRecommendation, any>[] = [
  {
    ...columnHelper.accessor("title", {
      header: "Recommendation",
      id: "title",
      enableSorting: true,
    }),
  },
  {
    ...columnHelper.accessor("eventType", {
      header: "Result",
      id: "event_type",
      enableSorting: true,
    }),
  },
  {
    ...columnHelper.display({
      header: "",
      id: "actions",
      enableSorting: false,
    }),
  },
];

const VexRuleRecommendationsTable: FunctionComponent<
  VexRuleRecommendationsTableProps
> = ({ recommendations, isLoading, onCreateRule, hidePagination }) => {
  const { table } = useTable({
    columnsDef,
    data: recommendations.data,
  });
  const [selected, setSelected] = useState<VexRuleRecommendation>();

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col overflow-x-auto">
        <div className="flex-1 overflow-hidden rounded-lg border">
          <table className="w-full text-sm">
            <thead className="border-b bg-card text-foreground">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header, i) => (
                    <th
                      key={header.id}
                      className={classNames(
                        "whitespace-nowrap p-4 text-left font-medium",
                        header.column.columnDef.enableSorting &&
                          "cursor-pointer",
                        i === headerGroup.headers.length - 1 && "w-12",
                      )}
                      onClick={
                        header.column.columnDef.enableSorting
                          ? header.column.getToggleSortingHandler()
                          : undefined
                      }
                    >
                      {header.isPlaceholder ? null : (
                        <div className="flex flex-row items-center gap-2">
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                          {header.column.columnDef.enableSorting && (
                            <SortingCaret
                              sortDirection={header.column.getIsSorted()}
                            />
                          )}
                        </div>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="text-foreground">
              {isLoading
                ? Array.from({
                    length: Math.min(recommendations.pageSize || 5, 5),
                  }).map((_, row) => (
                    <tr
                      key={row}
                      className={classNames(
                        "border-b last:border-0",
                        row % 2 !== 0 && "bg-card/50",
                      )}
                    >
                      {columnsDef.map((_column, cell) => (
                        <td key={cell} className="p-4">
                          <Skeleton className="h-4 w-full" />
                        </td>
                      ))}
                    </tr>
                  ))
                : table.getRowModel().rows.map((row, index) => {
                    const recommendation = row.original;
                    // A session recommendation goes straight to the create
                    // dialog, a stored one is shown first since accepting it
                    // creates the rule right away.
                    const opensDialog = !recommendation.id;
                    return (
                      <tr
                        data-testid="vex-rule-recommendation-row"
                        key={row.id}
                        onClick={() =>
                          opensDialog
                            ? onCreateRule(recommendation)
                            : setSelected(recommendation)
                        }
                        className={classNames(
                          "cursor-pointer border-b transition-colors last:border-0 hover:bg-muted/50",
                          index % 2 !== 0 && "bg-card/50",
                        )}
                      >
                        <td className="max-w-[420px] p-4">
                          {recommendation.type === "session" && (
                            <span className="block text-xs text-muted-foreground">
                              Created by your organization
                            </span>
                          )}
                          {recommendation.type !== "session" &&
                            recommendation.source && (
                              <span className="mb-1 flex flex-row flex-wrap items-center gap-1.5">
                                <VexDatasetBadge
                                  dataset={recommendation.source}
                                />
                                <VexConfidenceBadge
                                  confidence={recommendation.confidence}
                                />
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
                        </td>
                        <td className="p-4">
                          <VexRuleResult
                            eventType={recommendation.eventType}
                            mechanicalJustification={
                              recommendation.mechanicalJustification
                            }
                          />
                        </td>
                        <td
                          className="p-4"
                          onClick={(e) => !opensDialog && e.stopPropagation()}
                        >
                          {opensDialog ? (
                            <Button size="sm" variant="secondary">
                              Create rule
                            </Button>
                          ) : (
                            <AsyncButton
                              size="sm"
                              variant="secondary"
                              onClick={() => onCreateRule(recommendation)}
                            >
                              Accept
                            </AsyncButton>
                          )}
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
        {recommendations && !Boolean(hidePagination) && (
          <div className="mt-4">
            <CustomPagination {...recommendations} />
          </div>
        )}
      </div>
      <Dialog
        open={selected !== undefined}
        onOpenChange={(open) => !open && setSelected(undefined)}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>VEX rule recommendation</DialogTitle>
          </DialogHeader>
          {selected && (
            <VexRuleRecommendationCard
              recommendation={selected}
              onCreateRule={async () => {
                await onCreateRule(selected);
                setSelected(undefined);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VexRuleRecommendationsTable;
