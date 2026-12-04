// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import WebhookSettings from "@/components/asset/settings/WebhookSettings";
import Section from "@/components/common/Section";
import WebhooksSection from "@/components/common/settings/WebhooksSection";
import { useAssetScope } from "@/hooks/useAssetScope";

export default function WebhooksPage() {
  const scope = useAssetScope();
  return (
    <>
      <WebhooksSection scope={{ level: "asset", ...scope }} />
      <Section
        forceVertical
        primaryHeadline
        title="Incoming Webhooks"
        description="Details for configuring incoming webhooks to receive for example issue updates from your issue tracker."
      >
        <WebhookSettings />
      </Section>
    </>
  );
}
