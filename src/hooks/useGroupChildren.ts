// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fetcher } from "@/data-fetcher/fetcher";
import type { GroupWithItems } from "@/types/view/group";
import type { Paged } from "@/types/view/pagination";
import useSWR from "swr";

// The children of a group are either its items or subgroups carrying them.
export const useGroupChildren = <T>(url: string) =>
  useSWR<Paged<T | GroupWithItems<T>>>(url, fetcher);
