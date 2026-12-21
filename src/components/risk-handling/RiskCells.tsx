// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import CvssCell from "./CvssCell";
import SeverityCell from "./SeverityCell";

const RiskCells = ({
  risk,
  cvss,
}: {
  risk?: number | null;
  cvss?: number | null;
}) => (
  <>
    <SeverityCell risk={risk ?? 0} />
    <CvssCell cvss={cvss} />
  </>
);

export default RiskCells;
