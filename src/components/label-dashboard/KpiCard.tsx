// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipPortal,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { InformationCircleIcon } from "@heroicons/react/24/outline";
import type { FunctionComponent, ReactNode } from "react";

interface Props {
  title: string;
  description: string;
  value?: ReactNode;
  detail?: ReactNode;
  children?: ReactNode;
}

const KpiCard: FunctionComponent<Props> = ({
  title,
  description,
  value,
  detail,
  children,
}) => (
  <Card className="flex flex-col">
    <CardHeader>
      <Tooltip>
        <TooltipTrigger className="text-left">
          <CardTitle className="inline text-base">{title}</CardTitle>
          <InformationCircleIcon className="ml-1 inline-block h-4 w-4 text-muted-foreground" />
        </TooltipTrigger>
        <TooltipPortal>
          <TooltipContent className="max-w-xs">
            <p>{description}</p>
          </TooltipContent>
        </TooltipPortal>
      </Tooltip>
    </CardHeader>
    <CardContent className="mt-auto">
      {children ?? <p className="text-3xl font-semibold">{value}</p>}
      {detail && <p className="mt-1 text-sm text-muted-foreground">{detail}</p>}
    </CardContent>
  </Card>
);

export default KpiCard;
