// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import Severity from "../common/Severity";

const SeverityCell = ({ risk }: { risk: number }) => (
  <td className="px-4 py-3">
    <div className="flex">
      <Severity risk={risk} />
    </div>
  </td>
);

export default SeverityCell;
