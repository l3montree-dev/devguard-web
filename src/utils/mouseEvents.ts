// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import type { MouseEvent } from "react";

export const isInteractiveTarget = (e: MouseEvent) =>
  (e.target as HTMLElement).closest('a, button, input, [role="checkbox"]') !==
  null;

export const stopLinkClick = (e: MouseEvent) => {
  e.preventDefault();
  e.stopPropagation();
};
