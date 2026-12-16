// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { CardTitle } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipPortal,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { InformationCircleIcon } from "@heroicons/react/24/outline";
import type { FunctionComponent } from "react";

interface Props {
  title: string;
  description: string;
}

const CardInfoTitle: FunctionComponent<Props> = ({ title, description }) => (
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
);

export default CardInfoTitle;
