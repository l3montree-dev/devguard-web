// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import CustomPagination from "@/components/common/CustomPagination";
import CVERainbowBadge from "@/components/CVERainbowBadge";
import GroupRows, { countLabel } from "@/components/package-table/GroupRows";
import LeafRow from "@/components/package-table/LeafRow";
import PackageRow from "@/components/package-table/PackageRow";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { labelListUrl, useLabelList } from "@/hooks/useLabelStatistics";
import type { Group, GroupWithItems } from "@/types/view/group";
import { purlWithVersion } from "@/utils/common";
import Link from "next/link";
import { useState, type FunctionComponent } from "react";
import {
  artifactHref,
  assetHref,
  refHref,
  severityCounts,
  type ArtifactStatistics,
} from "@/utils/labelStatistics";
import PurlLinkCell from "./PurlLinkCell";

// assets are keyed by projectSlug/assetSlug
const assetLocation = (key: string) => {
  const [projectSlug, assetSlug] = key.split("/");
  return { projectSlug, assetSlug };
};

const ASSET_VERSIONS_PATH = "/stats/label-statistics/artifacts/asset-versions/";
const PAGE_SIZE = 20;
const COLUMNS = [
  { header: "Artifact", width: "w-auto" },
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
  const [page, setPage] = useState(1);
  const scope = { organization: orgSlug, projectSlug, assetSlug, labels };
  // an asset scope has a single asset, its asset versions are listed directly
  const assetPath = assetSlug && `${projectSlug}/${assetSlug}`;
  const { data, error } = useLabelList<Group>(
    assetPath ? ASSET_VERSIONS_PATH : "/stats/label-statistics/artifacts/",
    {
      ...scope,
      page,
      pageSize: PAGE_SIZE,
      query: assetPath ? { asset: assetPath } : undefined,
    },
  );

  const artifactCells = (artifact: ArtifactStatistics) => (
    <>
      <PurlLinkCell
        href={artifactHref(orgSlug, artifact)}
        purl={purlWithVersion(artifact.artifactName, artifact.assetVersionName)}
      />
      <td className="py-3 px-4">
        <CVERainbowBadge
          {...severityCounts(artifact.openVulnDistribution, mode)}
        />
      </td>
      {[
        artifact.knownExploitedVulns,
        artifact.fixable,
        artifact.quickFixable,
      ].map((count, column) => (
        <td key={column} className="py-3 px-4">
          <Badge variant="outline" className="w-fit">
            {count}
          </Badge>
        </td>
      ))}
    </>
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
            {!data ? (
              Array.from(Array(5).keys()).map((el) => (
                <tr key={el} className="border-b last:border-0">
                  <td className="p-4" colSpan={COLUMNS.length}>
                    <Skeleton className="w-full h-[40px]" />
                  </td>
                </tr>
              ))
            ) : assetPath ? (
              (data.data as GroupWithItems<ArtifactStatistics>[]).map(
                (ref, index) => (
                  <PackageRow
                    key={ref.key}
                    packageName={ref.key}
                    index={index}
                    colSpan={COLUMNS.length}
                    name={
                      <Link
                        href={refHref(orgSlug, ref.items[0])}
                        onClick={(e) => e.stopPropagation()}
                        className="font-medium !text-foreground hover:underline"
                      >
                        {ref.items[0].assetVersionName}
                      </Link>
                    }
                    badges={
                      <Badge variant="outline">
                        {countLabel(["artifact", "artifacts"], ref.total)}
                      </Badge>
                    }
                  >
                    {ref.items.map((artifact) => (
                      <LeafRow key={artifactHref(orgSlug, artifact)} shallow>
                        {artifactCells(artifact)}
                      </LeafRow>
                    ))}
                  </PackageRow>
                ),
              )
            ) : (
              <GroupRows<ArtifactStatistics>
                groups={data.data}
                columnCount={COLUMNS.length}
                childrenUrl={(asset, childPage) =>
                  labelListUrl(ASSET_VERSIONS_PATH, {
                    ...scope,
                    page: childPage,
                    pageSize: 10,
                    query: { asset },
                  })
                }
                countLabel={["ref", "refs"]}
                renderGroup={(asset) => ({
                  name: (
                    <Link
                      href={assetHref(orgSlug, assetLocation(asset.key))}
                      onClick={(e) => e.stopPropagation()}
                      className="font-medium !text-foreground hover:underline"
                    >
                      {asset.key}
                    </Link>
                  ),
                })}
                subgroup={{
                  countLabel: ["artifact", "artifacts"],
                  render: ({ items: [artifact] }) => ({
                    name: artifact.assetVersionName,
                    href: refHref(orgSlug, artifact),
                  }),
                }}
                renderItem={artifactCells}
                itemKey={(artifact) => artifactHref(orgSlug, artifact)}
              />
            )}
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
