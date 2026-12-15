// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import type { AssetDTO, AssetVersionDTO } from "@/types/dto";

import { RocketLaunchIcon } from "@heroicons/react/20/solid";
import {
  ChartBarSquareIcon,
  CogIcon,
  ShareIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/outline";
import {
  CodeIcon,
  BookCheckIcon,
  ScanText,
  TextSelect,
  ShieldEllipsis,
  ShieldCheck,
  Component,
  Library,
} from "lucide-react";
import type { AssetMenuItem } from "@/types/view/navigation";
import { useActiveAsset } from "./useActiveAsset";
import { useActiveAssetVersion } from "./useActiveAssetVersion";
import useDecodedParams from "./useDecodedParams";
import useDecodedPathname from "./useDecodedPathname";
import { isAdmin, useCurrentUserRole } from "./useUserRole";

export const getDefaultAssetVersionSlug = (asset: AssetDTO) => {
  if (!asset.refs || asset.refs.length === 0) {
    return "";
  }

  // if we know the default branch - get that one
  const defaultVersion = asset.refs.find((ref) => ref.defaultBranch);
  if (defaultVersion) {
    return defaultVersion.slug;
  }
  // if we don't know the default branch - get the first one
  if (asset.refs.length > 0) {
    return asset.refs[0].slug;
  }
  return "";
};

export const getAssetVersionSlug = (
  asset: AssetDTO,
  assetVersion: AssetVersionDTO | null | undefined,
): string => {
  if (!assetVersion) {
    return getDefaultAssetVersionSlug(asset);
  }

  // if the assetVersion is defined, we should use that slug - since the user
  // already navigated to that version - therefore it is set.
  // BUT make sure, that the assetVersion corresponds to the asset
  if (assetVersion.assetId === asset.id) {
    return assetVersion.slug;
  }

  // get the default asset version slug
  return getDefaultAssetVersionSlug(asset);
};

// along with this program.  If not, see <https://www.gnu.org/licenses/>.
export const useAssetMenu = () => {
  const params = useDecodedParams();
  const {
    organizationSlug: orgSlug,
    projectSlug,
    assetSlug,
    assetVersionSlug: existingAssetVersionSlug,
  } = params as {
    organizationSlug: string;
    projectSlug: string;
    assetSlug: string;
    assetVersionSlug?: string;
  };

  const pathname = useDecodedPathname();

  const assetVersion = useActiveAssetVersion();
  const activeAsset = useActiveAsset();

  const currentUserRole = useCurrentUserRole();

  const assetVersionSlug = existingAssetVersionSlug
    ? existingAssetVersionSlug
    : getAssetVersionSlug(activeAsset!, assetVersion);

  let menu: Array<AssetMenuItem> = [];

  if ((activeAsset?.refs?.length ?? 0) > 0) {
    menu.unshift({
      title: "Overview",
      href:
        "/" +
        orgSlug +
        "/projects/" +
        projectSlug +
        "/assets/" +
        assetSlug +
        "/refs/" +
        assetVersionSlug,
      Icon: ChartBarSquareIcon,
      isActive:
        pathname ===
          `/${orgSlug}/projects/${projectSlug}/assets/${assetSlug}/refs/${assetVersionSlug}` ||
        pathname.startsWith(
          `/${orgSlug}/projects/${projectSlug}/assets/${assetSlug}/refs/${assetVersionSlug}/controls/`,
        ) ||
        pathname ===
          `/${orgSlug}/projects/${projectSlug}/assets/${assetSlug}/refs/${assetVersionSlug}/events`,
      testId: "nav-asset-overview",
    });

    menu = menu.concat([
      {
        title: "Code",
        href:
          "/" +
          orgSlug +
          "/projects/" +
          projectSlug +
          "/assets/" +
          assetSlug +
          "/refs/" +
          assetVersionSlug +
          "/code-risks",
        Icon: CodeIcon,
        isActive:
          pathname.includes("code-risks") || pathname.includes("/advisory"),
        testId: "nav-asset-code",
        children: [
          {
            title: "Code Risks",
            href:
              "/" +
              orgSlug +
              "/projects/" +
              projectSlug +
              "/assets/" +
              assetSlug +
              "/refs/" +
              assetVersionSlug +
              "/code-risks",
            Icon: CodeIcon,
            isActive: pathname.includes("code-risks"),
            testId: "nav-asset-code-risks",
          },
          {
            title: "Security Advisories",
            href:
              "/" +
              orgSlug +
              "/projects/" +
              projectSlug +
              "/assets/" +
              assetSlug +
              "/refs/" +
              assetVersionSlug +
              "/advisory",
            Icon: ShieldEllipsis,
            isActive: pathname.includes("/advisory"),
            testId: "nav-asset-advisory",
          },
        ],
      },
      {
        title: "Dependencies",
        href:
          "/" +
          orgSlug +
          "/projects/" +
          projectSlug +
          "/assets/" +
          assetSlug +
          "/refs/" +
          assetVersionSlug +
          "/dependency-risks",
        Icon: WrenchScrewdriverIcon,
        isActive:
          pathname.includes("dependency-risks") ||
          pathname.includes("license-risks") ||
          pathname.includes("dependencies") ||
          pathname.includes("vex-rules"),
        testId: "nav-asset-dependencies",
        children: [
          {
            title: "Dependency Risks",
            href:
              "/" +
              orgSlug +
              "/projects/" +
              projectSlug +
              "/assets/" +
              assetSlug +
              "/refs/" +
              assetVersionSlug +
              "/dependency-risks",
            Icon: WrenchScrewdriverIcon,
            isActive: pathname.includes("dependency-risks"),
            testId: "nav-asset-dependency-risks",
          },
          {
            title: "License Risks",
            href:
              "/" +
              orgSlug +
              "/projects/" +
              projectSlug +
              "/assets/" +
              assetSlug +
              "/refs/" +
              assetVersionSlug +
              "/license-risks",
            Icon: ScanText,
            isActive: pathname.includes("license-risks"),
            testId: "nav-asset-license-risks",
          },
          {
            title: "Dependency Insights",
            href:
              "/" +
              orgSlug +
              "/projects/" +
              projectSlug +
              "/assets/" +
              assetSlug +
              "/refs/" +
              assetVersionSlug +
              "/dependencies",
            Icon: ShareIcon,
            isActive: pathname.includes("dependencies"),
            testId: "nav-asset-dependency-insights",
          },
          {
            title: "VEX Rules",
            href:
              "/" +
              orgSlug +
              "/projects/" +
              projectSlug +
              "/assets/" +
              assetSlug +
              "/vex-rules",
            Icon: BookCheckIcon,
            isActive: pathname.includes("vex-rules"),
            testId: "nav-asset-vex-rules",
          },
        ],
      },
      {
        title: "Compliance",
        href:
          "/" +
          orgSlug +
          "/projects/" +
          projectSlug +
          "/assets/" +
          assetSlug +
          "/refs/" +
          assetVersionSlug +
          "/compliance-postures",
        Icon: ShieldCheck,
        isActive: pathname.startsWith(
          `/${orgSlug}/projects/${projectSlug}/assets/${assetSlug}/refs/${assetVersionSlug}/compliance-postures`,
        ),
        testId: "nav-asset-compliance-postures",
        children: [
          {
            title: "Postures",
            href: `/${orgSlug}/projects/${projectSlug}/assets/${assetSlug}/refs/${assetVersionSlug}/compliance-postures`,
            Icon: ShieldCheck,
            isActive:
              pathname.startsWith(
                `/${orgSlug}/projects/${projectSlug}/assets/${assetSlug}/refs/${assetVersionSlug}/compliance-postures`,
              ) &&
              !/\/compliance-postures\/(frameworks|components)/.test(pathname),
            testId: "nav-asset-compliance-postures",
          },
          {
            title: "Frameworks",
            href:
              `/${orgSlug}/projects/${projectSlug}/assets/${assetSlug}/refs/${assetVersionSlug}/compliance-postures` +
              "/frameworks",
            Icon: Library,
            isActive: pathname.includes("/compliance-postures/frameworks"),
            testId: "nav-asset-compliance-frameworks",
          },
          {
            title: "Components",
            href:
              `/${orgSlug}/projects/${projectSlug}/assets/${assetSlug}/refs/${assetVersionSlug}/compliance-postures` +
              "/components",
            Icon: Component,
            isActive: pathname.includes("/compliance-postures/components"),
            testId: "nav-asset-compliance-components",
          },
        ],
      },
      {
        title: "Artifacts",
        href:
          "/" +
          orgSlug +
          "/projects/" +
          projectSlug +
          "/assets/" +
          assetSlug +
          "/refs/" +
          assetVersionSlug +
          "/artifacts",
        Icon: TextSelect,
        isActive: pathname.startsWith(
          `/${orgSlug}/projects/${projectSlug}/assets/${assetSlug}/refs/${assetVersionSlug}/artifacts`,
        ),
        testId: "nav-asset-artifacts",
      },
    ]);
  } else {
    menu.unshift({
      title: "Onboarding",
      href: "/" + orgSlug + "/projects/" + projectSlug + "/assets/" + assetSlug,
      Icon: RocketLaunchIcon,
      isActive:
        pathname.startsWith(
          `/${orgSlug}/projects/${projectSlug}/assets/${assetSlug}`,
        ) &&
        !pathname.startsWith(
          `/${orgSlug}/projects/${projectSlug}/assets/${assetSlug}/settings`,
        ),
      testId: "nav-asset-onboarding",
    });
  }

  if (isAdmin(currentUserRole)) {
    return menu.concat([
      {
        title: "Repository Settings",
        href:
          "/" +
          orgSlug +
          "/projects/" +
          projectSlug +
          "/assets/" +
          assetSlug +
          "/settings",
        Icon: CogIcon,
        isActive: pathname.startsWith(
          `/${orgSlug}/projects/${projectSlug}/assets/${assetSlug}/settings`,
        ),
        testId: "repository-settings",
      },
    ]);
  }
  return menu;
};
