// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import AssetVersionRetentionSettings from "@/components/asset/settings/AssetVersionRetentionSettings";
import Section from "@/components/common/Section";

export default function RetentionPage() {
  return (
    <Section
      forceVertical
      primaryHeadline
      title="Branch and tag retention"
      description="Decide which branches and tags DevGuard keeps. Branches and tags the policy does not keep are deleted by the background pipeline."
    >
      <AssetVersionRetentionSettings />
    </Section>
  );
}
