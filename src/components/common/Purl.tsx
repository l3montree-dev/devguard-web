// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import {
  beautifyPurl,
  extractPurlQualifiers,
  extractVersion,
  formatPurlQualifiers,
} from "@/utils/common";
import type { FunctionComponent } from "react";
import EcosystemImage from "./EcosystemImage";
import PurlTooltip from "./PurlTooltip";

interface PurlProps {
  purl: string;
  /** "compact" renders version/qualifiers at the same size as the package name. "plain" (default) renders them smaller and muted. */
  variant?: "plain" | "compact";
  showIcon?: boolean;
  showVersion?: boolean;
  showQualifiers?: boolean;
  tooltip?: boolean;
  className?: string;
}

/** Renders a package purl consistently across the app - see beautifyPurl/purlToDisplayString for the underlying formatting. */
const Purl: FunctionComponent<PurlProps> = ({
  purl,
  variant = "plain",
  showIcon = true,
  showVersion = true,
  showQualifiers = true,
  tooltip = true,
  className,
}) => {
  const qualifiers = showQualifiers ? extractPurlQualifiers(purl) : "";
  const secondaryClassName =
    variant === "compact" ? "font-medium" : "text-xs text-muted-foreground";

  const label = (
    <span
      className={`inline-flex min-w-0 items-center gap-1.5 ${className ?? ""}`}
    >
      {showIcon && (
        <span className="flex h-4 w-4 shrink-0 items-center justify-center">
          <EcosystemImage packageName={purl} size={16} />
        </span>
      )}
      <span className="truncate font-medium">{beautifyPurl(purl)}</span>
      {showVersion && extractVersion(purl) && (
        <span
          className={`min-w-0 flex-1 truncate whitespace-nowrap ${secondaryClassName}`}
        >
          {extractVersion(purl)}
        </span>
      )}
      {qualifiers && (
        <span
          className={`max-w-64 shrink-0 truncate whitespace-nowrap ${secondaryClassName}`}
        >
          {formatPurlQualifiers(purl)}
        </span>
      )}
    </span>
  );

  return tooltip ? <PurlTooltip purl={purl}>{label}</PurlTooltip> : label;
};

export default Purl;
