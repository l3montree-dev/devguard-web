// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { getServerClient } from "@/services/serverApiClient";
import type { AssetPipeline } from "@/types/view/assetPipeline";

export async function fetchAssetPipeline(
  organizationSlug: string,
  projectSlug: string,
  assetSlug: string,
) {
  const client = await getServerClient();

  const { data, response: r } = await client.GET(
    "/organizations/{organization}/projects/{projectSlug}/assets/{assetSlug}/pipeline/",
    {
      params: {
        path: {
          organization: decodeURIComponent(organizationSlug),
          projectSlug,
          assetSlug,
        },
      },
    },
  );

  // the header works without the job status - do not fail the whole layout
  if (!r.ok) {
    return null;
  }

  return data as AssetPipeline;
}
