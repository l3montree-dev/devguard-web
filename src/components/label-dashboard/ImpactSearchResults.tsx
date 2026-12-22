// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import VulnState from "@/components/common/VulnState";
import GroupRows from "@/components/package-table/GroupRows";
import CvssCell from "@/components/risk-handling/CvssCell";
import SeverityCell from "@/components/risk-handling/SeverityCell";
import { Badge } from "@/components/ui/badge";
import type { AttentionScope } from "@/hooks/useAttentionList";
import { labelListUrl } from "@/hooks/useLabelStatistics";
import type { Group } from "@/types/view/group";
import type { ViewMode } from "@/types/view/navigation";
import {
  artifactHref,
  dependencyVulnHref,
  type ImpactOccurrence,
} from "@/utils/labelStatistics";
import type { FunctionComponent } from "react";
import ArtifactLabel from "./ArtifactLabel";
import AttentionTable, { type AttentionColumn } from "./AttentionTable";
import ContactCell from "./ContactCell";
import PurlLinkCell from "./PurlLinkCell";

const isPackage = (key: string) => key.startsWith("pkg:");

interface Props extends AttentionScope {
  search: string;
  mode: ViewMode;
}

const ImpactSearchResults: FunctionComponent<Props> = ({ mode, ...scope }) => {
  const isRisk = mode === "risk";
  const columns: AttentionColumn[] = [
    { header: "CVE or package", sortField: "key" },
    { header: "Contact", className: "w-1/5" },
    {
      header: isRisk ? "State / Risk" : "State / Severity",
      className: "w-40",
      sortField: isRisk ? "maxRisk" : "maxCvss",
    },
  ];

  return (
    <AttentionTable<Group>
      scope={scope}
      path="/impact/"
      description={`CVEs and packages matching "${scope.search}" and the artifacts they occur in.`}
      emptyText={`No CVE or package matching "${scope.search}" occurs in the artifacts.`}
      columns={columns}
      renderRows={(groups) => (
        <GroupRows<ImpactOccurrence>
          groups={groups}
          columnCount={columns.length}
          childrenUrl={(key, page) =>
            labelListUrl("/impact/occurrences/", {
              organization: scope.orgSlug,
              projectSlug: scope.projectSlug,
              assetSlug: scope.assetSlug,
              labels: scope.labels,
              page,
              pageSize: 10,
              query: { key },
            })
          }
          renderGroup={(group) => {
            const badges = <Badge variant="outline">{group.total}</Badge>;
            if (isPackage(group.key)) {
              return { badges };
            }
            return {
              name: <span className="font-medium">{group.key}</span>,
              badges,
              cells: (
                <>
                  <td />
                  {isRisk ? (
                    <SeverityCell risk={group.maxRisk} />
                  ) : (
                    <CvssCell cvss={group.maxCvss} />
                  )}
                </>
              ),
            };
          }}
          subgroup={{
            render: ({ items: [occurrence] }, key) => ({
              name: <ArtifactLabel {...occurrence} />,
              href: artifactHref(scope.orgSlug, occurrence),
              expandable: !isPackage(key),
              cells: (
                <>
                  <ContactCell
                    contact={occurrence.contact}
                    description={occurrence.contactDescription}
                  />
                  <td />
                </>
              ),
            }),
          }}
          renderItem={(occurrence) => (
            <>
              <PurlLinkCell
                href={dependencyVulnHref(
                  scope.orgSlug,
                  occurrence,
                  occurrence.dependencyVulnId,
                )}
                purl={occurrence.componentPurl}
              />
              <td />
              <td className="px-4 py-3">
                <VulnState state={occurrence.state} />
              </td>
            </>
          )}
          itemKey={(occurrence) =>
            `${occurrence.artifactId}/${occurrence.componentPurl}`
          }
        />
      )}
    />
  );
};

export default ImpactSearchResults;
