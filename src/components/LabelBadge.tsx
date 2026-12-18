// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Badge } from "@/components/ui/badge";
import { labelStyle } from "@/utils/labelColor";
import { X } from "lucide-react";
import type { FunctionComponent } from "react";

interface Props {
  label: string;
  backgroundColor: string;
  onRemove?: () => void;
}

const LabelBadge: FunctionComponent<Props> = ({
  label,
  backgroundColor,
  onRemove,
}) => (
  <Badge
    className="shrink-0 gap-1 whitespace-nowrap"
    style={labelStyle(backgroundColor)}
  >
    {label}
    {onRemove && (
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove label ${label}`}
        className="-mr-1 rounded-full p-0.5 hover:bg-current/20"
      >
        <X className="h-3 w-3" />
      </button>
    )}
  </Badge>
);

export default LabelBadge;
