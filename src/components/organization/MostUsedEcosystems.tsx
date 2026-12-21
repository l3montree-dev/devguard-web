// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import EcosystemImage from "@/components/common/EcosystemImage";
import KpiCard from "@/components/label-dashboard/KpiCard";
import Meter from "@/components/label-dashboard/Meter";
import type { EcosystemUsageInOrg } from "@/types/dto";
import { sumBy } from "lodash";
import { useMemo, type FunctionComponent } from "react";

interface Props {
  ecosystems: EcosystemUsageInOrg[];
  className?: string;
}

const MAX_ROWS = 5;

const MostUsedEcosystems: FunctionComponent<Props> = ({
  ecosystems,
  className,
}) => {
  const rows = useMemo(() => {
    const sorted = [...ecosystems].sort(
      (a, b) => b.relativeAmount - a.relativeAmount,
    );
    if (sorted.length <= MAX_ROWS) {
      return sorted;
    }
    const rest = sorted.slice(MAX_ROWS - 1);
    return [
      ...sorted.slice(0, MAX_ROWS - 1),
      {
        ecosystem: "Other",
        relativeAmount: sumBy(rest, "relativeAmount"),
        absoluteAmount: sumBy(rest, "absoluteAmount"),
      },
    ];
  }, [ecosystems]);

  return (
    <KpiCard
      className={className}
      title="Top ecosystems"
      description="Ecosystems of the dependencies of the selected artifacts"
      emptyText={
        ecosystems.length === 0 ? "No ecosystem data available." : undefined
      }
    >
      <ul className="flex flex-col gap-3">
        {rows.map((row) => (
          <li key={row.ecosystem}>
            <div className="mb-1 flex justify-between gap-2 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                <EcosystemImage packageName={row.ecosystem} size={16} />
                <span className="truncate">{row.ecosystem}</span>
              </span>
              <span className="shrink-0 text-muted-foreground">
                {Math.round(row.relativeAmount)}% · {row.absoluteAmount}
              </span>
            </div>
            <Meter
              ratio={row.relativeAmount / 100}
              label={`Share of ${row.ecosystem} dependencies`}
            />
          </li>
        ))}
      </ul>
    </KpiCard>
  );
};

export default MostUsedEcosystems;
