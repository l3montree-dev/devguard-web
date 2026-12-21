// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import PackageRow from "@/components/package-table/PackageRow";
import { Badge } from "@/components/ui/badge";
import type { VexRulePackage } from "@/types/view/vexRules";
import { useState, type ReactNode } from "react";
import VexRulesPackageVulns from "./VexRulesPackageVulns";

interface Props<T> {
  group: VexRulePackage;
  path: string;
  query: URLSearchParams;
  index: number;
  columnCount: number;
  ruleKey: (rule: T) => string;
  renderRule: (rule: T, packageName: string) => ReactNode;
  renderPackageAction?: (packageName: string) => ReactNode;
  onOpenRule: (rule: T) => void;
}

const VexRulesPackageRow = <T,>({
  group,
  path,
  query,
  index,
  columnCount,
  ruleKey,
  renderRule,
  renderPackageAction,
  onOpenRule,
}: Props<T>) => {
  const [pageCount, setPageCount] = useState(1);

  return (
    <PackageRow
      packageName={group.packageName}
      index={index}
      colSpan={columnCount}
      checkbox={renderPackageAction?.(group.packageName)}
      badges={
        <>
          <Badge variant="outline">
            {group.vulnCount}{" "}
            {group.vulnCount === 1 ? "vulnerability" : "vulnerabilities"}
          </Badge>
          <Badge variant="outline">
            {group.ruleCount} {group.ruleCount === 1 ? "rule" : "rules"}
          </Badge>
        </>
      }
    >
      {Array.from({ length: pageCount }, (_, i) => (
        <VexRulesPackageVulns
          key={i}
          path={path}
          query={query}
          packageName={group.packageName}
          page={i + 1}
          onShowMore={
            i + 1 === pageCount
              ? () => setPageCount((count) => count + 1)
              : undefined
          }
          columnCount={columnCount}
          ruleKey={ruleKey}
          renderRule={renderRule}
          onOpenRule={onOpenRule}
        />
      ))}
    </PackageRow>
  );
};

export default VexRulesPackageRow;
