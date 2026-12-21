// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { Badge } from "../ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

const FixableBadge = ({ message }: { message: string }) => (
  <Tooltip>
    <TooltipTrigger onClick={(e) => e.stopPropagation()}>
      <Badge variant="secondary" className="text-xs">
        Fixable
      </Badge>
    </TooltipTrigger>
    <TooltipContent className="max-w-xs">{message}</TooltipContent>
  </Tooltip>
);

export default FixableBadge;
