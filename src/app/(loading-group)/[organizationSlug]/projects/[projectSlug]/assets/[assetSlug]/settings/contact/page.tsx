// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

"use client";

import ContactSection from "@/components/common/settings/ContactSection";
import { useAssetScope } from "@/hooks/useAssetScope";

export default function AssetContactPage() {
  const scope = useAssetScope();

  return <ContactSection scope={{ level: "asset", ...scope }} />;
}
