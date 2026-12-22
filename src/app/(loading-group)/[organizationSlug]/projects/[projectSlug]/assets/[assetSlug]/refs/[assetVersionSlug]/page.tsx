// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { redirect } from "next/navigation";

export default async function RefPage({
  params,
}: {
  params: Promise<{
    organizationSlug: string;
    projectSlug: string;
    assetSlug: string;
  }>;
}) {
  const { organizationSlug, projectSlug, assetSlug } = await params;
  redirect(
    `/${organizationSlug}/projects/${projectSlug}/assets/${assetSlug}/overview`,
  );
}
