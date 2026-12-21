// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import Purl from "@/components/common/Purl";
import Link from "next/link";
import type { FunctionComponent } from "react";

interface Props {
  href: string;
  purl: string;
}

const PurlLinkCell: FunctionComponent<Props> = ({ href, purl }) => (
  <td className="px-4 py-3">
    <Link href={href} className="flex min-w-0 !text-foreground hover:underline">
      <Purl purl={purl} />
    </Link>
  </td>
);

export default PurlLinkCell;
