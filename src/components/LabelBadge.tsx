// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import type { FunctionComponent } from "react";

interface Props {
  label: string;
  backgroundColor: string;
  onRemove?: () => void;
}

// black or white text depending on background color
const textColorFor = (hex: string) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 128 ? "#000000" : "#ffffff";
};

const LabelBadge: FunctionComponent<Props> = ({
  label,
  backgroundColor,
  onRemove,
}) => (
  <Badge
    className="border-transparent gap-1"
    style={{ backgroundColor, color: textColorFor(backgroundColor) }}
  >
    {label}
    {onRemove && (
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove label ${label}`}
        className="-mr-1 rounded-full p-0.5 hover:bg-black/20"
      >
        <X className="h-3 w-3" />
      </button>
    )}
  </Badge>
);

export default LabelBadge;
