// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

"use client";

import { forwardRef, useImperativeHandle, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { InstanceOverview } from "@/types/dto";
import { Skeleton } from "@/components/ui/skeleton";
import { getSeverityClassNames } from "@/components/common/Severity";
import { classNames, truncateMiddle } from "@/utils/common";
import { DocumentTextIcon } from "@heroicons/react/24/outline";
import {
  ArrowsRightLeftIcon,
  BuildingOffice2Icon,
  FolderOpenIcon,
  LinkIcon,
  TagIcon,
  UsersIcon,
} from "@heroicons/react/20/solid";
import type {
  InstanceDashboardHandle,
  InstanceUsageStatistics,
} from "@/types/view/admin";

import { useAdminQuery } from "@/hooks/useAdminQuery";
import MostCommonCVEs from "@/components/organization/MostCommonCVEs";
import MostUsedComponents from "@/components/organization/MostUsedComponents";
import AverageOpenCodeRisks from "@/components/organization/AverageOpenCodeRisks";
import MaliciousPackagesCard from "./MaliciousPackagesCard";

const MALICIOUS_PACKAGES_PAGE_SIZE = 10;

const formatAvg = (n: number) =>
  n.toLocaleString(undefined, { maximumFractionDigits: 2 });

const SEVERITIES = [
  { key: "critical", label: "Critical" },
  { key: "high", label: "High" },
  { key: "medium", label: "Medium" },
  { key: "low", label: "Low" },
] as const;

const ChartCardSkeleton = () => (
  <Card>
    <CardHeader>
      <Skeleton className="h-4 w-48" />
      <Skeleton className="mt-1 h-3 w-64" />
    </CardHeader>
    <CardContent>
      <Skeleton className="h-[250px] w-full rounded-md" />
    </CardContent>
  </Card>
);

const OverviewCards = ({ overview }: { overview: InstanceOverview }) => {
  const avgByCvss = overview.averageOpenVulnsPerOrg;
  const avgValue: Record<(typeof SEVERITIES)[number]["key"], number> = {
    critical: avgByCvss.cvssAvgCritical,
    high: avgByCvss.cvssAvgHigh,
    medium: avgByCvss.cvssAvgMedium,
    low: avgByCvss.cvssAvgLow,
  };

  const maxProjectTotal = overview.topVulnerableProjects.reduce(
    (max, p) => Math.max(max, p.critical + p.high + p.medium + p.low),
    0,
  );

  return (
    <>
      {/* Row 1: Avg open vulns per org (by risk) + Top vulnerable projects */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Avg. Open Vulnerabilities per Organisation
            </CardTitle>
            <CardDescription>
              Mean number of open vulnerabilities per organisation, by CVSS
              severity.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {SEVERITIES.map(({ key, label }) => (
                <div
                  key={key}
                  className="flex flex-col gap-2 rounded-md border p-3"
                >
                  <span className="text-xl font-semibold tabular-nums">
                    {formatAvg(avgValue[key])}
                  </span>
                  <span
                    className={classNames(
                      "w-fit rounded-full px-2 py-1 text-xs font-medium",
                      getSeverityClassNames(label.toUpperCase(), false),
                    )}
                  >
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top Vulnerable Projects</CardTitle>
            <CardDescription>
              Projects with the most open vulnerabilities across the instance.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {overview.topVulnerableProjects.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No vulnerable projects.
              </p>
            ) : (
              <div className="space-y-3">
                {overview.topVulnerableProjects.map((p) => {
                  const total = p.critical + p.high + p.medium + p.low;
                  return (
                    <div key={p.slug} className="flex items-end gap-3">
                      <div className="min-w-0 flex-1">
                        <span className="truncate text-sm font-medium">
                          {truncateMiddle(p.name, 55)}
                        </span>
                        <div className="mt-1 h-2 w-full overflow-hidden rounded-xs bg-secondary">
                          <div
                            className="h-full rounded-xs bg-primary/70"
                            style={{
                              width: `${maxProjectTotal > 0 ? (total / maxProjectTotal) * 100 : 0}%`,
                            }}
                          />
                        </div>
                      </div>
                      <span
                        className="text-right text-sm font-medium tabular-nums"
                        style={{
                          minWidth: `${String(maxProjectTotal).length}ch`,
                        }}
                      >
                        {total}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Top CVEs + Top components (reused org components) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <MostCommonCVEs topCVEs={overview.topCVEs} />
        <MostUsedComponents topComponents={overview.topComponents} />
      </div>
    </>
  );
};

export default forwardRef<InstanceDashboardHandle>(
  function InstanceDashboard(_, ref) {
    const [maliciousPackagesPage, setMaliciousPackagesPage] = useState(1);
    const usageQuery = useAdminQuery("/admin/statistics/usage/");
    const overviewQuery = useAdminQuery("/admin/statistics/vulnerabilities/");
    const maliciousPackagesQuery = useAdminQuery(
      "/admin/statistics/malicious-packages/",
      {
        params: {
          query: {
            page: maliciousPackagesPage,
            pageSize: MALICIOUS_PACKAGES_PAGE_SIZE,
          },
        },
      },
      { keepPreviousData: true },
    );

    useImperativeHandle(
      ref,
      () => ({
        refresh: () => {
          usageQuery.mutate();
          overviewQuery.mutate();
          maliciousPackagesQuery.mutate();
        },
      }),
      [usageQuery, overviewQuery, maliciousPackagesQuery],
    );

    if (
      usageQuery.error ||
      overviewQuery.error ||
      maliciousPackagesQuery.error
    ) {
      return (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <p className="text-sm text-destructive">
              Failed to fetch instance statistics.
            </p>
          </CardContent>
        </Card>
      );
    }

    const usage = usageQuery.data as unknown as
      InstanceUsageStatistics | undefined;
    const overview = overviewQuery.data;

    const summaryCards: {
      icon: typeof UsersIcon;
      label: string;
      value?: number;
      hint: string;
    }[] = [
      {
        icon: UsersIcon,
        label: "Users",
        value: usage?.NumberOfUsers,
        hint: "Registered users on this instance",
      },
      {
        icon: BuildingOffice2Icon,
        label: "Organisations",
        value: usage?.NumberOfOrganizations,
        hint: "Total created organisations",
      },
      {
        icon: FolderOpenIcon,
        label: "Active Projects",
        value: usage?.NumberOfProjects,
        hint: "Projects with min. 1 Asset across all organisations",
      },
      {
        icon: TagIcon,
        label: "Asset Versions",
        value: usage?.NumberOfAssetVersions,
        hint: "Total asset versions across projects",
      },
      {
        icon: ArrowsRightLeftIcon,
        label: "Ticket Sync Option",
        value: usage?.NumberOfTicketSyncedProjects,
        hint: "Projects with ticket sync option available",
      },
      {
        icon: LinkIcon,
        label: "GitLab Integration",
        value: usage?.NumberOfProjectsWithGitlabIntegration,
        hint: "Projects with a GitLab integration",
      },
      {
        icon: DocumentTextIcon,
        label: "Assets with SBOM",
        value: usage?.NumberOfAssetsWithSBOM,
        hint: "Active assets with at least one uploaded SBOM",
      },
    ];

    return (
      <div className="flex flex-col gap-4">
        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {summaryCards.map(({ icon: Icon, label, value, hint }) => (
            <Card key={label}>
              <CardHeader>
                <CardDescription className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  {label}
                </CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums">
                  {value === undefined ? (
                    <Skeleton className="h-7 w-16" />
                  ) : (
                    value.toLocaleString()
                  )}
                </CardTitle>
              </CardHeader>
              <CardFooter className="text-sm text-muted-foreground">
                {hint}
              </CardFooter>
            </Card>
          ))}
        </div>

        {overview ? (
          <OverviewCards overview={overview} />
        ) : (
          [1, 2].map((row) => (
            <div key={row} className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <ChartCardSkeleton />
              <ChartCardSkeleton />
            </div>
          ))
        )}

        {/* Row 3: Avg open code risks (reused) + Malicious packages */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {overview ? (
            <AverageOpenCodeRisks amount={overview.averageOpenCodeRisks} />
          ) : (
            <ChartCardSkeleton />
          )}
          <MaliciousPackagesCard
            packages={maliciousPackagesQuery.data}
            onPageChange={setMaliciousPackagesPage}
          />
        </div>
      </div>
    );
  },
);
