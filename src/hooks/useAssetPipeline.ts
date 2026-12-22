// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { useEffect } from "react";

import { useApiQueryWithTransformer } from "@/hooks/useApiQuery";
import { useAssetScope } from "@/hooks/useAssetScope";
import type { AssetPipeline } from "@/types/view/assetPipeline";

const RUNNING_INTERVAL_MS = 3_000;
const IDLE_INTERVAL_MS = 30_000;

// layoutPipeline is the status at the time the layout loaded its data - every
// job which finished afterwards might have changed that data.
export const useAssetPipeline = (layoutPipeline: AssetPipeline | null) => {
  const scope = useAssetScope();

  const { data: pipeline, mutate: mutatePipeline } = useApiQueryWithTransformer(
    "/organizations/{organization}/projects/{projectSlug}/assets/{assetSlug}/pipeline/",
    (response) => response as AssetPipeline,
    { params: { path: scope } },
    {
      fallbackData: layoutPipeline ?? undefined,
      refreshInterval: (latest) =>
        latest?.running ? RUNNING_INTERVAL_MS : IDLE_INTERVAL_MS,
    },
  );

  // a cached status older than the layout would look like a newly finished job
  useEffect(() => {
    if (layoutPipeline) mutatePipeline(layoutPipeline, { revalidate: false });
  }, [layoutPipeline, mutatePipeline]);

  const hasNewData =
    layoutPipeline !== null &&
    pipeline !== undefined &&
    !pipeline.running &&
    pipeline.lastFinishedJobId !== null &&
    // not >: a long running job can finish after jobs with a higher id
    pipeline.lastFinishedJobId !== layoutPipeline.lastFinishedJobId;

  // router.refresh() is not enough: ClientContextWrapper keeps its first value
  const reload = () => window.location.reload();

  return { pipeline, hasNewData, reload };
};
