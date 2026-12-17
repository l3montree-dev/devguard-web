// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import Purl from "@/components/common/Purl";
import { Badge } from "@/components/ui/badge";
import type { VexRulePackage } from "@/types/view/vexRules";
import { classNames } from "@/utils/common";
import { ChevronDownIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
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
  const [isOpen, setIsOpen] = useState(false);
  const [pageCount, setPageCount] = useState(1);

  return (
    <>
      <tr
        data-testid="vex-rules-package-row"
        className={classNames(
          "cursor-pointer border-b last:border-0 hover:bg-muted/50",
          index % 2 !== 0 && "bg-card/50",
        )}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <td className="px-4 py-3" colSpan={columnCount}>
          <div className="flex min-w-0 items-center gap-2">
            {isOpen ? (
              <ChevronDownIcon className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
            ) : (
              <ChevronRightIcon className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
            )}
            {renderPackageAction?.(group.packageName)}
            {group.packageName ? (
              <Purl purl={group.packageName} />
            ) : (
              <span className="font-medium">Any package</span>
            )}
            <Badge variant="outline">
              {group.vulnCount}{" "}
              {group.vulnCount === 1 ? "vulnerability" : "vulnerabilities"}
            </Badge>
            <Badge variant="outline">
              {group.ruleCount} {group.ruleCount === 1 ? "rule" : "rules"}
            </Badge>
          </div>
        </td>
      </tr>
      {isOpen &&
        Array.from({ length: pageCount }, (_, i) => (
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
    </>
  );
};

export default VexRulesPackageRow;
