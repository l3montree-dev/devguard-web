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
  percent: number | null;
  title: string;
}

const TrendBadge: FunctionComponent<Props> = ({ percent, title }) => {
  if (percent === null) {
    return null;
  }
  const rounded = Math.round(percent);
  const Icon = rounded > 0 ? ArrowTrendingUpIcon : ArrowTrendingDownIcon;

  return (
    <Badge
      variant={rounded === 0 ? "secondary" : rounded > 0 ? "danger" : "success"}
      title={title}
      className="shrink-0 gap-1"
    >
      {rounded !== 0 && <Icon className="h-3.5 w-3.5" />}
      {signedCount(rounded)}%
    </Badge>
  );
};

export default TrendBadge;
