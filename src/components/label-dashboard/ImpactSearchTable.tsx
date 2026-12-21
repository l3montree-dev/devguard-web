// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import CustomPagination from "@/components/common/CustomPagination";
import PackageTable from "@/components/package-table/PackageTable";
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
  query?: Record<string, string>;
  columns: {
    field: string;
    label: string;
    className?: string;
    sortable?: boolean;
  }[];
  emptyText: string;
  renderRows: (items: T[]) => ReactNode;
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
  query,
  columns,
  emptyText,
  renderRows,
}: Props<T>) => {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SearchSort | null>(null);
  const { data, error } = useLabelList<T>(search || query ? path : null, {
    organization: orgSlug,
    projectSlug,
    search,
    labels,
    page,
    pageSize: PAGE_SIZE,
    sort,
    query,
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
      <PackageTable
        columns={columns.map((column) => ({
          header: column.label,
          className: column.className,
          ...(column.sortable !== false && {
            sortDirection: sort?.field === column.field && sort.direction,
            onSort: () => handleSort(column.field),
          }),
        }))}
      >
        {renderRows(data.data)}
      </PackageTable>
      <div className="mt-4">
        <CustomPagination {...data} onPageChange={setPage} />
      </div>
    </div>
  );
};

export default ImpactSearchTable;
