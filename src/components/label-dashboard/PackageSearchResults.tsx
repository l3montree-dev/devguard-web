// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import PackageRow from "@/components/package-table/PackageRow";
import { groupBy } from "lodash";
import type { FunctionComponent } from "react";
import ImpactSearchTable, { type ImpactSearchProps } from "./ImpactSearchTable";
import OccurrenceRow, { type ComponentOccurrence } from "./OccurrenceRow";

const COLUMNS = [
  { field: "dependencyPurl", label: "Package" },
  { field: "artifactName", label: "Artifact", className: "w-1/4" },
  {
    field: "assetName",
    label: "Repository",
    className: "w-1/6",
    sortable: false,
  },
  { field: "contact", label: "Contact", className: "w-1/6" },
];

const PackageSearchResults: FunctionComponent<ImpactSearchProps> = (props) => (
  <ImpactSearchTable<ComponentOccurrence>
    {...props}
    path="/components"
    columns={COLUMNS}
    emptyText={`No artifact contains a package matching "${props.search}".`}
    renderRows={(occurrences) =>
      Object.entries(groupBy(occurrences, "dependencyPurl")).map(
        ([purl, packageOccurrences], index) => (
          <PackageRow
            key={purl}
            packageName={purl}
            index={index}
            colSpan={COLUMNS.length}
          >
            {packageOccurrences.map((occurrence) => (
              <OccurrenceRow
                key={`${occurrence.assetId}/${occurrence.assetVersionName}/${occurrence.artifactName}`}
                occurrence={occurrence}
                orgSlug={props.orgSlug}
              />
            ))}
          </PackageRow>
        ),
      )
    }
  />
);

export default PackageSearchResults;
