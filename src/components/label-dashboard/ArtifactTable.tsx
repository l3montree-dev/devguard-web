// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import CVERainbowBadge from "@/components/CVERainbowBadge";
import Link from "next/link";
import type { FunctionComponent } from "react";
import { artifactHref, type ArtifactStatistics } from "./labelStatistics";

interface Props {
  orgSlug: string;
  mode: "risk" | "cvss";
  artifacts: ArtifactStatistics[];
}

const ArtifactTable: FunctionComponent<Props> = ({
  orgSlug,
  mode,
  artifacts,
}) => (
  <Card>
    <CardHeader>
      <CardTitle className="text-base">Artifacts</CardTitle>
      <CardDescription>
        All artifacts with the selected labels and their open dependency
        vulnerabilities
      </CardDescription>
    </CardHeader>
    <CardContent>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">Artifact</th>
              <th className="px-3 py-2 font-medium">Repository</th>
              <th className="px-3 py-2 font-medium">Open</th>
              <th className="px-3 py-2 font-medium">Known exploited</th>
              <th className="px-3 py-2 font-medium">Fixable</th>
              <th className="px-3 py-2 font-medium">Quick fix</th>
            </tr>
          </thead>
          <tbody>
            {artifacts.map((artifact) => (
              <tr
                key={`${artifact.projectSlug}/${artifact.assetSlug}/${artifact.assetVersionName}/${artifact.artifactName}`}
                className="border-b align-middle last:border-0 even:bg-muted/40"
              >
                <td className="max-w-xs px-3 py-2">
                  <Link
                    href={artifactHref(orgSlug, artifact)}
                    className="block truncate font-mono hover:underline"
                  >
                    {artifact.artifactName}
                  </Link>
                  <span className="text-xs text-muted-foreground">
                    {artifact.assetVersionName}
                  </span>
                </td>
                <td className="px-3 py-2">{artifact.assetName}</td>
                <td className="px-3 py-2">
                  <CVERainbowBadge
                    low={
                      mode === "risk"
                        ? artifact.openVulnDistribution.low
                        : artifact.openVulnDistribution.lowCvss
                    }
                    medium={
                      mode === "risk"
                        ? artifact.openVulnDistribution.medium
                        : artifact.openVulnDistribution.mediumCvss
                    }
                    high={
                      mode === "risk"
                        ? artifact.openVulnDistribution.high
                        : artifact.openVulnDistribution.highCvss
                    }
                    critical={
                      mode === "risk"
                        ? artifact.openVulnDistribution.critical
                        : artifact.openVulnDistribution.criticalCvss
                    }
                  />
                </td>
                <td className="px-3 py-2">{artifact.knownExploitedVulns}</td>
                <td className="px-3 py-2">{artifact.fixable}</td>
                <td className="px-3 py-2">{artifact.quickFixable}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </CardContent>
  </Card>
);

export default ArtifactTable;
