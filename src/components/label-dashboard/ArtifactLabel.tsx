// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import Purl from "@/components/common/Purl";
import { purlWithVersion } from "@/utils/common";
import type { FunctionComponent } from "react";

interface Props {
  artifactName: string;
  assetName: string;
  assetVersionName: string;
}

const ArtifactLabel: FunctionComponent<Props> = ({
  artifactName,
  assetName,
  assetVersionName,
}) => (
  <span className="flex min-w-0 items-center gap-2">
    <Purl purl={purlWithVersion(artifactName, assetVersionName)} />
    <span className="truncate text-xs font-normal text-muted-foreground">
      {assetName}
    </span>
  </span>
);

export default ArtifactLabel;
