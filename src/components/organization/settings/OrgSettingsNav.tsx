// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import SettingsNav, {
  type SettingsNavGroup,
} from "@/components/common/settings/SettingsNav";
import { useActiveOrg } from "@/hooks/useActiveOrg";
import {
  Blocks,
  Contact,
  FileCog,
  KeyRound,
  LockKeyhole,
  BrickWallFireIcon,
  ScrollText,
  Settings,
  TriangleAlert,
  Users,
  Webhook,
  Tag,
  UserGroup,
} from "lucide-react";

const groups: SettingsNavGroup[] = [
  {
    items: [
      { title: "General", segment: "", Icon: Settings },
      { title: "Contact", segment: "contact", Icon: Contact },
    ],
  },
  {
    title: "Access",
    items: [
      { title: "Members", segment: "members", Icon: Users },
      { title: "Teams", segment: "teams", Icon: UserGroup },
      { title: "Access tokens", segment: "access-tokens", Icon: KeyRound },
    ],
  },
  {
    title: "Configuration",
    items: [
      { title: "Secrets", segment: "secrets", Icon: LockKeyhole },
      { title: "Labels", segment: "labels", Icon: Tag },
      {
        title: "Configuration files",
        segment: "config",
        Icon: FileCog,
        tour: "config-file",
      },
      {
        title: "Dependency proxy",
        segment: "dependency-proxy",
        Icon: BrickWallFireIcon,
        tour: "dependency-proxy",
      },
    ],
  },
  {
    title: "Integrations",
    items: [
      {
        title: "Third-party integrations",
        segment: "integrations",
        Icon: Blocks,
        tour: "third-party-integrations",
      },
      {
        title: "Webhooks",
        segment: "webhooks",
        Icon: Webhook,
        tour: "webhook",
      },
    ],
  },
  {
    title: "Advanced",
    items: [
      { title: "Logs", segment: "logs", Icon: ScrollText },
      {
        title: "Danger zone",
        segment: "danger-zone",
        Icon: TriangleAlert,
        tour: "visibility",
        destructive: true,
      },
    ],
  },
];

const OrgSettingsNav = () => {
  const { slug } = useActiveOrg();

  return <SettingsNav base={`/${slug}/settings`} groups={groups} />;
};

export default OrgSettingsNav;
