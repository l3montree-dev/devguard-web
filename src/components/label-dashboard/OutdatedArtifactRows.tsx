// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { formatDate } from "@/utils/format";
import { artifactHref, type OutdatedArtifact } from "@/utils/labelStatistics";
import type { FunctionComponent } from "react";
import ArtifactCell from "./ArtifactCell";

interface Props {
  orgSlug: string;
  artifacts: OutdatedArtifact[];
}

const OutdatedArtifactRows: FunctionComponent<Props> = ({
  orgSlug,
  artifacts,
}) =>
  artifacts.map((artifact) => (
    <tr
      key={artifactHref(orgSlug, artifact)}
      className="border-b last:border-0 hover:bg-muted/50"
    >
      <ArtifactCell {...artifact} orgSlug={orgSlug} />
      <td className="px-4 py-3 text-muted-foreground">
        {artifact.lastSbomAt ? formatDate(artifact.lastSbomAt) : "Never"}
      </td>
    </tr>
  ));

export default OutdatedArtifactRows;
