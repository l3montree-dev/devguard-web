// Copyright 2025 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later
"use client";

import { useAssetMenu } from "@/hooks/useAssetMenu";
import type { AssetPipeline } from "@/types/view/assetPipeline";
import AssetPipelineStatus from "../asset/AssetPipelineStatus";
import AssetTitle from "./AssetTitle";
import DynamicHeader from "./DynamicHeader";

export default function AssetHeader({
  pipeline,
}: {
  pipeline: AssetPipeline | null;
}) {
  const menu = useAssetMenu();

  return (
    <DynamicHeader
      z={4}
      Title={<AssetTitle />}
      Status={<AssetPipelineStatus layoutPipeline={pipeline} />}
      menu={menu}
    />
  );
}
