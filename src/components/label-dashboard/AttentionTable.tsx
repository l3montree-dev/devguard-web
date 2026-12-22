// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import CustomPagination from "@/components/common/CustomPagination";
import PackageTable, {
  type PackageTableColumn,
} from "@/components/package-table/PackageTable";
import {
  useAttentionList,
  type AttentionScope,
} from "@/hooks/useAttentionList";
import { nextSort, type SearchSort } from "@/hooks/useLabelStatistics";
import { useState, type ReactNode } from "react";

export interface AttentionColumn extends PackageTableColumn {
  sortField?: string;
}

interface Props<T> {
  scope: AttentionScope;
  path: string;
  description: string;
  emptyText: string;
  columns: AttentionColumn[];
  renderRows: (items: T[]) => ReactNode;
}

const AttentionTable = <T,>({
  scope,
  path,
  description,
  emptyText,
  columns,
  renderRows,
}: Props<T>) => {
  const [page, setPage] = useState(1);
  const [selectedSort, setSort] = useState<SearchSort | null>(null);
  const sort = columns.some(
    (column) => column.sortField === selectedSort?.field,
  )
    ? selectedSort
    : null;
  const { data, error } = useAttentionList<T>(scope, path, page, sort);

  const sortableColumns = columns.map(({ sortField, ...column }) =>
    sortField
      ? {
          ...column,
          sortDirection: sort?.field === sortField && sort.direction,
          onSort: () => {
            setSort((prev) => nextSort(prev, sortField));
            setPage(1);
          },
        }
      : column,
  );

  return (
    <div>
      <p className="mb-4 text-sm text-muted-foreground">{description}</p>
      {error ? (
        <p className="text-sm text-muted-foreground">
          Failed to load. Please try again later.
        </p>
      ) : data?.total === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        <>
          <PackageTable columns={sortableColumns} isLoading={!data}>
            {data && renderRows(data.data)}
          </PackageTable>
          {data && data.total > data.pageSize && (
            <div className="mt-4">
              <CustomPagination {...data} onPageChange={setPage} />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AttentionTable;
