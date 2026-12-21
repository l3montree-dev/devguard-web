// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Badge } from "@/components/ui/badge";
import {
  ArrowTrendingDownIcon,
  ArrowTrendingUpIcon,
} from "@heroicons/react/24/outline";
import type { FunctionComponent } from "react";

interface Props {
  net: number;
}

const verdict = (net: number) =>
  net > 0
    ? {
        label: "Backlog growing",
        variant: "danger" as const,
        Icon: ArrowTrendingUpIcon,
      }
    : net < 0
      ? {
          label: "Backlog shrinking",
          variant: "success" as const,
          Icon: ArrowTrendingDownIcon,
        }
      : { label: "Backlog unchanged", variant: "secondary" as const };

const BacklogChange: FunctionComponent<Props> = ({ net }) => {
  const { label, variant, Icon } = verdict(net);

  return (
    <Badge variant={variant} className="shrink-0 gap-1">
      {Icon && <Icon className="h-3.5 w-3.5" />}
      {label}
    </Badge>
  );
};

export default BacklogChange;
