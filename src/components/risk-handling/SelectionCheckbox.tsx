// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { isMember, useCurrentUserRole } from "@/hooks/useUserRole";
import { classNames } from "@/utils/common";
import { Checkbox } from "../ui/checkbox";

interface Props {
  checked: boolean | "indeterminate";
  onToggle: () => void;
  ariaLabel: string;
  className?: string;
}

const SelectionCheckbox = ({
  checked,
  onToggle,
  ariaLabel,
  className,
}: Props) => {
  const disabled = !isMember(useCurrentUserRole());

  return (
    <div
      className={classNames(
        "relative flex size-4 shrink-0 items-center justify-center",
        className,
      )}
    >
      <Checkbox
        checked={checked}
        onCheckedChange={onToggle}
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
          if (!disabled) onToggle();
        }}
      />
    </div>
  );
};

export default SelectionCheckbox;
