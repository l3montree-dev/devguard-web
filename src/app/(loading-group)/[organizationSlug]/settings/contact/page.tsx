// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

"use client";

import ContactSection from "@/components/common/settings/ContactSection";
import { useActiveOrg } from "@/hooks/useActiveOrg";

export default function OrgContactPage() {
  const { slug } = useActiveOrg();

  return (
    <ContactSection scope={{ level: "organization", organization: slug }} />
  );
}
