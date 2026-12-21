// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import CustomPagination from "@/components/common/CustomPagination";
import PackageTable, {
  type PackageTableColumn,
} from "@/components/package-table/PackageTable";
import type { Paged } from "@/types/view/pagination";
import type { VexRulePackage } from "@/types/view/vexRules";
import type { ReactNode } from "react";
import VexRulesPackageRow from "./VexRulesPackageRow";

interface Props<T> {
  packages?: Paged<VexRulePackage>;
  path: string;
  query: URLSearchParams;
  columns: PackageTableColumn[];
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
    <PackageTable columns={columns} isLoading={isLoading}>
      {packages?.data.map((group, index) => (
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
    </PackageTable>
    {packages && (
      <div className="mt-4">
        <CustomPagination {...packages} onPageChange={onPageChange} />
      </div>
    )}
  </div>
);

export default VexRulesByPackageTable;
