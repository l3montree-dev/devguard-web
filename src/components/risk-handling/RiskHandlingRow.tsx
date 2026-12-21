// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import type { VulnByPackage } from "@/types/view/vuln";
import { groupBy } from "lodash";
import { useMemo } from "react";
import WarningWithDescription from "../common/WarningWithDescription";
import PackageRow from "../package-table/PackageRow";
import { Badge } from "../ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import CveGroupRows from "./CveGroupRows";
import CvssCell from "./CvssCell";
import FixableBadge from "./FixableBadge";
import SelectionCheckbox from "./SelectionCheckbox";
import SeverityCell from "./SeverityCell";
import {
  hasOpenQuickfix,
  isExploited,
  selectableIds,
  type VulnSelection,
} from "./vulns";

interface Props {
  vulnPackage: VulnByPackage;
  index: number;
  selection?: VulnSelection;
}

const RiskHandlingRow = ({ vulnPackage, index, selection }: Props) => {
  const { packageName, vulns, maxRisk, maxCvss, vulnCount } = vulnPackage;
  const vulnsByCve = useMemo(
    () => Object.entries(groupBy(vulns, "cveID")),
    [vulns],
  );
  const ids = selectableIds(vulns);

  return (
    <PackageRow
      packageName={packageName}
      index={index}
      checkbox={
        selection && (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="flex">
                <SelectionCheckbox
                  ids={ids}
                  selection={selection}
                  ariaLabel={`Select all vulnerabilities of ${packageName}`}
                />
              </span>
            </TooltipTrigger>
            <TooltipContent>
              Select {ids.length === 1 ? "" : "all"} {ids.length} vulnerabilit
              {ids.length === 1 ? "y" : "ies"} of this package
            </TooltipContent>
          </Tooltip>
        )
      }
      badges={
        vulns.some(isExploited) && (
          <WarningWithDescription
            description={
              <>
                <span className="font-bold">
                  A vulnerability in this package is actively exploited!
                </span>
                <br />
                Present in official KEV catalogue. See the details page for more
                information.
              </>
            }
          />
        )
      }
      cells={
        <>
          <SeverityCell risk={maxRisk} />
          <CvssCell cvss={maxCvss} />
          <td className="px-4 py-3">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="w-fit">
                {vulnCount}
              </Badge>
              {vulns.some(hasOpenQuickfix) && (
                <FixableBadge message="A quick fix is available for at least one vulnerability in this package. Expand it to see the affected dependency and the exact upgrade command." />
              )}
            </div>
          </td>
        </>
      }
    >
      {vulnsByCve.map(([cveID, cveVulns]) => (
        <CveGroupRows
          key={cveID}
          cveID={cveID}
          vulns={cveVulns}
          selection={selection}
        />
      ))}
    </PackageRow>
  );
};

export default RiskHandlingRow;
