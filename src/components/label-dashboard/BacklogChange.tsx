// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Badge } from "@/components/ui/badge";
import { signedCount } from "@/utils/labelStatistics";
import {
  ArrowTrendingDownIcon,
  ArrowTrendingUpIcon,
} from "@heroicons/react/24/outline";
import type { FunctionComponent } from "react";

interface Props {
  opened: number;
  closed: number;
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

const BacklogChange: FunctionComponent<Props> = ({ opened, closed }) => {
  const net = opened - closed;
  const { label, variant, Icon } = verdict(net);

  return (
    <div>
      <div className="flex items-center gap-2">
        <p className="text-3xl font-semibold">{signedCount(net)}</p>
        <Badge variant={variant} className="shrink-0 gap-1">
          {Icon && <Icon className="h-3.5 w-3.5" />}
          {label}
        </Badge>
      </div>
      <div
        role="img"
        aria-label={`${closed} closed, ${opened} opened`}
        className="mt-4 flex h-2 gap-0.5"
      >
        {closed > 0 && (
          <div
            title={`${closed} closed`}
            className="rounded-full bg-success"
            style={{ flex: closed }}
          />
        )}
        {opened > 0 && (
          <div
            title={`${opened} opened`}
            className="rounded-full bg-destructive"
            style={{ flex: opened }}
          />
        )}
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-muted-foreground">
        <span>{closed} closed</span>
        <span>{opened} opened</span>
      </div>
    </div>
  );
};

export default BacklogChange;
