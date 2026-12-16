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
import OverviewListItem from "@/components/common/OverviewListItem";
import OverviewListSkeleton from "@/components/common/OverviewListSkeleton";
import CVERainbowBadge from "@/components/CVERainbowBadge";
import { useLabelList } from "@/hooks/useLabelStatistics";
import { TextSelect } from "lucide-react";
import { useState, type FunctionComponent } from "react";
import {
  artifactHref,
  severityCounts,
  type ArtifactStatistics,
} from "@/utils/labelStatistics";

const PAGE_SIZE = 20;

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
        ) : (
          <div className="-my-4 flex flex-col">
            {!data ? (
              <OverviewListSkeleton />
            ) : (
              data.data.map((artifact) => {
                const href = artifactHref(orgSlug, artifact);
                return (
                  <OverviewListItem
                    key={href}
                    href={href}
                    icon={<TextSelect size={20} />}
                    title={artifact.artifactName}
                    badge={
                      <CVERainbowBadge
                        {...severityCounts(artifact.openVulnDistribution, mode)}
                      />
                    }
                    subtitle={`${artifact.assetName} · ${artifact.assetVersionName} · ${artifact.knownExploitedVulns} known exploited · ${artifact.fixable} fixable · ${artifact.quickFixable} quick fix`}
                  />
                );
              })
            )}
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
