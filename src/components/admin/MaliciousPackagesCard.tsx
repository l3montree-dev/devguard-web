// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { FunctionComponent } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import CustomPagination from "@/components/common/CustomPagination";
import {
  ExclamationTriangleIcon,
  ShieldExclamationIcon,
} from "@heroicons/react/24/outline";
import type { InstanceMaliciousPackage } from "@/types/dto";
import type { Paged } from "@/types/view/pagination";

interface Props {
  packages?: Paged<InstanceMaliciousPackage>;
  onPageChange: (page: number) => void;
}

const MaliciousPackagesCard: FunctionComponent<Props> = ({
  packages,
  onPageChange,
}) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2 text-base">
        <ShieldExclamationIcon className="h-5 w-5 text-red-500" />
        Malicious Packages
      </CardTitle>
      <CardDescription>
        Known malicious packages in the dependencies of any SBOM, listed per
        ref.
      </CardDescription>
    </CardHeader>
    <CardContent>
      {!packages ? (
        <Skeleton className="h-[250px] w-full rounded-md" />
      ) : (
        <>
          <div className="mb-4 flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/5 p-4">
            <ExclamationTriangleIcon className="h-8 w-8 shrink-0 text-red-500" />
            <div>
              <p className="text-2xl font-bold tabular-nums">
                {packages.total}
              </p>
              <p className="text-sm text-muted-foreground">
                malicious package occurrence
                {packages.total !== 1 ? "s" : ""} detected across the instance
              </p>
            </div>
          </div>
          <div className="space-y-3">
            {packages.data.map((p) => (
              <div
                key={`${p.maliciousPackageID}/${p.component}/${p.orgSlug}/${p.projectSlug}/${p.assetSlug}/${p.assetVersionName}`}
                className="flex items-center gap-3 rounded-md border p-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-mono text-sm font-medium">
                      {p.component}
                    </span>
                    <Badge variant="outline" className="shrink-0 text-xs">
                      {p.maliciousPackageID}
                    </Badge>
                  </div>
                  <span className="truncate text-xs text-muted-foreground">
                    {p.orgSlug}/{p.projectSlug}/{p.assetName} (
                    {p.assetVersionName})
                  </span>
                </div>
              </div>
            ))}
          </div>
          {packages.total > packages.pageSize && (
            <div className="pt-4">
              <CustomPagination {...packages} onPageChange={onPageChange} />
            </div>
          )}
        </>
      )}
    </CardContent>
  </Card>
);

export default MaliciousPackagesCard;
