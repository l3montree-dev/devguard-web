// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import CustomPagination from "@/components/common/CustomPagination";
import PackageTable from "@/components/package-table/PackageTable";
import {
  useAttentionList,
  type AttentionScope,
} from "@/hooks/useAttentionList";
import type { SearchSort } from "@/hooks/useLabelStatistics";
import {
  useSortableColumns,
  type SortableColumn,
} from "@/hooks/useSortableColumns";
import { useState, type ReactNode } from "react";

interface Props<T> {
  scope: AttentionScope;
  path: string;
  description: string;
  emptyText: string;
  columns: SortableColumn[];
  renderRows: (items: T[], sort: SearchSort | null) => ReactNode;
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
  const { sort, sortableColumns } = useSortableColumns(columns, () =>
    setPage(1),
  );
  const { data, error } = useAttentionList<T>(scope, path, page, sort);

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
            {data && renderRows(data.data, sort)}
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
