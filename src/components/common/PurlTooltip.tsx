// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { stopLinkClick } from "@/utils/mouseEvents";
import type { ReactNode } from "react";
import CopyPurlButton from "./CopyPurlButton";

interface Props {
  purl: string;
  children: ReactNode;
}

const PurlTooltip = ({ purl, children }: Props) => (
  <Tooltip>
    <TooltipTrigger asChild>{children}</TooltipTrigger>
    <TooltipContent className="max-w-sm font-mono" onClick={stopLinkClick}>
      <span className="flex items-start gap-1.5">
        <span className="break-all">{purl}</span>
        <CopyPurlButton purl={purl} />
      </span>
    </TooltipContent>
  </Tooltip>
);

export default PurlTooltip;
