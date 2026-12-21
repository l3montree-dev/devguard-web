// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import SortingCaret from "@/components/common/SortingCaret";
import { Skeleton } from "@/components/ui/skeleton";
import { classNames } from "@/utils/common";
import type { MouseEventHandler, ReactNode } from "react";

export interface PackageTableColumn {
  header: ReactNode;
  className?: string;
  sortDirection?: "asc" | "desc" | false;
  onSort?: MouseEventHandler;
}

interface Props {
  columns: PackageTableColumn[];
  isLoading?: boolean;
  toolbar?: ReactNode;
  children: ReactNode;
}

const PackageTable = ({ columns, isLoading, toolbar, children }: Props) => (
  <div className="overflow-hidden rounded-lg border">
    <table className="w-full table-fixed text-left text-sm">
      <thead className="border-b bg-card text-foreground">
        {toolbar && (
          <tr className="bg-muted/50">
            <td colSpan={columns.length} className="px-4 py-2">
              {toolbar}
            </td>
          </tr>
        )}
        <tr>
          {columns.map((column, i) => (
            <th
              key={i}
              className={classNames(
                "whitespace-nowrap p-4 font-medium",
                column.onSort && "cursor-pointer",
                column.className,
              )}
              onClick={column.onSort}
            >
              <div className="flex flex-row items-center gap-2">
                {column.header}
                {column.onSort && (
                  <SortingCaret sortDirection={column.sortDirection ?? false} />
                )}
              </div>
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="text-foreground [&>tr>td>*]:align-top [&>tr>td]:h-[49px]">
        {isLoading
          ? Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="border-b last:border-0">
                <td className="p-4" colSpan={columns.length}>
                  <Skeleton className="h-4 w-full" />
                </td>
              </tr>
            ))
          : children}
      </tbody>
    </table>
  </div>
);

export default PackageTable;
