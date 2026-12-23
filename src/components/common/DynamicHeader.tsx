// Copyright 2025 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later
"use client";

import { useActiveOrg } from "@/hooks/useActiveOrg";
import { classNames } from "@/utils/common";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";
import type { ReactNode } from "react";
import useDecodedParams from "../../hooks/useDecodedParams";
import UserNav from "../navigation/UserNav";
import EntityProviderImage from "./EntityProviderImage";
import OrganizationDropDown from "../OrganizationDropDown";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuContent,
  NavigationMenuLink,
} from "../ui/navigation-menu";
import * as NavigationMenuPrimitive from "@radix-ui/react-navigation-menu";
import { ChevronDownIcon } from "@heroicons/react/20/solid";

const levelMapping: { [idx: number]: string } = {
  1: "root",
  2: "organization",
  3: "group",
  4: "repo",
};

function getLevelMapping(level: number) {
  const mapping = levelMapping[level];
  if (mapping === undefined) {
    throw new Error("invalid mapping for level: " + level);
  }
  return mapping;
}

import type { MenuItem } from "@/types/view/navigation";

interface Props {
  Title: ReactNode;
  Status?: ReactNode;
  menu: Array<MenuItem> | null;
  z: number;
}
export default function DynamicHeader({ Title, Status, menu, z }: Props) {
  const activeOrg = useActiveOrg();
  const pathname = usePathname();
  const params = useDecodedParams();
  const levelStr = useMemo(() => "level-" + getLevelMapping(z), [z]);

  const slug = params.organizationSlug || activeOrg?.slug || "";
  return (
    <header
      style={{ zIndex: 20 + z }}
      className={classNames(
        "absolute top-0 left-0 right-0 z-20 flex min-h-[109px] items-center justify-between bg-header px-4 pt-5 sm:px-6 lg:px-8",
        Boolean(menu) ? "pb-3" : "pb-5",
        levelStr,
      )}
    >
      <div className="mx-auto w-full max-w-screen-2xl">
        <div className="flex flex-row items-center gap-4">
          <Link href={`/${slug}`} className="shrink-0">
            <EntityProviderImage provider={slug} />
          </Link>
          <div>
            <OrganizationDropDown />
          </div>
          <div className="flex w-full min-w-0 flex-row items-center justify-between gap-3">
            <h1 className="min-w-0 font-display whitespace-nowrap text-lg font-semibold leading-7 text-header-foreground">
              {Title}
            </h1>

            <div className="flex shrink-0 flex-row items-center gap-3">
              {Status}
              <UserNav />
            </div>
          </div>
        </div>
        {menu && (
          <NavigationMenu viewport={false} data-tour="menu">
            <NavigationMenuList className="items-end gap-6 space-x-0 text-sm">
              {menu.map((item) =>
                item.children && item.children.length > 0 ? (
                  <NavigationMenuItem key={item.title} className="relative">
                    <NavigationMenuPrimitive.Trigger asChild>
                      <div
                        className="group/trigger cursor-pointer relative hover:no-underline outline-none"
                        data-testid={item.testId}
                      >
                        {(item.isActive ||
                          item.children.some(
                            (child) => child.isActive || pathname == child.href,
                          )) && (
                          <div className="absolute -bottom-3 -left-2 -right-2 h-0.5 bg-primary" />
                        )}
                        <div className="mt-4 flex flex-row items-center gap-1">
                          <Link
                            href={item.href}
                            className="flex flex-row items-center gap-1 hover:no-underline"
                          >
                            <item.Icon className="h-5 w-5 text-gray-400" />
                            <span className="text-header-foreground">
                              {item.title}
                            </span>
                          </Link>
                          <ChevronDownIcon className="h-4 w-4 text-gray-400 transition duration-200 group-data-[state=open]/trigger:rotate-180" />
                        </div>
                      </div>
                    </NavigationMenuPrimitive.Trigger>
                    <NavigationMenuContent className="top-full mt-3 min-w-[12rem] rounded-md border bg-popover p-1 text-popover-foreground">
                      {item.children.map((child) => (
                        <NavigationMenuLink key={child.title} asChild>
                          <Link
                            href={child.href}
                            data-testid={child.testId}
                            className="flex flex-row items-center gap-2 rounded-sm px-2 py-1.5 !text-foreground hover:bg-accent hover:no-underline"
                          >
                            <child.Icon className="h-4 w-4 text-gray-400" />
                            <span>{child.title}</span>
                          </Link>
                        </NavigationMenuLink>
                      ))}
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                ) : (
                  <NavigationMenuItem key={item.title}>
                    <Link
                      className={classNames(
                        "cursor-pointer block relative hover:no-underline",
                      )}
                      href={item.href}
                      data-testid={item.testId}
                    >
                      {(item.isActive || pathname == item.href) && (
                        <div className="absolute -bottom-3 -left-2 -right-2 h-0.5 bg-primary" />
                      )}
                      <div className="mt-4 flex flex-row items-center gap-1">
                        <item.Icon className="h-5 w-5 text-gray-400" />
                        <span className="text-header-foreground">
                          {item.title}
                        </span>
                      </div>
                    </Link>
                  </NavigationMenuItem>
                ),
              )}
            </NavigationMenuList>
          </NavigationMenu>
        )}
      </div>
    </header>
  );
}
