// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import GroupRows from "@/components/package-table/GroupRows";
import { labelListUrl } from "@/hooks/useLabelStatistics";
import type { components } from "@/types/api/generated";
import type { Group } from "@/types/view/group";
import type { FunctionComponent } from "react";
import ArtifactCell from "./ArtifactCell";
import ContactCell from "./ContactCell";
import ImpactSearchTable, { type ImpactSearchProps } from "./ImpactSearchTable";

type ComponentOccurrence = components["schemas"]["dtos.ComponentOccurrence"];

const COLUMNS = [
  { field: "key", label: "Package" },
  {
    field: "assetName",
    label: "Repository",
    className: "w-1/5",
    sortable: false,
  },
  {
    field: "contact",
    label: "Contact",
    className: "w-1/5",
    sortable: false,
  },
];

const PackageSearchResults: FunctionComponent<ImpactSearchProps> = (props) => (
  <ImpactSearchTable<Group>
    {...props}
    path="/components/packages/"
    columns={COLUMNS}
    emptyText={`No artifact contains a package matching "${props.search}".`}
    renderRows={(packages) => (
      <GroupRows<ComponentOccurrence>
        key={props.search}
        groups={packages}
        columnCount={COLUMNS.length}
        childrenUrl={(purl, page) =>
          labelListUrl("/components/", {
            organization: props.orgSlug,
            projectSlug: props.projectSlug,
            assetSlug: props.assetSlug,
            labels: props.labels,
            search: props.search,
            page,
            pageSize: 10,
            query: { package: purl },
          })
        }
        countLabel={["occurrence", "occurrences"]}
        renderItem={(occurrence) => (
          <>
            <ArtifactCell {...occurrence} orgSlug={props.orgSlug} />
            <ContactCell
              contact={occurrence.contact}
              description={occurrence.contactDescription}
            />
          </>
        )}
        itemKey={(occurrence) =>
          `${occurrence.assetId}/${occurrence.assetVersionName}/${occurrence.artifactName}`
        }
      />
    )}
  />
);

export default PackageSearchResults;
