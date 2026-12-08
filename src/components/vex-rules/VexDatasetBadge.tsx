// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { Badge } from "@/components/ui/badge";
import type { BadgeProps } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { classNames } from "@/utils/common";
import { Database, Globe, Users, Waypoints } from "lucide-react";
import type { FunctionComponent } from "react";
import {
  AquaSecurityIcon,
  NodejsIcon,
  OpenSSFIcon,
  RancherIcon,
} from "./DatasetIcons";

type Icon = FunctionComponent<{ className?: string }>;

interface DatasetLook {
  label: string;
  description: string;
  icon: Icon;
  variant: BadgeProps["variant"];
}

// Datasets of the exchange, the crowdsourced ones are computed by DevGuard
// itself. Unknown datasets fall back to their name.
const DATASETS: Record<string, DatasetLook> = {
  "crowdsourced-vexing": {
    label: "Crowdsourced",
    description:
      "Agreed on by the assessments of other repositories on this DevGuard instance.",
    icon: Users,
    variant: "success",
  },
  "global-crowdsourced-vexing": {
    label: "DevGuard community",
    description:
      "Agreed on by the assessments of DevGuard instances sharing their VEX data.",
    icon: Globe,
    variant: "default",
  },
  "reachability-analysis": {
    label: "Reachability analysis",
    description:
      "The vulnerable code was found to be unreachable by a reachability analysis.",
    icon: Waypoints,
    variant: "blue",
  },
  rancher: {
    label: "Rancher",
    description: "VEX data published by Rancher.",
    icon: RancherIcon,
    variant: "secondary",
  },
  nodejs: {
    label: "Node.js",
    description: "VEX data published by the Node.js project.",
    icon: NodejsIcon,
    variant: "secondary",
  },
  aquasecurity: {
    label: "Aqua Security",
    description: "VEX data published by Aqua Security.",
    icon: AquaSecurityIcon,
    variant: "secondary",
  },
  "security-insights": {
    label: "Security Insights",
    description:
      "VEX data from OpenSSF Security Insights files published by the projects themselves.",
    icon: OpenSSFIcon,
    variant: "secondary",
  },
};

const datasetLook = (dataset: string): DatasetLook =>
  DATASETS[dataset] ?? {
    label: dataset,
    description: `Published in the VEX dataset "${dataset}".`,
    icon: Database,
    variant: "secondary",
  };

export const VexDatasetBadge: FunctionComponent<{
  dataset: string;
  className?: string;
}> = ({ dataset, className }) => {
  const { label, description, icon: Icon, variant } = datasetLook(dataset);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge
          variant={variant}
          className={classNames(
            "w-fit cursor-default gap-1 break-normal",
            className,
          )}
        >
          <Icon className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{label}</span>
        </Badge>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs font-normal">
        {description}
      </TooltipContent>
    </Tooltip>
  );
};

const CONFIDENCE_SEGMENTS = 5;

const confidenceVariant = (confidence: number): BadgeProps["variant"] => {
  if (confidence >= 0.8) return "success";
  if (confidence >= 0.5) return "yellow";
  return "secondary";
};

export const VexConfidenceBadge: FunctionComponent<{
  confidence: number;
  className?: string;
}> = ({ confidence, className }) => {
  const clamped = Math.min(Math.max(confidence, 0), 1);
  const filled = Math.round(clamped * CONFIDENCE_SEGMENTS);
  const percent = Math.round(clamped * 100);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge
          variant={confidenceVariant(clamped)}
          className={classNames(
            "w-fit cursor-default gap-1.5 break-normal",
            className,
          )}
        >
          <span aria-hidden className="flex items-end gap-px">
            {Array.from({ length: CONFIDENCE_SEGMENTS }).map((_, i) => (
              <span
                key={i}
                className={classNames(
                  "w-[3px] rounded-sm bg-current",
                  i >= filled && "opacity-25",
                )}
                style={{ height: `${4 + i * 2}px` }}
              />
            ))}
          </span>
          {percent}%
        </Badge>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs font-normal">
        {percent}% confidence. Recommendations reaching the confidence threshold
        of this repository are applied automatically.
      </TooltipContent>
    </Tooltip>
  );
};
