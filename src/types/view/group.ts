// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { components } from "@/types/api/generated";

export type Group = components["schemas"]["dtos.Group"];

export type GroupWithItems<T> = Group & { items: T[] };

export type GroupFlag = "exploited" | "fixable";

export const hasFlag = (group: Group, flag: GroupFlag) =>
  group.flags?.includes(flag) ?? false;
