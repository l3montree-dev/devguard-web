// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import {
  ChartBarSquareIcon,
  CogIcon,
  ListBulletIcon,
} from "@heroicons/react/24/outline";
import { BookCheckIcon, Component, Library, ShieldCheck } from "lucide-react";
import { useProject } from "../context/ProjectContext";
import useDecodedParams from "./useDecodedParams";
import useDecodedPathname from "./useDecodedPathname";
import { ThinBrickWallFireIcon } from "./useOrganizationMenu";
import { isAdmin, useCurrentUserRole } from "./useUserRole";

export const useProjectMenu = () => {
  const params = useDecodedParams();
  const project = useProject()!;
  const pathname = useDecodedPathname();
  const orgSlug = params?.organizationSlug as string;
  const projectSlug = params?.projectSlug as string;
  const currentUserRole = useCurrentUserRole();

  const menu = [];

  if (isAdmin(currentUserRole)) {
    menu.push({
      title: "Overview",
      href: "/" + orgSlug + "/projects/" + projectSlug + "/overview",
      Icon: ChartBarSquareIcon,
      isActive: pathname === `/${orgSlug}/projects/${projectSlug}/overview`,
      testId: "nav-group-overview",
    });
  }

  menu.push({
    title: project.externalEntityProviderId
      ? "Repositories"
      : "Subgroups & Repositories",
    href: "/" + orgSlug + "/projects/" + projectSlug,
    Icon: ListBulletIcon,
    isActive: pathname === `/${orgSlug}/projects/${projectSlug}`,
    testId: "nav-group-subgroups-repositories",
  });

  menu.push({
    title: "Compliance",
    href: "/" + orgSlug + "/projects/" + projectSlug + "/compliance-postures",
    Icon: ShieldCheck,
    isActive: pathname.startsWith(
      `/${orgSlug}/projects/${projectSlug}/compliance-postures`,
    ),
    testId: "nav-group-compliance-postures",
    children: [
      {
        title: "Postures",
        href:
          "/" + orgSlug + "/projects/" + projectSlug + "/compliance-postures",
        Icon: ShieldCheck,
        isActive:
          pathname.startsWith(
            `/${orgSlug}/projects/${projectSlug}/compliance-postures`,
          ) && !/\/compliance-postures\/(frameworks|components)/.test(pathname),
        testId: "nav-group-compliance-postures",
      },
      {
        title: "Frameworks",
        href:
          "/" +
          orgSlug +
          "/projects/" +
          projectSlug +
          "/compliance-postures" +
          "/frameworks",
        Icon: Library,
        isActive: pathname.includes("/compliance-postures/frameworks"),
        testId: "nav-group-compliance-frameworks",
      },
      {
        title: "Components",
        href:
          "/" +
          orgSlug +
          "/projects/" +
          projectSlug +
          "/compliance-postures" +
          "/components",
        Icon: Component,
        isActive: pathname.includes("/compliance-postures/components"),
        testId: "nav-group-compliance-components",
      },
    ],
  });

  if (isAdmin(currentUserRole)) {
    menu.push(
      ...[
        {
          title: "VEX Rules",
          href: "/" + orgSlug + "/projects/" + projectSlug + "/vex-rules",
          Icon: BookCheckIcon,
          isActive:
            pathname === `/${orgSlug}/projects/${projectSlug}/vex-rules`,
          testId: "nav-group-vex-rules",
        },
        {
          title: "Dependency Proxy",
          href:
            "/" +
            orgSlug +
            "/projects/" +
            projectSlug +
            "/settings/dependency-proxy",
          Icon: ThinBrickWallFireIcon,
          isActive: pathname.startsWith(
            `/${orgSlug}/projects/${projectSlug}/settings/dependency-proxy`,
          ),
          testId: "nav-group-dependency-proxy",
        },
        {
          title: "Group Settings",
          href: "/" + orgSlug + "/projects/" + projectSlug + "/settings",
          Icon: CogIcon,
          isActive:
            pathname.startsWith(
              `/${orgSlug}/projects/${projectSlug}/settings`,
            ) && !pathname.endsWith("/settings/dependency-proxy"),
          testId: "nav-group-settings",
        },
      ],
    );
  }

  return menu;
};
