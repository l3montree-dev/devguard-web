// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { artifactHref } from "@/utils/labelStatistics";
import Link from "next/link";
import type { FunctionComponent } from "react";

interface Props {
  orgSlug: string;
  projectSlug: string;
  assetSlug: string;
  assetVersionSlug: string;
  assetName: string;
  assetVersionName: string;
  artifactName?: string | null;
}

const ArtifactCell: FunctionComponent<Props> = ({ orgSlug, ...artifact }) => (
  <td className="p-4">
    <Link
      href={artifactHref(orgSlug, artifact)}
      className="font-medium !text-foreground hover:underline"
    >
      {artifact.artifactName}
    </Link>
    <span className="block text-xs text-muted-foreground">
      {artifact.assetName} · {artifact.assetVersionName}
    </span>
  </td>
);

export default ArtifactCell;
