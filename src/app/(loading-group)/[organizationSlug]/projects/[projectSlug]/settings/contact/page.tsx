// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

"use client";

import ContactSection from "@/components/common/settings/ContactSection";
import { useProjectScope } from "@/hooks/useProjectScope";

export default function ProjectContactPage() {
  const scope = useProjectScope();

  return <ContactSection scope={{ level: "project", ...scope }} />;
}
