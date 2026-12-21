// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { components } from "@/types/api/generated";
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
  { field: "contact", label: "Contact", className: "w-1/4" },
  { field: "state", label: "State", className: "w-32" },
];

const CveSearchResults: FunctionComponent<ImpactSearchProps> = (props) => (
  <ImpactSearchTable<DependencyVulnInArtifact>
    {...props}
    path="/dependency-vulns/"
    columns={COLUMNS}
    emptyText={`No artifact is affected by "${props.search}".`}
    renderRows={(vulns) =>
      vulns.map((vuln) => (
        <tr
          key={`${vuln.id}/${vuln.artifactName}`}
          className="border-b border-border last:border-0 hover:bg-muted/50"
        >
          <td className="p-4">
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
          <td className="p-4">{vuln.state}</td>
        </tr>
      ))
    }
  />
);

export default CveSearchResults;
