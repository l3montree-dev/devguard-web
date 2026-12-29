// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import Purl from "@/components/common/Purl";
import VulnState from "@/components/common/VulnState";
import CvssCell from "@/components/risk-handling/CvssCell";
import SeverityCell from "@/components/risk-handling/SeverityCell";
import type { AttentionScope } from "@/hooks/useAttentionList";
import type { SearchSort } from "@/hooks/useLabelStatistics";
import { projectTreeUrls } from "@/hooks/useProjectTree";
import type { SortableColumn } from "@/hooks/useSortableColumns";
import type { Group } from "@/types/view/group";
import type { ViewMode } from "@/types/view/navigation";
import {
  dependencyVulnHref,
  type ImpactOccurrence,
  type ImpactTreeNode,
} from "@/utils/labelStatistics";
import type { FunctionComponent } from "react";
import AttentionTable from "./AttentionTable";
import ContactCell from "./ContactCell";
import { ProjectTreeGroupRow, type ProjectTree } from "./ProjectTreeRows";

const IMPACT_PATH = "/impact/";

const isPackage = (key: string) => key.startsWith("pkg:");

interface Props extends AttentionScope {
  search: string;
  mode: ViewMode;
}

const ImpactSearchResults: FunctionComponent<Props> = ({ mode, ...scope }) => {
  const isRisk = mode === "risk";
  const columns: SortableColumn[] = [
    { header: "CVE or package", sortField: "key" },
    { header: "Contact", className: "w-1/5" },
    {
      header: isRisk ? "State / Risk" : "State / Severity",
      className: "w-40",
      sortField: isRisk ? "maxRisk" : "maxCvss",
    },
  ];

  const emptyCells = (
    <>
      <td />
      <td />
    </>
  );
  const contactCells = (
    contact?: string | null,
    contactDescription?: string | null,
  ) => (
    <>
      <ContactCell contact={contact} description={contactDescription} />
      <td />
    </>
  );

  const impactTree = (
    key: string,
    sort: SearchSort | null,
  ): ProjectTree<ImpactTreeNode, ImpactOccurrence> => ({
    scope,
    urls: projectTreeUrls(IMPACT_PATH, scope, { query: { key }, sort }),
    columnCount: columns.length,
    // the repositories below a group can have different contacts, a dash would read as none
    nodeCells: ({ type, contact, contactDescription }) =>
      type === "project" && !contact
        ? emptyCells
        : contactCells(contact, contactDescription),
    refCells: ({ items: [{ contact, contactDescription }] }) =>
      contactCells(contact, contactDescription),
    artifactCells: () => emptyCells,
    renderPackage: isPackage(key)
      ? undefined
      : (occurrence) => ({
          purl: occurrence.componentPurl,
          href: dependencyVulnHref(
            scope.orgSlug,
            occurrence,
            occurrence.dependencyVulnId,
          ),
          cells: (
            <>
              <td />
              <td className="px-4 py-3">
                <VulnState state={occurrence.state} />
              </td>
            </>
          ),
        }),
  });

  return (
    <AttentionTable<Group>
      scope={scope}
      path={IMPACT_PATH}
      description={`CVEs and packages matching "${scope.search}" and where they occur.`}
      emptyText={`No CVE or package matching "${scope.search}" occurs in the artifacts.`}
      columns={columns}
      renderRows={(groups, sort) =>
        groups.map((group) => (
          <ProjectTreeGroupRow
            key={group.key}
            group={group}
            name={isPackage(group.key) ? <Purl purl={group.key} /> : undefined}
            tree={impactTree(group.key, sort)}
            cells={
              isPackage(group.key) ? (
                emptyCells
              ) : (
                <>
                  <td />
                  {isRisk ? (
                    <SeverityCell risk={group.maxRisk} />
                  ) : (
                    <CvssCell cvss={group.maxCvss} />
                  )}
                </>
              )
            }
          />
        ))
      }
    />
  );
};

export default ImpactSearchResults;
