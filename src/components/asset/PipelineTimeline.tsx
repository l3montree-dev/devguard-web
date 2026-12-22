// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import { formatDistanceToNowStrict } from "date-fns";
import { Check, Minus, RotateCw, X } from "lucide-react";

import { cn } from "@/lib/utils";
import type {
  PipelineStep,
  PipelineStepState,
} from "@/types/view/assetPipeline";

const STEP_LABELS: Record<string, string> = {
  DeleteOldAssetVersions: "Clean up old versions",
  SyncAssetDatasets: "Sync datasets",
  FindLicenseRisks: "Find license risks",
  ApplyVEXRules: "Apply VEX rules",
  RecalculateRiskForVulnerabilities: "Recalculate risk",
  ResolveFixedVersions: "Resolve fixed versions",
  SyncTickets: "Sync tickets",
  ResolveDifferencesInTicketState: "Reconcile ticket states",
  CollectStats: "Collect statistics",
  ApplyArtifactLabelRules: "Apply label rules",
};

const NODE_CLASSES: Record<PipelineStepState, string> = {
  notRun: "border-border text-muted-foreground",
  waiting: "border-dashed border-muted-foreground/50",
  queued: "border-primary/60",
  running: "border-primary bg-primary/20",
  retrying: "border-warning bg-warning-muted text-warning",
  completed: "border-success bg-success text-success-foreground",
  failed: "border-destructive bg-destructive text-destructive-foreground",
};

const stepDetail = ({ state, finishedAt }: PipelineStep) => {
  switch (state) {
    case "notRun":
      return "";
    case "retrying":
      return "failed, retrying";
    case "completed":
    case "failed":
      return finishedAt
        ? `${state === "failed" ? "failed " : ""}${formatDistanceToNowStrict(new Date(finishedAt), { addSuffix: true })}`
        : state;
    default:
      return state;
  }
};

const StepIcon = ({ state }: { state: PipelineStepState }) => {
  switch (state) {
    case "completed":
      return <Check className="h-3 w-3" strokeWidth={3} />;
    case "failed":
      return <X className="h-3 w-3" strokeWidth={3} />;
    case "retrying":
      return <RotateCw className="h-3 w-3 motion-safe:animate-spin" />;
    case "running":
      return (
        <>
          <span className="absolute inset-0 rounded-full bg-primary/50 motion-safe:animate-ping" />
          <span className="h-2 w-2 rounded-full bg-primary" />
        </>
      );
    case "notRun":
      return <Minus className="h-3 w-3" />;
    default:
      return null;
  }
};

export default function PipelineTimeline({ steps }: { steps: PipelineStep[] }) {
  return (
    <ol>
      {steps.map((step, index) => (
        <li key={step.name} className="relative flex gap-3 pb-4 last:pb-0">
          {index < steps.length - 1 && (
            <span
              className={cn(
                "absolute bottom-0 left-[9px] top-5 w-0.5",
                step.state === "completed" ? "bg-success/50" : "bg-border",
              )}
            />
          )}
          <span
            className={cn(
              "relative flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-500",
              NODE_CLASSES[step.state],
            )}
          >
            <StepIcon state={step.state} />
          </span>
          <span
            className={cn(
              "flex-1 text-sm leading-5",
              step.state === "running" && "font-semibold",
              (step.state === "waiting" || step.state === "notRun") &&
                "text-muted-foreground",
            )}
          >
            {STEP_LABELS[step.name] ?? step.name}
          </span>
          <span className="text-xs leading-5 text-muted-foreground">
            {stepDetail(step)}
          </span>
        </li>
      ))}
    </ol>
  );
}
