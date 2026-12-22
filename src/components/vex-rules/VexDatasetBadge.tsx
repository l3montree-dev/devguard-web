// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { Badge } from "@/components/ui/badge";
import type { BadgeProps } from "@/components/ui/badge";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { classNames } from "@/utils/common";
import { Database, Users, Waypoints } from "lucide-react";
import type { FunctionComponent } from "react";
import {
  AquaSecurityIcon,
  DevGuardIcon,
  NodejsIcon,
  OpenSSFIcon,
  RancherIcon,
} from "./DatasetIcons";

type Icon = FunctionComponent<{ className?: string }>;

export interface DatasetLook {
  label: string;
  description: string;
  icon: Icon;
  variant: BadgeProps["variant"];
  // where the data comes from and under which terms, as stated by its publisher
  legal?: {
    attribution: string;
    sourceUrl: string;
    sourceLabel?: string;
    license?: { name: string; url: string };
  };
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
    icon: DevGuardIcon,
    variant: "secondary",
  },
  rancher: {
    label: "Rancher",
    description: "VEX data published by Rancher.",
    icon: RancherIcon,
    variant: "secondary",
    legal: {
      attribution: "SUSE Rancher VEX data provided by SUSE",
      sourceUrl: "https://github.com/rancher/vexhub",
      license: {
        name: "CC BY 4.0",
        url: "https://creativecommons.org/licenses/by/4.0/",
      },
    },
  },
  nodejs: {
    label: "Node.js",
    description: "VEX data published by the Node.js project.",
    icon: NodejsIcon,
    variant: "secondary",
    legal: {
      attribution: "VEX data of the Node.js Security Working Group",
      sourceUrl:
        "https://github.com/nodejs/security-wg/blob/main/tools/vex/node.openvex.json",
      license: { name: "MIT", url: "https://opensource.org/license/mit" },
    },
  },
  aquasecurity: {
    label: "Aqua Security",
    description: "VEX data published by Aqua Security.",
    icon: AquaSecurityIcon,
    variant: "secondary",
    legal: {
      attribution: "VEX data of Trivy by Aqua Security",
      sourceUrl:
        "https://github.com/aquasecurity/trivy/blob/main/.vex/trivy.openvex.json",
      license: {
        name: "Apache-2.0",
        url: "https://www.apache.org/licenses/LICENSE-2.0",
      },
    },
  },
  "security-insights": {
    label: "Security Insights",
    description:
      "VEX data from OpenSSF Security Insights files published by the projects themselves.",
    icon: OpenSSFIcon,
    variant: "secondary",
    legal: {
      attribution:
        "Collected from the security-insights.yml files of open source projects, each under the license of its project",
      sourceUrl: "https://github.com/ossf/security-insights",
    },
  },
};

const REACHABILITY_DATASET = "reachability-analysis";

// one dataset per ecosystem, e.g. reachability-analysis-npm
const reachabilityLook = (ecosystem?: string): DatasetLook => ({
  label: ecosystem
    ? `Reachability analysis (${ecosystem})`
    : "Reachability analysis",
  description:
    "The vulnerable code was found to be unreachable by a call graph analysis by DevGuard.",
  icon: Waypoints,
  variant: "blue",
  legal: {
    attribution: "Computed by the call graph analysis of DevGuard",
    sourceUrl:
      "https://devguard.org/research-development/vexing-npm-Callgraph-Analyse%20f%C3%BCr%20die%20Reduzierung%20von%20False-positives-bei-der-schwachstellenidentifikation-in-javascript.pdf",
    sourceLabel: "Research paper",
  },
});

// The crowdsourced labels name the method, not who recommends, so
// "Recommended by Crowdsourced" would not read.
export const recommendedByDataset = (dataset: string): string => {
  if (dataset.endsWith("crowdsourced-vexing")) {
    return "Recommended by other DevGuard users";
  }
  return isNamedDataset(dataset)
    ? `Recommended by ${datasetLook(dataset).label}`
    : "Recommended by a VEX dataset";
};

// Other sources are uploaded files or upstream URLs, too long for a title.
const isNamedDataset = (dataset: string): boolean =>
  dataset in DATASETS ||
  dataset.endsWith("crowdsourced-vexing") ||
  dataset === REACHABILITY_DATASET ||
  dataset.startsWith(`${REACHABILITY_DATASET}-`);

// A dialog title naming the recommender, with an unnamed source below it.
export const RecommendedByDialogTitle: FunctionComponent<{
  title: string;
  source?: string;
}> = ({ title, source }) => (
  <>
    <DialogTitle>{title}</DialogTitle>
    {source && !isNamedDataset(source) && (
      <DialogDescription className="break-all">{source}</DialogDescription>
    )}
  </>
);

export const datasetLook = (dataset: string): DatasetLook => {
  if (dataset === REACHABILITY_DATASET) {
    return reachabilityLook();
  }
  if (dataset.startsWith(`${REACHABILITY_DATASET}-`)) {
    return reachabilityLook(dataset.slice(REACHABILITY_DATASET.length + 1));
  }
  return (
    DATASETS[dataset] ?? {
      label: dataset,
      description: `Published in the VEX dataset "${dataset}".`,
      icon: Database,
      variant: "secondary",
    }
  );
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
            "w-fit max-w-full cursor-default gap-1 break-normal",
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

export const VexDatasetLegal: FunctionComponent<{
  legal: NonNullable<DatasetLook["legal"]>;
}> = ({ legal }) => (
  // the links must not select the tile
  <p
    onClick={(e) => e.stopPropagation()}
    className="text-xs text-muted-foreground"
  >
    {legal.attribution}
    {legal.license && (
      <>
        {" "}
        under{" "}
        <a
          href={legal.license.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-link hover:underline"
        >
          {legal.license.name}
        </a>
      </>
    )}
    .{" "}
    <a
      href={legal.sourceUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="text-link hover:underline"
    >
      {legal.sourceLabel ?? "Source"}
    </a>
  </p>
);
