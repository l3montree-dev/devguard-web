// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import ContactForm from "@/components/common/ContactForm";
import Section from "@/components/common/Section";
import ProjectGeneralSettings from "@/components/project/settings/ProjectGeneralSettings";
import { useProjectScope } from "@/hooks/useProjectScope";

export default function ProjectGeneralSettingsPage() {
  const scope = useProjectScope();

  return (
    <>
      <Section
        forceVertical
        primaryHeadline
        title="General"
        description="The name and description of this group."
      >
        <ProjectGeneralSettings />
      </Section>
      <Section
        forceVertical
        title="Contact"
        description="The person to contact for questions about this group."
      >
        <ContactForm scope={{ level: "project", ...scope }} />
      </Section>
    </>
  );
}
