// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { contactName } from "@/services/labelService";
import type { FunctionComponent } from "react";

interface Props {
  contact?: string | null;
  description?: string | null;
}

const ContactCell: FunctionComponent<Props> = ({ contact, description }) =>
  contact ? (
    <td className="py-3 px-4">
      {contactName(contact)}
      <span className="block text-xs text-muted-foreground">{description}</span>
    </td>
  ) : (
    <td className="py-3 px-4 text-muted-foreground">–</td>
  );

export default ContactCell;
