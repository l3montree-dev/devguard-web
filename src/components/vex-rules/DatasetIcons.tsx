// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

// Brand marks from Simple Icons (CC0), https://simpleicons.org, drawn in black.
// They are inverted in dark mode: some brand colors, like the dark blue of
// Aqua, vanish there.

import { classNames } from "@/utils/common";
import Image from "next/image";
import type { FunctionComponent } from "react";

type IconProps = { className?: string };

const AssetIcon: FunctionComponent<
  IconProps & { src: string; invertInDarkMode?: boolean }
> = ({ src, className, invertInDarkMode = true }) => (
  <Image
    src={src}
    alt=""
    width={16}
    height={16}
    className={classNames(invertInDarkMode && "dark:invert", className)}
  />
);

export const RancherIcon: FunctionComponent<IconProps> = ({ className }) => (
  <AssetIcon src="/assets/datasets/rancher.svg" className={className} />
);

export const NodejsIcon: FunctionComponent<IconProps> = ({ className }) => (
  <AssetIcon src="/assets/datasets/nodejs.svg" className={className} />
);

export const AquaSecurityIcon: FunctionComponent<IconProps> = ({
  className,
}) => (
  <AssetIcon src="/assets/datasets/aqua-security.svg" className={className} />
);

// the mark of public/assets/openssf-horizontal-black.svg, cropped to a square
export const OpenSSFIcon: FunctionComponent<IconProps> = ({ className }) => (
  <AssetIcon src="/assets/datasets/openssf.svg" className={className} />
);

export const DevGuardIcon: FunctionComponent<IconProps> = ({ className }) => (
  <AssetIcon
    src="/logo_icon.svg"
    invertInDarkMode={false}
    className={className}
  />
);
