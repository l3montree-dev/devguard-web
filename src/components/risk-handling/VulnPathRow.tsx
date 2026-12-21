// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import DependencyPath from "@/components/common/DependencyPath";
import type { VulnWithCVE } from "@/types/view/vuln";
import { stateLabels } from "@/utils/common";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CvssCell from "./CvssCell";
import FixableBadge from "./FixableBadge";
import { isInteractiveTarget } from "@/utils/mouseEvents";
import SelectionCheckbox from "./SelectionCheckbox";
import SeverityCell from "./SeverityCell";
import { hasOpenQuickfix, type VulnSelection } from "./vulns";

interface Props {
  vuln: VulnWithCVE;
  href: string;
  selection?: VulnSelection;
}

const VulnPathRow = ({ vuln, href, selection }: Props) => {
  const router = useRouter();
  const path = vuln.vulnerabilityPath;

  return (
    <tr
      className="cursor-pointer border-b border-border last:border-0 hover:bg-muted/50"
      onClick={(e) => {
        if (!isInteractiveTarget(e)) router.push(href);
      }}
    >
      <td className="py-3 pl-[72px] pr-4">
        <div className="flex items-center gap-3">
          {selection && (
            <SelectionCheckbox
              className="ml-6"
              ids={[vuln.id]}
              selection={selection}
              ariaLabel="Select vulnerability path"
            />
          )}
          <Link
            href={href}
            className="flex min-w-0 flex-1 items-center gap-2 !text-foreground"
          >
            <span className="shrink-0 text-xs text-muted-foreground">
              {vuln.state !== "open" && (
                <>{stateLabels[vuln.state] ?? vuln.state}, </>
              )}
              {path.length === 1 ? "Direct" : `${path.length} hops`}
            </span>
            <DependencyPath path={path} collapsed />
          </Link>
        </div>
      </td>
      <SeverityCell risk={vuln.riskAssessment} />
      <CvssCell cvss={vuln.cve?.cvss} />
      <td className="px-4 py-3">
        {hasOpenQuickfix(vuln) && (
          <FixableBadge message="A quick fix is available: this vulnerability can be resolved by a direct dependency update. Consider prioritizing it as it can be resolved faster. Open the vulnerability to see the exact upgrade command." />
        )}
      </td>
    </tr>
  );
};

export default VulnPathRow;
