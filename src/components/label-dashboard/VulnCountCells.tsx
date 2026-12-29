// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import CVERainbowBadge from "@/components/CVERainbowBadge";
import { Badge } from "@/components/ui/badge";
import { severityCounts, type VulnCounts } from "@/utils/labelStatistics";
import type { FunctionComponent } from "react";

interface Props {
  counts: VulnCounts;
  mode: "risk" | "cvss";
}

const VulnCountCells: FunctionComponent<Props> = ({ counts, mode }) => (
  <>
    <td className="py-3 px-4">
      <CVERainbowBadge {...severityCounts(counts.openVulnDistribution, mode)} />
    </td>
    {[counts.knownExploitedVulns, counts.fixable, counts.quickFixable].map(
      (count, column) => (
        <td key={column} className="py-3 px-4">
          <Badge variant="outline" className="w-fit">
            {count}
          </Badge>
        </td>
      ),
    )}
  </>
);

export default VulnCountCells;
