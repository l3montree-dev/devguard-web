// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import CustomPagination from "@/components/common/CustomPagination";
import GroupRows, {
  groupChildrenUrl,
} from "@/components/package-table/GroupRows";
import PackageTable, {
  type PackageTableColumn,
} from "@/components/package-table/PackageTable";
import type { Group, GroupWithItems } from "@/types/view/group";
import type { Paged } from "@/types/view/pagination";
import type { ReactNode } from "react";

interface Props<T> {
  packages?: Paged<Group>;
  path: string;
  query: URLSearchParams;
  columns: PackageTableColumn[];
  isLoading?: boolean;
  ruleKey: (rule: T) => string;
  renderRule: (rule: T, packageName: string) => ReactNode;
  renderPackageAction?: (packageName: string) => ReactNode;
  renderVulnAction?: (
    vuln: GroupWithItems<T>,
    packageName: string,
  ) => ReactNode;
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
  renderVulnAction,
  onOpenRule,
  onPageChange,
}: Props<T>) => (
  <div>
    <PackageTable columns={columns} isLoading={isLoading}>
      <GroupRows<T>
        groups={packages?.data ?? []}
        columnCount={columns.length}
        // below the packages path, so mutating the packages revalidates the open ones
        childrenUrl={(packageName, page) =>
          groupChildrenUrl(`${path}vulns/`, query, "package", packageName, page)
        }
        countLabel={["vulnerability", "vulnerabilities"]}
        renderGroup={(group) => ({
          checkbox: renderPackageAction?.(group.key),
        })}
        subgroup={{
          countLabel: ["rule", "rules"],
          emptyName: "Any vulnerability",
          render: (vuln, packageName) => ({
            checkbox: renderVulnAction?.(vuln, packageName),
          }),
        }}
        renderItem={renderRule}
        itemKey={ruleKey}
        onItemClick={onOpenRule}
        itemTestId="vex-rules-rule-row"
      />
    </PackageTable>
    {packages && (
      <div className="mt-4">
        <CustomPagination {...packages} onPageChange={onPageChange} />
      </div>
    )}
  </div>
);

export default VexRulesByPackageTable;
