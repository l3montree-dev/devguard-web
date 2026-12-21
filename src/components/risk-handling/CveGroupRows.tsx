// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import useDecodedPathname from "@/hooks/useDecodedPathname";
import type { VulnWithCVE } from "@/types/view/vuln";
import { LinkBreak2Icon } from "@radix-ui/react-icons";
import WarningWithDescription from "../common/WarningWithDescription";
import VulnRow from "../package-table/VulnRow";
import { Badge } from "../ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import CvssCell from "./CvssCell";
import FixableBadge from "./FixableBadge";
import SelectionCheckbox from "./SelectionCheckbox";
import SeverityCell from "./SeverityCell";
import VulnPathRow from "./VulnPathRow";
import {
  hasOpenQuickfix,
  isExploited,
  selectableIds,
  type VulnSelection,
} from "./vulns";

interface Props {
  cveID: string;
  vulns: VulnWithCVE[];
  selection?: VulnSelection;
}

const CveGroupRows = ({ cveID, vulns, selection }: Props) => {
  const pathname = useDecodedPathname();

  const sortedVulns = vulns.toSorted(
    (a, b) => b.riskAssessment - a.riskAssessment,
  );
  const topVuln = sortedVulns[0];
  const isPathExplosion = topVuln.vulnerabilityPath.length === 0;
  const opensDirectly = isPathExplosion || vulns.length === 1;
  const vulnHref = (vuln: VulnWithCVE) =>
    pathname + "/../dependency-risks/" + vuln.id;

  return (
    <VulnRow
      name={cveID}
      href={opensDirectly ? vulnHref(topVuln) : undefined}
      checkbox={
        selection && (
          <SelectionCheckbox
            ids={selectableIds(vulns)}
            selection={selection}
            ariaLabel={`Select all paths of ${cveID}`}
          />
        )
      }
      badges={
        <>
          {isPathExplosion ? (
            <Tooltip>
              <TooltipTrigger>
                <Badge variant="outline" className="gap-1 text-xs">
                  <LinkBreak2Icon className="h-3 w-3" />
                  Path Explosion
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <p className="max-w-xs">
                  This vulnerability has too many dependency paths to display
                  individually. Click the CVE ID to view details and manage this
                  vulnerability.
                </p>
              </TooltipContent>
            </Tooltip>
          ) : (
            vulns.length > 1 && (
              <Badge variant="outline" className="text-xs">
                {vulns.length} paths
              </Badge>
            )
          )}
          {isExploited(topVuln) && (
            <WarningWithDescription
              description={
                <>
                  <span className="font-bold">
                    This vulnerability is known to be actively exploited!
                  </span>
                  <br />
                  Present in official KEV catalogue. See the details page for
                  more information.
                </>
              }
            />
          )}
        </>
      }
      cells={
        <>
          <SeverityCell risk={topVuln.riskAssessment} />
          <CvssCell cvss={topVuln.cve?.cvss} />
          <td className="px-4 py-3">
            {vulns.some(hasOpenQuickfix) && (
              <FixableBadge
                message={
                  opensDirectly
                    ? "A quick fix is available for this vulnerability. Open it to see the exact upgrade command."
                    : "A quick fix is available for one of this vulnerability's dependency paths. Expand it to find the affected path and the upgrade command."
                }
              />
            )}
          </td>
        </>
      }
    >
      {opensDirectly
        ? undefined
        : sortedVulns.map((vuln) => (
            <VulnPathRow
              key={vuln.id}
              vuln={vuln}
              href={vulnHref(vuln)}
              selection={vuln.state === "fixed" ? undefined : selection}
            />
          ))}
    </VulnRow>
  );
};

export default CveGroupRows;
