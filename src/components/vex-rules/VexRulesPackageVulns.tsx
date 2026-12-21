// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import VulnRow from "@/components/package-table/VulnRow";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useVexRulePackageVulns } from "@/hooks/useVexRules";
import type { ReactNode } from "react";

interface Props<T> {
  path: string;
  query: URLSearchParams;
  packageName: string;
  page: number;
  // only the last loaded page offers the next one
  onShowMore?: () => void;
  columnCount: number;
  ruleKey: (rule: T) => string;
  renderRule: (rule: T, packageName: string) => ReactNode;
  onOpenRule: (rule: T) => void;
}

const VexRulesPackageVulns = <T,>({
  path,
  query,
  packageName,
  page,
  onShowMore,
  columnCount,
  ruleKey,
  renderRule,
  onOpenRule,
}: Props<T>) => {
  const { data, isLoading } = useVexRulePackageVulns<T>(
    path,
    query,
    packageName,
    page,
  );

  if (isLoading) {
    return Array.from({ length: 3 }).map((_, row) => (
      <tr key={row} className="border-b border-border">
        <td className="px-4 py-3 pl-10" colSpan={columnCount}>
          <Skeleton className="h-4 w-full" />
        </td>
      </tr>
    ));
  }

  return (
    <>
      {data?.data.map((vuln) => (
        <VulnRow
          key={vuln.vulnerability}
          name={vuln.vulnerability || "Any vulnerability"}
          colSpan={columnCount}
          badges={
            <Badge variant="outline">
              {vuln.rules.length} {vuln.rules.length === 1 ? "rule" : "rules"}
            </Badge>
          }
        >
          {vuln.rules.map((rule) => (
            <tr
              data-testid="vex-rules-rule-row"
              key={ruleKey(rule)}
              onClick={() => onOpenRule(rule)}
              className="cursor-pointer border-b border-border last:border-0 hover:bg-muted/50 [&>td:first-child]:pl-[72px]"
            >
              {renderRule(rule, packageName)}
            </tr>
          ))}
        </VulnRow>
      ))}
      {onShowMore && data && data.total > page * data.pageSize && (
        <tr
          className="cursor-pointer border-b border-border text-muted-foreground hover:bg-muted/50 hover:text-foreground"
          onClick={onShowMore}
        >
          <td className="px-4 py-3 pl-10" colSpan={columnCount}>
            Show more vulnerabilities ({data.total - page * data.pageSize}{" "}
            remaining)
          </td>
        </tr>
      )}
    </>
  );
};

export default VexRulesPackageVulns;
