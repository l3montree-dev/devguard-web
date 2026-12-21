// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { isPathWildcard, purlLabel } from "@/utils/common";
import { stopLinkClick } from "@/utils/mouseEvents";
import PathConnector from "./PathConnector";

const PathEllipsisChip = ({ path }: { path: string[] }) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
        …
      </span>
    </TooltipTrigger>
    <TooltipContent className="font-mono" onClick={stopLinkClick}>
      {path.map((element, i) => (
        <div key={i} className="flex items-center gap-1 break-all">
          {i > 0 && <PathConnector />}
          {isPathWildcard(element) ? "any" : purlLabel(element)}
        </div>
      ))}
    </TooltipContent>
  </Tooltip>
);

export default PathEllipsisChip;
