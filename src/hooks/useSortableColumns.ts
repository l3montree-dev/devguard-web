// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { PackageTableColumn } from "@/components/package-table/PackageTable";
import { nextSort, type SearchSort } from "@/hooks/useLabelStatistics";
import { useState } from "react";

export interface SortableColumn extends PackageTableColumn {
  sortField?: string;
}

export const useSortableColumns = (
  columns: SortableColumn[],
  onSortChange: () => void,
) => {
  const [selectedSort, setSort] = useState<SearchSort | null>(null);
  const sort = columns.some(
    (column) => column.sortField === selectedSort?.field,
  )
    ? selectedSort
    : null;

  const sortableColumns = columns.map(
    ({ sortField, ...column }): PackageTableColumn =>
      sortField
        ? {
            ...column,
            sortDirection: sort?.field === sortField && sort.direction,
            onSort: () => {
              setSort((prev) => nextSort(prev, sortField));
              onSortChange();
            },
          }
        : column,
  );

  return { sort, sortableColumns };
};
