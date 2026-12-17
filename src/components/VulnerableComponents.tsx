// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ComponentRisk } from "@/types/view/component";
import { beautifyPurl, extractVersion } from "@/utils/common";
import { severityCounts } from "@/utils/labelStatistics";
import { useMemo } from "react";
import { sortRisk } from "../utils/view";
import EcosystemImage from "./common/EcosystemImage";
import OverviewListItem from "./common/OverviewListItem";
import OverviewListSkeleton from "./common/OverviewListSkeleton";
import CVERainbowBadge from "./CVERainbowBadge";
import Link from "next/link";
import { useActiveOrg } from "../hooks/useActiveOrg";
import { useActiveProject } from "../hooks/useActiveProject";
import { useActiveAsset } from "../hooks/useActiveAsset";
import { useActiveAssetVersion } from "../hooks/useActiveAssetVersion";
import { useSearchParams } from "next/navigation";

export function VulnerableComponents({
  data,
  mode,
  isLoading,
}: {
  data?: ComponentRisk;
  isLoading: boolean;
  mode: "risk" | "cvss";
}) {
  const org = useActiveOrg();
  const project = useActiveProject();
  const asset = useActiveAsset();
  const assetVersion = useActiveAssetVersion();

  const searchParams = useSearchParams();
  const artifactName = searchParams?.get("artifact") ?? "";

  const d = useMemo(() => {
    if (!data) {
      return [];
    }
    const sorter = sortRisk(mode);
    return Object.entries(data)
      .toSorted((a, b) => sorter(a[1], b[1]))
      .map(([componentName, risk]) => ({
        componentName,
        risk,
      }));
  }, [mode, data]);

  return (
    <Card className="col-span-2">
      <CardHeader>
        <CardTitle className="relative text-base w-full">
          Vulnerable Components
          <Link
            href={
              `/${org?.slug}/projects/${project?.slug}/assets/${asset?.slug}/refs/${assetVersion?.slug}/dependency-risks` +
              (artifactName ? `?artifact=${artifactName}` : "")
            }
            className="absolute right-0 top-0 text-xs !text-muted-foreground"
          >
            See all
          </Link>
        </CardTitle>
        <CardDescription>
          The following components have the highest risk score
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex -my-4 flex-col">
          {isLoading ? (
            <OverviewListSkeleton />
          ) : !d.length ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-1 py-10 text-center">
              <span className="text-sm font-semibold">
                No vulnerable components
              </span>
              <span className="text-sm text-muted-foreground">
                Components appear once a SBOM has been scanned
              </span>
            </div>
          ) : (
            d.slice(0, 5).map((item) => {
              const componentName = beautifyPurl(item.componentName);
              return (
                <OverviewListItem
                  key={item.componentName}
                  href={`/${org?.slug}/projects/${project?.slug}/assets/${asset?.slug}/refs/${assetVersion?.slug}/dependency-risks?search=${encodeURIComponent(componentName)}`}
                  icon={
                    <EcosystemImage
                      size={20}
                      packageName={item.componentName}
                    />
                  }
                  title={componentName}
                  badge={
                    <CVERainbowBadge {...severityCounts(item.risk, mode)} />
                  }
                  subtitle={`Version ${extractVersion(item.componentName)}`}
                />
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}
