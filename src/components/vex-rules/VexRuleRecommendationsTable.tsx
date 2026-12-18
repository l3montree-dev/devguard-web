// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import CustomPagination from "@/components/common/CustomPagination";
import SortingCaret from "@/components/common/SortingCaret";
import { Skeleton } from "@/components/ui/skeleton";
import useTable, { createAppColumnHelper } from "@/hooks/useTable";
import type { TableColumnDef } from "@/hooks/useTable";
import type { Paged } from "@/types/view/pagination";
import {
  isStoredRecommendation,
  type VexRuleRecommendation,
} from "@/types/view/vexRules";
import { classNames } from "@/utils/common";
import { flexRender } from "@tanstack/react-table";
import { useState } from "react";
import type { FunctionComponent } from "react";
import VexRuleRecommendationCells from "./VexRuleRecommendationCells";
import VexRuleRecommendationDialog from "./VexRuleRecommendationDialog";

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
                    return (
                      <tr
                        data-testid="vex-rule-recommendation-row"
                        key={row.id}
                        onClick={() =>
                          isStoredRecommendation(recommendation)
                            ? setSelected(recommendation)
                            : onCreateRule(recommendation)
                        }
                        className={classNames(
                          "cursor-pointer border-b transition-colors last:border-0 hover:bg-muted/50",
                          index % 2 !== 0 && "bg-card/50",
                        )}
                      >
                        <VexRuleRecommendationCells
                          recommendation={recommendation}
                          onCreateRule={onCreateRule}
                        />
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
      <VexRuleRecommendationDialog
        recommendation={selected}
        onClose={() => setSelected(undefined)}
        onCreateRule={onCreateRule}
      />
    </div>
  );
};

export default VexRuleRecommendationsTable;
