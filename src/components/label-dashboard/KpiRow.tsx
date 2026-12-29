// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronRightIcon } from "@heroicons/react/24/outline";
import { classNames } from "@/utils/common";
import type { FunctionComponent, ReactNode } from "react";

interface Props {
  title: string;
  defaultOpen?: boolean;
  className?: string;
  action?: ReactNode;
  children: ReactNode;
}

const KpiRow: FunctionComponent<Props> = ({
  title,
  defaultOpen = true,
  className = "md:grid-cols-3",
  action,
  children,
}) => (
  <Collapsible defaultOpen={defaultOpen}>
    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
      <CollapsibleTrigger className="group flex items-center gap-1 text-sm font-medium">
        <ChevronRightIcon className="h-4 w-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-90" />
        {title}
      </CollapsibleTrigger>
      {action}
    </div>
    <CollapsibleContent>
      <div className={classNames("grid grid-cols-1 gap-4", className)}>
        {children}
      </div>
    </CollapsibleContent>
  </Collapsible>
);

export default KpiRow;
