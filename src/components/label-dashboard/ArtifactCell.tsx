// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import Purl from "@/components/common/Purl";
import { purlWithVersion } from "@/utils/common";
import { artifactHref, assetHref } from "@/utils/labelStatistics";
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
  <>
    <td className="py-3 px-4">
      <Link
        href={artifactHref(orgSlug, artifact)}
        className="flex min-w-0 !text-foreground"
      >
        <Purl
          purl={purlWithVersion(
            artifact.artifactName ?? "",
            artifact.assetVersionName,
          )}
        />
      </Link>
    </td>
    <td className="py-3 px-4 truncate">
      <Link
        href={assetHref(orgSlug, artifact)}
        className="!text-foreground hover:underline"
      >
        {artifact.assetName}
      </Link>
    </td>
  </>
);

export default ArtifactCell;
