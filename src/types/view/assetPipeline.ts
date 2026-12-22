// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import type { components } from "@/types/api/generated";
import type { Modify } from "@/types/common";

export type PipelineStepState = components["schemas"]["dtos.PipelineStepState"];

// the generated types do not know which fields are nullable
export type PipelineStep = Modify<
  components["schemas"]["dtos.AssetPipelineStepDTO"],
  { startedAt: string | null; finishedAt: string | null }
>;

export type AssetPipeline = Modify<
  components["schemas"]["dtos.AssetPipelineDTO"],
  { lastFinishedJobId: number | null; steps: PipelineStep[] }
>;
