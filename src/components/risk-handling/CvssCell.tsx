// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { CVSSBadge } from "../common/Severity";

const CvssCell = ({ cvss }: { cvss?: number | null }) => (
  <td className="px-4 py-3">
    <div className="flex">
      {cvss == null || cvss === -1 ? (
        <span className="text-sm">N/A</span>
      ) : (
        <CVSSBadge cvss={cvss} />
      )}
    </div>
  </td>
);

export default CvssCell;
