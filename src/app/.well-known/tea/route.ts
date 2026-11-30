// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { config } from "@/config";

export async function POST() {
  if (config.teaURL) {
    const data = {
      schemaVersion: 1,
      endpoints: config.teaURL.split(",").map((url: string) => ({
        url,
        versions: ["1.0.0"],
        priority: 1,
      })),
    };

    return new Response(JSON.stringify(data), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } else {
    return new Response("No TEA URL configured", {
      status: 404,
      headers: {
        "Content-Type": "text/plain",
      },
    });
  }
}
