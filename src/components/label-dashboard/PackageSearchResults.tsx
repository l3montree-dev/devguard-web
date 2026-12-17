// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { components } from "@/types/api/generated";
import type { FunctionComponent } from "react";
import ArtifactCell from "./ArtifactCell";
import ContactCell from "./ContactCell";
import ImpactSearchTable, { type ImpactSearchProps } from "./ImpactSearchTable";

type ComponentOccurrence = components["schemas"]["dtos.ComponentOccurrence"];

const COLUMNS = [
  { field: "dependencyPurl", label: "Package" },
  { field: "artifactName", label: "Artifact" },
  { field: "contact", label: "Contact" },
];

const PackageSearchResults: FunctionComponent<ImpactSearchProps> = (props) => (
  <ImpactSearchTable<ComponentOccurrence>
    {...props}
    path="/components"
    columns={COLUMNS}
    emptyText={`No artifact contains a package matching "${props.search}".`}
    renderRow={(occurrence) => (
      <tr
        key={`${occurrence.assetId}/${occurrence.assetVersionName}/${occurrence.artifactName}/${occurrence.dependencyPurl}`}
        className="border-b border-border last:border-0 hover:bg-muted/50"
      >
        <td className="p-4 font-mono">{occurrence.dependencyPurl}</td>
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
