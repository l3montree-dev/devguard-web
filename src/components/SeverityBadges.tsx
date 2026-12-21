// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { CircleFadingArrowUp } from "lucide-react";
import type { FunctionComponent } from "react";
import { classNames } from "../utils/common";
import { getSeverityClassNames } from "./common/Severity";
import { Badge } from "./ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

interface Props {
  variant: "high" | "medium" | "low" | "critical";
  fixableAmount: number;
}

const SeverityBadges: FunctionComponent<Props> = ({
  variant,
  fixableAmount,
}) => (
  <div className="flex">
    <span
      className={classNames(
        "px-2 mr-2 text-xs font-medium items-center flex flex-row whitespace-nowrap rounded-full p-1",
        getSeverityClassNames(variant.toUpperCase(), false),
      )}
    >
      {variant.toUpperCase()}
    </span>
    {fixableAmount > 0 && (
      <Tooltip>
        <TooltipTrigger className="p-0 m-0 h-[24px]">
          <Badge
            className="p-1 border-none text-xs font-medium pr-2 m-0"
            variant={"secondary"}
          >
            <CircleFadingArrowUp className="h-3.5 text-muted-foreground w-3.5 mr-1" />
            <span>{fixableAmount}</span>
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          Those vulnerabilities can be fixed by a <strong>direct</strong>{" "}
          dependency update. Consider prioritizing these as they can be resolved
          faster.
        </TooltipContent>
      </Tooltip>
    )}
  </div>
);

export default SeverityBadges;
