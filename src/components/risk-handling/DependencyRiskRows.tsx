// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import GroupRows, {
  groupChildrenUrl,
} from "@/components/package-table/GroupRows";
import useDecodedPathname from "@/hooks/useDecodedPathname";
import { hasFlag, type Group, type GroupWithItems } from "@/types/view/group";
import type { VulnWithCVE } from "@/types/view/vuln";
import { isInteractiveTarget } from "@/utils/mouseEvents";
import { LinkBreak2Icon } from "@radix-ui/react-icons";
import { useRouter } from "next/navigation";
import WarningWithDescription from "../common/WarningWithDescription";
import { Badge } from "../ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import CvssCell from "./CvssCell";
import FixableBadge from "./FixableBadge";
import SelectionCheckbox from "./SelectionCheckbox";
import SeverityCell from "./SeverityCell";
import VulnPathCells from "./VulnPathCells";
import { selectableIds, type VulnSelection } from "./vulns";

interface Props {
  packages: Group[];
  // the packages path of the list, the CVEs of a package are loaded below it
  path: string;
  query: URLSearchParams;
  columnCount: number;
  selection?: VulnSelection;
}

const ExploitedWarning = ({ subject }: { subject: string }) => (
  <WarningWithDescription
    description={
      <>
        <span className="font-bold">{subject} actively exploited!</span>
        <br />
        Present in official KEV catalogue. See the details page for more
        information.
      </>
    }
  />
);

const PathExplosionBadge = () => (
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
);

const selectionState = (
  ids: string[],
  packageName: string,
  selection: VulnSelection,
) => {
  const selectedCount = ids.filter((id) =>
    selection.isSelected(id, packageName),
  ).length;
  return selectedCount === 0
    ? false
    : selectedCount === ids.length
      ? true
      : "indeterminate";
};

const DependencyRiskRows = ({
  packages,
  path,
  query,
  columnCount,
  selection,
}: Props) => {
  const router = useRouter();
  const pathname = useDecodedPathname();
  const vulnHref = (vuln: VulnWithCVE) =>
    pathname + "/../dependency-risks/" + vuln.id;

  const renderCve = (cve: GroupWithItems<VulnWithCVE>, packageName: string) => {
    // the items are ordered by risk, the first one represents the CVE
    const topVuln = cve.items[0];
    const isPathExplosion = topVuln?.vulnerabilityPath.length === 0;
    const opensDirectly = isPathExplosion || cve.items.length === 1;
    const ids = selectableIds(cve.items);

    return {
      href: opensDirectly && topVuln ? vulnHref(topVuln) : undefined,
      expandable: !opensDirectly,
      checkbox: selection && ids.length > 0 && (
        <SelectionCheckbox
          checked={selectionState(ids, packageName, selection)}
          onToggle={() => selection.toggle(ids, packageName)}
          ariaLabel={`Select all paths of ${cve.key}`}
        />
      ),
      badges: (
        <>
          {isPathExplosion ? (
            <PathExplosionBadge />
          ) : (
            cve.total > 1 && (
              <Badge variant="outline" className="text-xs">
                {cve.total} paths
              </Badge>
            )
          )}
          {hasFlag(cve, "exploited") && (
            <ExploitedWarning subject="This vulnerability is known to be" />
          )}
        </>
      ),
      cells: (
        <>
          <SeverityCell risk={cve.maxRisk ?? 0} />
          <CvssCell cvss={cve.maxCvss} />
          <td className="px-4 py-3">
            {hasFlag(cve, "fixable") && (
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
      ),
    };
  };

  return (
    <GroupRows<VulnWithCVE>
      groups={packages}
      columnCount={columnCount}
      childrenUrl={(packageName, page) =>
        groupChildrenUrl(`${path}vulns/`, query, "package", packageName, page)
      }
      renderGroup={(group) => ({
        checkbox: selection && (
          <SelectionCheckbox
            checked={selection.packageState(group.key)}
            onToggle={() => selection.togglePackage(group.key)}
            ariaLabel={`Select all vulnerabilities of ${group.key}`}
          />
        ),
        badges: hasFlag(group, "exploited") && (
          <ExploitedWarning subject="A vulnerability in this package is" />
        ),
        cells: (
          <>
            <SeverityCell risk={group.maxRisk ?? 0} />
            <CvssCell cvss={group.maxCvss} />
            <td className="px-4 py-3">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="w-fit">
                  {group.total}
                </Badge>
                {hasFlag(group, "fixable") && (
                  <FixableBadge message="A quick fix is available for at least one vulnerability in this package. Expand it to see the affected dependency and the exact upgrade command." />
                )}
              </div>
            </td>
          </>
        ),
      })}
      subgroup={{ emptyName: "Unknown CVE", render: renderCve }}
      renderItem={(vuln, packageName) => (
        <VulnPathCells
          vuln={vuln}
          href={vulnHref(vuln)}
          checkbox={
            selection &&
            vuln.state !== "fixed" && (
              <SelectionCheckbox
                className="ml-6"
                checked={selection.isSelected(vuln.id, packageName)}
                onToggle={() => selection.toggle([vuln.id], packageName)}
                ariaLabel="Select vulnerability path"
              />
            )
          }
        />
      )}
      itemKey={(vuln) => vuln.id}
      onItemClick={(vuln, event) => {
        if (!isInteractiveTarget(event)) router.push(vulnHref(vuln));
      }}
    />
  );
};

export default DependencyRiskRows;
