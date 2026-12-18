// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import CustomPagination from "@/components/common/CustomPagination";
import { Skeleton } from "@/components/ui/skeleton";
import type { Paged } from "@/types/view/pagination";
import type { VexRulePackage } from "@/types/view/vexRules";
import { classNames } from "@/utils/common";
import type { ReactNode } from "react";
import VexRulesPackageRow from "./VexRulesPackageRow";

interface Props<T> {
  packages?: Paged<VexRulePackage>;
  // the package list path, the rules of a package are fetched below it
  path: string;
  query: URLSearchParams;
  columns: { header: string; className?: string }[];
  isLoading?: boolean;
  ruleKey: (rule: T) => string;
  renderRule: (rule: T, packageName: string) => ReactNode;
  renderPackageAction?: (packageName: string) => ReactNode;
  onOpenRule: (rule: T) => void;
  onPageChange?: (page: number) => void;
}

const VexRulesByPackageTable = <T,>({
  packages,
  path,
  query,
  columns,
  isLoading,
  ruleKey,
  renderRule,
  renderPackageAction,
  onOpenRule,
  onPageChange,
}: Props<T>) => (
  <div>
    <div className="overflow-x-auto">
      <div className="overflow-hidden rounded-lg border">
        <table className="w-full table-fixed text-sm">
          <thead className="border-b bg-card text-foreground">
            <tr>
              {columns.map((column, i) => (
                <th
                  key={i}
                  className={classNames(
                    "whitespace-nowrap p-4 text-left font-medium",
                    column.className,
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-foreground">
            {isLoading
              ? Array.from({ length: 5 }).map((_, row) => (
                  <tr key={row} className="border-b last:border-0">
                    <td className="p-4" colSpan={columns.length}>
                      <Skeleton className="h-4 w-full" />
                    </td>
                  </tr>
                ))
              : packages?.data.map((group, index) => (
                  <VexRulesPackageRow
                    key={group.packageName}
                    group={group}
                    path={path}
                    query={query}
                    index={index}
                    columnCount={columns.length}
                    ruleKey={ruleKey}
                    renderRule={renderRule}
                    renderPackageAction={renderPackageAction}
                    onOpenRule={onOpenRule}
                  />
                ))}
          </tbody>
        </table>
      </div>
    </div>
    {packages && (
      <div className="mt-4">
        <CustomPagination {...packages} onPageChange={onPageChange} />
      </div>
    )}
  </div>
);

export default VexRulesByPackageTable;
