// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import VulnState from "@/components/common/VulnState";
import type { components } from "@/types/api/generated";
import { classNames } from "@/utils/common";
import { dependencyVulnHref } from "@/utils/labelStatistics";
import Link from "next/link";
import type { FunctionComponent } from "react";
import ArtifactCell from "./ArtifactCell";
import ContactCell from "./ContactCell";
import ImpactSearchTable, { type ImpactSearchProps } from "./ImpactSearchTable";

type DependencyVulnInArtifact =
  components["schemas"]["dtos.DependencyVulnInArtifact"];

const COLUMNS = [
  { field: "cveID", label: "Vulnerability" },
  { field: "artifactName", label: "Artifact", className: "w-1/4" },
  {
    field: "assetName",
    label: "Repository",
    className: "w-1/6",
    sortable: false,
  },
  { field: "contact", label: "Contact", className: "w-1/6" },
  { field: "state", label: "State", className: "w-32" },
];

const CveSearchResults: FunctionComponent<ImpactSearchProps> = (props) => (
  <ImpactSearchTable<DependencyVulnInArtifact>
    {...props}
    path="/dependency-vulns/"
    columns={COLUMNS}
    emptyText={`No artifact is affected by "${props.search}".`}
    renderRows={(vulns) =>
      vulns.map((vuln, index) => (
        <tr
          key={`${vuln.id}/${vuln.artifactName}`}
          className={classNames(
            "border-b last:border-0 hover:bg-muted/50",
            index % 2 !== 0 && "bg-card/50",
          )}
        >
          <td className="px-4 py-3">
            <Link
              href={dependencyVulnHref(props.orgSlug, vuln)}
              className="font-medium !text-foreground hover:underline"
            >
              {vuln.cveID}
            </Link>
          </td>
          <ArtifactCell {...vuln} orgSlug={props.orgSlug} />
          <ContactCell
            contact={vuln.contact}
            description={vuln.contactDescription}
          />
          <td className="px-4 py-3">
            <VulnState state={vuln.state} />
          </td>
        </tr>
      ))
    }
  />
);

export default CveSearchResults;
