// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import { repoHomeTourSteps } from "@/components/common/tours/repoHomeTour";
import LabelOverview from "@/components/label-dashboard/LabelOverview";
import { useActiveAsset } from "@/hooks/useActiveAsset";
import { useAutoTour } from "@/hooks/useAutoTour";
import useDecodedParams from "@/hooks/useDecodedParams";
import type { FunctionComponent } from "react";

const AssetOverview: FunctionComponent = () => {
  const { organizationSlug, projectSlug, assetSlug } = useDecodedParams() as {
    organizationSlug: string;
    projectSlug: string;
    assetSlug: string;
  };
  const asset = useActiveAsset();
  useAutoTour("repo-home", repoHomeTourSteps);

  return (
    <LabelOverview
      orgSlug={organizationSlug}
      projectSlug={projectSlug}
      assetSlug={assetSlug}
      pageTitle={"Overview (" + asset.name + ")"}
      title="Repository Overview"
    />
  );
};

export default AssetOverview;
