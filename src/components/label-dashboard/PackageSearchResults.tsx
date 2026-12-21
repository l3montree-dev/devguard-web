// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import Purl from "@/components/common/Purl";
import type { components } from "@/types/api/generated";
import { classNames } from "@/utils/common";
import type { FunctionComponent } from "react";
import ArtifactCell from "./ArtifactCell";
import ContactCell from "./ContactCell";
import ImpactSearchTable, { type ImpactSearchProps } from "./ImpactSearchTable";

type ComponentOccurrence = components["schemas"]["dtos.ComponentOccurrence"];

const COLUMNS = [
  { field: "dependencyPurl", label: "Package" },
  { field: "artifactName", label: "Artifact" },
  { field: "assetName", label: "Repository", sortable: false },
  { field: "contact", label: "Contact" },
];

const PackageSearchResults: FunctionComponent<ImpactSearchProps> = (props) => (
  <ImpactSearchTable<ComponentOccurrence>
    {...props}
    path="/components"
    columns={COLUMNS}
    emptyText={`No artifact contains a package matching "${props.search}".`}
    renderRow={(occurrence, index) => (
      <tr
        key={`${occurrence.assetId}/${occurrence.assetVersionName}/${occurrence.artifactName}/${occurrence.dependencyPurl}`}
        className={classNames(
          "border-b last:border-0 hover:bg-muted/50",
          index % 2 !== 0 && "bg-card/50",
        )}
      >
        <td className="py-3 px-4">
          <div className="flex min-w-0">
            <Purl purl={occurrence.dependencyPurl} />
          </div>
        </td>
        <ArtifactCell {...occurrence} orgSlug={props.orgSlug} />
        <ContactCell
          contact={occurrence.contact}
          description={occurrence.contactDescription}
        />
      </tr>
    )}
  />
);

export default PackageSearchResults;
