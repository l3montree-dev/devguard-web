// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import ContactForm, { scopeName } from "@/components/common/ContactForm";
import Section from "@/components/common/Section";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ConfigScope } from "@/services/configFileService";
import { Search, ShieldCheck, Tag } from "lucide-react";
import type { FunctionComponent } from "react";

interface Props {
  scope: ConfigScope;
}

const REASONS = [
  {
    Icon: ShieldCheck,
    title: "Are we set up to react?",
    text: "The overview counts every repository with a contact under Contact assigned.",
  },
  {
    Icon: Search,
    title: "Who do we want to contact?",
    text: "The impact search lists the contact next to every affected repository.",
  },
  {
    Icon: Tag,
    title: "Stored as a label",
    text: "Groups and repositories inherit it, the most specific contact wins.",
  },
];

const reasons = (
  <Card>
    <CardHeader>
      <CardTitle className="text-base">Why add a contact?</CardTitle>
    </CardHeader>
    <CardContent>
      <ul className="flex flex-col gap-4">
        {REASONS.map(({ Icon, title, text }) => (
          <li key={title} className="flex gap-3">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">{title}</p>
              <p className="text-sm text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </CardContent>
  </Card>
);

const ContactSection: FunctionComponent<Props> = ({ scope }) => (
  <Section
    forceVertical
    primaryHeadline
    title="Contact"
    description={`The person to contact for questions about this ${scopeName[scope.level]}.`}
  >
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <ContactForm scope={scope} />
      {reasons}
    </div>
  </Section>
);

export default ContactSection;
