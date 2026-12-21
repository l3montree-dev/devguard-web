// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import InfoTooltip from "@/components/common/InfoTooltip";

const VexConfidenceHeader = () => (
  <>
    Confidence
    <InfoTooltip>
      Confidence reflects the certainty if a VEX rule is a good one.
      Authoritative rules provided upstream, added by you through URL or upload
      or synced from datasets like the Rancher VEX Hub are always 100%. Rules
      from reachability analysis or crowdsourcing can be lower, reflecting their
      uncertainty.
    </InfoTooltip>
  </>
);

export default VexConfidenceHeader;
