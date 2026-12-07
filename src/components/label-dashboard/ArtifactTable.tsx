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
  mode: "risk" | "cvss";
  artifacts: ArtifactStatistics[];
}

const ArtifactTable: FunctionComponent<Props> = ({
  orgSlug,
  mode,
  artifacts,
}) => {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(artifacts.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageArtifacts = artifacts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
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
                {pageArtifacts.map((artifact) => (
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
                        {...severityCounts(artifact.openVulnDistribution, mode)}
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
        {artifacts.length > PAGE_SIZE && (
          <div className="pt-4">
            <CustomPagination
              data={pageArtifacts}
              page={currentPage}
              pageSize={PAGE_SIZE}
              total={artifacts.length}
              onPageChange={setPage}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ArtifactTable;
