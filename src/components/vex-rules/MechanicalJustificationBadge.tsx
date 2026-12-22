// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { MechanicalJustificationType } from "@/types/view/vuln";
import { removeUnderscores, vexOptionMessages } from "@/utils/view";
import {
  CodeXml,
  LockKeyhole,
  PackageX,
  ShieldCheck,
  Unplug,
  type LucideIcon,
} from "lucide-react";
import type { FunctionComponent } from "react";

const icons: Record<string, LucideIcon> = {
  component_not_present: PackageX,
  vulnerable_code_not_present: CodeXml,
  vulnerable_code_not_in_execute_path: Unplug,
  vulnerable_code_cannot_be_controlled_by_adversary: LockKeyhole,
  inline_mitigations_already_exist: ShieldCheck,
};

const MechanicalJustificationBadge: FunctionComponent<{
  justification: MechanicalJustificationType;
}> = ({ justification }) => {
  const Icon = icons[justification] ?? ShieldCheck;
  const message = vexOptionMessages[justification];

  const badge = (
    <Badge
      variant="outline"
      className="w-fit gap-1 whitespace-nowrap border py-1"
    >
      <Icon className="h-4 w-4" />
      <span className="first-letter:uppercase">
        {removeUnderscores(justification)}
      </span>
    </Badge>
  );

  if (!message) return badge;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{badge}</TooltipTrigger>
      <TooltipContent>
        <p className="max-w-xs font-normal">{message}</p>
      </TooltipContent>
    </Tooltip>
  );
};

export default MechanicalJustificationBadge;
