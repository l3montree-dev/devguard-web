// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { isMember, useCurrentUserRole } from "@/hooks/useUserRole";
import { classNames } from "@/utils/common";
import { Checkbox } from "../ui/checkbox";
import type { VulnSelection } from "./vulns";

interface Props {
  ids: string[];
  selection: VulnSelection;
  ariaLabel: string;
  className?: string;
}

const SelectionCheckbox = ({ ids, selection, ariaLabel, className }: Props) => {
  const disabled = !isMember(useCurrentUserRole());
  const selectedCount = ids.filter((id) => selection.ids.has(id)).length;
  const checked =
    selectedCount === 0
      ? false
      : selectedCount === ids.length
        ? true
        : "indeterminate";

  return (
    <div
      className={classNames(
        "relative flex size-4 shrink-0 items-center justify-center",
        className,
      )}
    >
      <Checkbox
        checked={checked}
        onCheckedChange={() => selection.toggle(ids)}
        disabled={disabled}
        aria-label={ariaLabel}
      />
      <span
        aria-hidden
        className={classNames(
          "absolute -inset-2",
          disabled ? "cursor-not-allowed" : "cursor-pointer",
        )}
        onClick={(e) => {
          e.stopPropagation();
          if (!disabled) selection.toggle(ids);
        }}
      />
    </div>
  );
};

export default SelectionCheckbox;
