// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { components } from "@/types/api/generated";
import type { FunctionComponent } from "react";
import ArtifactCell from "./ArtifactCell";
import ContactCell from "./ContactCell";

export type ComponentOccurrence =
  components["schemas"]["dtos.ComponentOccurrence"];

interface Props {
  occurrence: ComponentOccurrence;
  orgSlug: string;
}

const OccurrenceRow: FunctionComponent<Props> = ({ occurrence, orgSlug }) => (
  <tr className="border-b border-border bg-muted/30 last:border-0 hover:bg-muted/50">
    <td />
    <ArtifactCell {...occurrence} orgSlug={orgSlug} />
    <ContactCell
      contact={occurrence.contact}
      description={occurrence.contactDescription}
    />
  </tr>
);

export default OccurrenceRow;
