// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import CustomPagination from "@/components/common/CustomPagination";
import SortingCaret from "@/components/common/SortingCaret";
import { Skeleton } from "@/components/ui/skeleton";
import { useLabelList, type SearchSort } from "@/hooks/useLabelStatistics";
import { useState, type ReactNode } from "react";

const PAGE_SIZE = 20;

export interface ImpactSearchProps {
  orgSlug: string;
  projectSlug?: string;
  labels: string[];
  search: string;
}

interface Props<T> extends ImpactSearchProps {
  path: string;
  columns: { field: string; label: string; sortable?: boolean }[];
  emptyText: string;
  renderRow: (item: T, index: number) => ReactNode;
}

const nextSort = (
  sort: SearchSort | null,
  field: string,
): SearchSort | null => {
  if (sort?.field !== field) {
    return { field, direction: "asc" };
  }
  return sort.direction === "asc" ? { field, direction: "desc" } : null;
};

const ImpactSearchTable = <T,>({
  orgSlug,
  projectSlug,
  labels,
  search,
  path,
  columns,
  emptyText,
  renderRow,
}: Props<T>) => {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SearchSort | null>(null);
  const { data, error } = useLabelList<T>(search ? path : null, {
    organization: orgSlug,
    projectSlug,
    search,
    labels,
    page,
    pageSize: PAGE_SIZE,
    sort,
  });

  const handleSort = (field: string) => {
    setSort(nextSort(sort, field));
    setPage(1);
  };

  if (error) {
    return (
      <p className="text-sm text-muted-foreground">
        The search failed. Please try again later.
      </p>
    );
  }
  if (!data) {
    return <Skeleton className="h-32 w-full" />;
  }
  if (data.data.length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyText}</p>;
  }

  return (
    <div>
      <p className="mb-2 text-sm text-muted-foreground">{data.total} matches</p>
      <div className="overflow-hidden rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-card text-foreground">
              <tr>
                {columns.map((column) =>
                  column.sortable === false ? (
                    <th
                      key={column.field}
                      className="whitespace-nowrap bg-card p-4 text-left"
                    >
                      {column.label}
                    </th>
                  ) : (
                    <th
                      key={column.field}
                      className="cursor-pointer whitespace-nowrap bg-card p-4 text-left"
                      onClick={() => handleSort(column.field)}
                    >
                      <div className="flex flex-row items-center gap-2">
                        {column.label}
                        <SortingCaret
                          sortDirection={
                            sort?.field === column.field
                              ? sort.direction
                              : false
                          }
                        />
                      </div>
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="text-foreground">
              {data.data.map(renderRow)}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-4">
        <CustomPagination {...data} onPageChange={setPage} />
      </div>
    </div>
  );
};

export default ImpactSearchTable;
