// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fetcher } from "@/data-fetcher/fetcher";
import type { Paged } from "@/types/view/pagination";
import useSWR, { type SWRConfiguration } from "swr";

export const useGroupChildren = <T>(url: string, config?: SWRConfiguration) =>
  useSWR<Paged<T>>(url, fetcher, config);
