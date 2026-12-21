// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import Purl from "@/components/common/Purl";
import Severity from "@/components/common/Severity";
import VulnState from "@/components/common/VulnState";
import GroupRows from "@/components/package-table/GroupRows";
import { labelListUrl } from "@/hooks/useLabelStatistics";
import type { components } from "@/types/api/generated";
import type { Group } from "@/types/view/group";
import { dependencyVulnHref } from "@/utils/labelStatistics";
import Link from "next/link";
import type { FunctionComponent } from "react";
import ArtifactCell from "./ArtifactCell";
import ContactCell from "./ContactCell";
import ImpactSearchTable, { type ImpactSearchProps } from "./ImpactSearchTable";

type DependencyVulnInArtifact =
  components["schemas"]["dtos.DependencyVulnInArtifact"];

const COLUMNS = [
  { field: "key", label: "Vulnerability" },
  {
    field: "artifactName",
    label: "Artifact",
    className: "w-1/4",
    sortable: false,
  },
  {
    field: "assetName",
    label: "Repository",
    className: "w-1/6",
    sortable: false,
  },
  { field: "contact", label: "Contact", className: "w-1/6", sortable: false },
  { field: "state", label: "State", className: "w-32", sortable: false },
];

const CveSearchResults: FunctionComponent<ImpactSearchProps> = (props) => (
  <ImpactSearchTable<Group>
    {...props}
    path="/dependency-vulns/cves/"
    columns={COLUMNS}
    emptyText={`No artifact is affected by "${props.search}".`}
    renderRows={(cves) => (
      <GroupRows<DependencyVulnInArtifact>
        key={props.search}
        groups={cves}
        columnCount={COLUMNS.length}
        childrenUrl={(cveID, page) =>
          labelListUrl("/dependency-vulns/", {
            organization: props.orgSlug,
            projectSlug: props.projectSlug,
            labels: props.labels,
            search: props.search,
            page,
            pageSize: 10,
            query: { cve: cveID },
          })
        }
        countLabel={["artifact", "artifacts"]}
        renderGroup={(group) => ({
          name: <span className="font-medium">{group.key}</span>,
          badges: <Severity risk={group.maxRisk ?? 0} />,
        })}
        renderItem={(vuln) => (
          <>
            <td className="px-4 py-3">
              <Link
                href={dependencyVulnHref(props.orgSlug, vuln)}
                className="flex min-w-0 !text-foreground hover:underline"
              >
                <Purl purl={vuln.componentPurl} />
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
          </>
        )}
        itemKey={(vuln) => `${vuln.id}/${vuln.artifactName}`}
      />
    )}
  />
);

export default CveSearchResults;
