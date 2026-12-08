// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import CustomPagination from "@/components/common/CustomPagination";
import CVERainbowBadge from "@/components/CVERainbowBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { useLabelList } from "@/hooks/useLabelStatistics";
import Link from "next/link";
import { useState, type FunctionComponent } from "react";
import {
  artifactHref,
  severityCounts,
  type ArtifactStatistics,
} from "@/utils/labelStatistics";

const PAGE_SIZE = 20;
const COLUMNS = [
  "Artifact",
  "Repository",
  "Open",
  "Known exploited",
  "Fixable",
  "Quick fix",
];

interface Props {
  orgSlug: string;
  projectSlug?: string;
  labels: string[];
  mode: "risk" | "cvss";
}

const ArtifactTable: FunctionComponent<Props> = ({
  orgSlug,
  projectSlug,
  labels,
  mode,
}) => {
  const [page, setPage] = useState(1);
  const { data, error } = useLabelList<ArtifactStatistics>(
    "/stats/label-statistics/artifacts/",
    {
      organization: orgSlug,
      projectSlug,
      labels,
      page,
      pageSize: PAGE_SIZE,
    },
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Artifacts</CardTitle>
        <CardDescription>
          All selected artifacts and their open dependency vulnerabilities
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error ? (
          <p className="text-sm text-muted-foreground">
            Failed to load the artifacts. Please try again later.
          </p>
        ) : !data ? (
          <Skeleton className="h-64 w-full" />
        ) : (
          <div className="overflow-hidden rounded-lg border bg-background">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-card text-foreground">
                  <tr>
                    {COLUMNS.map((column) => (
                      <th
                        key={column}
                        className="whitespace-nowrap p-4 text-left font-medium"
                      >
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="text-foreground">
                  {data.data.map((artifact) => (
                    <tr
                      key={`${artifact.projectSlug}/${artifact.assetSlug}/${artifact.assetVersionName}/${artifact.artifactName}`}
                      className="border-b align-middle last:border-0 even:bg-card/50"
                    >
                      <td className="max-w-xs p-4">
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
                      <td className="p-4">{artifact.assetName}</td>
                      <td className="p-4">
                        <CVERainbowBadge
                          {...severityCounts(
                            artifact.openVulnDistribution,
                            mode,
                          )}
                        />
                      </td>
                      <td className="p-4">{artifact.knownExploitedVulns}</td>
                      <td className="p-4">{artifact.fixable}</td>
                      <td className="p-4">{artifact.quickFixable}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {data && data.total > data.pageSize && (
          <div className="pt-4">
            <CustomPagination {...data} onPageChange={setPage} />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ArtifactTable;
