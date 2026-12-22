// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useAssetPipeline } from "@/hooks/useAssetPipeline";
import { cn } from "@/lib/utils";
import type {
  AssetPipeline,
  PipelineStepState,
} from "@/types/view/assetPipeline";
import PipelineTimeline from "./PipelineTimeline";

const SEGMENT_CLASSES: Record<PipelineStepState, string> = {
  notRun: "bg-header-foreground/20",
  waiting: "bg-header-foreground/20",
  queued: "bg-primary/50",
  running: "bg-primary motion-safe:animate-pulse",
  retrying: "bg-warning motion-safe:animate-pulse",
  completed: "bg-success",
  failed: "bg-destructive",
};

const PILL = "gap-2 border px-3 text-header-foreground";

export default function AssetPipelineStatus({
  layoutPipeline,
}: {
  layoutPipeline: AssetPipeline | null;
}) {
  const { pipeline, hasNewData, reload } = useAssetPipeline(layoutPipeline);

  if (hasNewData) {
    return (
      <Button
        variant="ghost"
        size="xs"
        onClick={reload}
        title="Background jobs finished. There might be new data."
        className={cn(
          PILL,
          "border-primary/60 bg-primary/15 animate-in fade-in-0 zoom-in-95 hover:bg-primary/25 hover:text-header-foreground",
        )}
      >
        <RefreshCw className="h-3.5 w-3.5" />
        Background jobs finished. Click to reload
      </Button>
    );
  }

  if (!pipeline?.running) return null;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="xs"
          className={cn(
            PILL,
            "border-header-foreground/20 animate-in fade-in-0 hover:bg-header-foreground/10 hover:text-header-foreground",
          )}
        >
          Background jobs running
          <span className="flex items-center gap-0.5" aria-hidden>
            {pipeline.steps.map((step) => (
              <span
                key={step.name}
                className={cn(
                  "h-2.5 w-1 rounded-full transition-colors duration-500",
                  SEGMENT_CLASSES[step.state],
                )}
              />
            ))}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <p className="text-sm font-semibold">Background jobs</p>
        <p className="mb-4 text-xs text-muted-foreground">
          DevGuard is updating this repository. You can keep working.
        </p>
        <PipelineTimeline steps={pipeline.steps} />
      </PopoverContent>
    </Popover>
  );
}
