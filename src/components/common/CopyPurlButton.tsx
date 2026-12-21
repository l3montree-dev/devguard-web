// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { toast } from "@/lib/toast";
import { CheckIcon, CopyIcon } from "lucide-react";
import { useState } from "react";

const CopyPurlButton = ({ purl }: { purl: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(purl);
    setCopied(true);
    toast.success("Copied to clipboard");
  };

  return (
    <button
      onClick={handleCopy}
      type="button"
      aria-label="copy purl to clipboard"
      className="-my-0.25 -mr-1 shrink-0 rounded-md p-1 transition-all hover:bg-foreground/10"
    >
      {copied ? (
        <CheckIcon className="h-3.5 w-3.5" />
      ) : (
        <CopyIcon className="h-3.5 w-3.5" />
      )}
    </button>
  );
};

export default CopyPurlButton;
