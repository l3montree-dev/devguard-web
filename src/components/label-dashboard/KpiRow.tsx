// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronRightIcon } from "@heroicons/react/24/outline";
import type { FunctionComponent, ReactNode } from "react";

interface Props {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

const KpiRow: FunctionComponent<Props> = ({
  title,
  defaultOpen = true,
  children,
}) => (
  <Collapsible defaultOpen={defaultOpen}>
    <CollapsibleTrigger className="group mb-2 flex items-center gap-1 text-sm font-medium">
      <ChevronRightIcon className="h-4 w-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-90" />
      {title}
    </CollapsibleTrigger>
    <CollapsibleContent>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">{children}</div>
    </CollapsibleContent>
  </Collapsible>
);

export default KpiRow;
