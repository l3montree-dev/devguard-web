// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later
import { createElement } from "react";
import {
  ChartBarSquareIcon,
  CogIcon,
  ListBulletIcon,
} from "@heroicons/react/24/outline";
import {
  BookCheckIcon,
  ShieldCheck,
  BrickWallFireIcon,
  Component,
  Library,
  type LucideProps,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useActiveOrg } from "./useActiveOrg";
import useDecodedParams from "./useDecodedParams";
import { isAdmin, useCurrentUserRole } from "./useUserRole";

export const ThinBrickWallFireIcon = (props: LucideProps) =>
  createElement(BrickWallFireIcon, { strokeWidth: 1.75, ...props });

export const useOrganizationMenu = () => {
  const pathName = usePathname() || "/";
  const { organizationSlug: orgSlug } = useDecodedParams() as {
    organizationSlug: string;
  };

  const currentUserRole = useCurrentUserRole();

  // decode the path name and the org slug
  const decodedPathName = decodeURIComponent(pathName);
  const decodedOrgSlug = decodeURIComponent(orgSlug);
  const org = useActiveOrg();
  const menu = [];

  if (isAdmin(currentUserRole)) {
    menu.push({
      title: "Overview",
      href: "/" + decodedOrgSlug + "/overview",
      Icon: ChartBarSquareIcon,
      isActive: decodedPathName === "/" + decodedOrgSlug + "/overview",
      testId: "nav-org-overview",
    });
  }

  menu.push({
    title: "Groups",
    href: "/" + decodedOrgSlug,
    Icon: ListBulletIcon,
    isActive: decodedPathName === "/" + decodedOrgSlug,
    testId: "nav-org-groups",
  });

  if (isAdmin(currentUserRole) && !org.externalEntityProviderId) {
    menu.push(
      ...[
        {
          title: "Compliance",
          href: "/" + decodedOrgSlug + "/compliance-postures",
          Icon: ShieldCheck,
          isActive: decodedPathName.startsWith(
            "/" + decodedOrgSlug + "/compliance-postures",
          ),
          testId: "nav-org-compliance-postures",
          children: [
            {
              title: "Postures",
              href: "/" + decodedOrgSlug + "/compliance-postures",
              Icon: ShieldCheck,
              isActive:
                decodedPathName.startsWith(
                  "/" + decodedOrgSlug + "/compliance-postures",
                ) &&
                !/\/compliance-postures\/(frameworks|components)/.test(
                  decodedPathName,
                ),
              testId: "nav-org-compliance-postures",
            },
            {
              title: "Frameworks",
              href:
                "/" + decodedOrgSlug + "/compliance-postures" + "/frameworks",
              Icon: Library,
              isActive: decodedPathName.includes(
                "/compliance-postures/frameworks",
              ),
              testId: "nav-org-compliance-frameworks",
            },
            {
              title: "Components",
              href:
                "/" + decodedOrgSlug + "/compliance-postures" + "/components",
              Icon: Component,
              isActive: decodedPathName.includes(
                "/compliance-postures/components",
              ),
              testId: "nav-org-compliance-components",
            },
          ],
        },
        {
          title: "VEX Rules",
          href: "/" + decodedOrgSlug + "/vex-rules",
          Icon: BookCheckIcon,
          isActive: decodedPathName === "/" + decodedOrgSlug + "/vex-rules",
          testId: "nav-org-vex-rules",
        },
        {
          title: "Dependency Proxy",
          href: "/" + decodedOrgSlug + "/settings/dependency-proxy",
          Icon: ThinBrickWallFireIcon,
          isActive: decodedPathName.startsWith(
            "/" + decodedOrgSlug + "/settings/dependency-proxy",
          ),
          testId: "nav-org-dependency-proxy",
        },
        {
          title: "Organization Settings",
          href: "/" + decodedOrgSlug + "/settings",
          Icon: CogIcon,
          isActive:
            decodedPathName.startsWith("/" + decodedOrgSlug + "/settings") &&
            !decodedPathName.endsWith("/settings/dependency-proxy"),
          testId: "nav-org-settings",
        },
      ],
    );
  }
  return menu;
};
