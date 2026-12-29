// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { getError } from "@ory/nextjs/app";
import type { OryPageParams } from "@ory/nextjs/app";
import KratosErrorPage from "@/components/ory/KratosErrorPage";

type KratosError = {
  id?: string;
  error?: { code?: number; status?: string; message?: string; reason?: string };
};

export default async function ErrorPage(props: OryPageParams) {
  const { id, error } = (await getError(props.searchParams)) as KratosError;

  return (
    <KratosErrorPage
      errorId={id}
      statusCode={error?.code ?? 500}
      title={error?.status ?? "Something went wrong"}
      description={[error?.message, error?.reason].filter(Boolean).join(" ")}
    />
  );
}
