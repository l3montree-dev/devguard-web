// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import CustomPagination from "@/components/common/CustomPagination";
import Purl from "@/components/common/Purl";
import CVERainbowBadge from "@/components/CVERainbowBadge";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useLabelList } from "@/hooks/useLabelStatistics";
import { classNames, purlWithVersion } from "@/utils/common";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FunctionComponent } from "react";
import {
  artifactHref,
  assetHref,
  severityCounts,
  type ArtifactStatistics,
} from "@/utils/labelStatistics";

const PAGE_SIZE = 20;
const COLUMNS = [
  { header: "Artifact", width: "w-auto" },
  { header: "Repository", width: "w-[200px]" },
  { header: "Open", width: "w-[160px]" },
  { header: "Known exploited", width: "w-[160px]" },
  { header: "Fixable", width: "w-[110px]" },
  { header: "Quick fix", width: "w-[110px]" },
];

interface Props {
  orgSlug: string;
  projectSlug?: string;
  assetSlug?: string;
  labels: string[];
  mode: "risk" | "cvss";
}

const ArtifactTable: FunctionComponent<Props> = ({
  orgSlug,
  projectSlug,
  assetSlug,
  labels,
  mode,
}) => {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const { data, error } = useLabelList<ArtifactStatistics>(
    "/stats/label-statistics/artifacts/",
    {
      organization: orgSlug,
      projectSlug,
      assetSlug,
      labels,
      page,
      pageSize: PAGE_SIZE,
    },
  );

  if (error) {
    return (
      <p className="text-sm text-muted-foreground">
        Failed to load the artifacts. Please try again later.
      </p>
    );
  }

  return (
    <div>
      <div className="rounded-lg overflow-hidden border">
        <table className="w-full text-left text-sm table-fixed">
          <colgroup>
            {COLUMNS.map(({ header, width }) => (
              <col key={header} className={width} />
            ))}
          </colgroup>
          <thead className="border-b bg-card text-foreground">
            <tr>
              {COLUMNS.map(({ header }) => (
                <th key={header} className="break-normal p-4 text-left">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-sm text-foreground">
            {!data
              ? Array.from(Array(5).keys()).map((el) => (
                  <tr key={el} className="border-b last:border-0">
                    <td className="p-4" colSpan={COLUMNS.length}>
                      <Skeleton className="w-full h-[40px]" />
                    </td>
                  </tr>
                ))
              : data.data.map((artifact, index) => {
                  const href = artifactHref(orgSlug, artifact);
                  return (
                    <tr
                      key={href}
                      className={classNames(
                        "cursor-pointer hover:bg-muted/50 border-b last:border-0",
                        index % 2 !== 0 && "bg-card/50",
                      )}
                      onClick={() => router.push(href)}
                    >
                      <td className="py-3 px-4">
                        <div className="flex min-w-0">
                          <Purl
                            purl={purlWithVersion(
                              artifact.artifactName,
                              artifact.assetVersionName,
                            )}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4 truncate">
                        <Link
                          href={assetHref(orgSlug, artifact)}
                          onClick={(e) => e.stopPropagation()}
                          className="!text-foreground hover:underline"
                        >
                          {artifact.assetName}
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        <CVERainbowBadge
                          {...severityCounts(
                            artifact.openVulnDistribution,
                            mode,
                          )}
                        />
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="outline" className="w-fit">
                          {artifact.knownExploitedVulns}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="outline" className="w-fit">
                          {artifact.fixable}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="outline" className="w-fit">
                          {artifact.quickFixable}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
          </tbody>
        </table>
      </div>
      {data && (
        <div className="mt-4">
          <CustomPagination {...data} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
};

export default ArtifactTable;
