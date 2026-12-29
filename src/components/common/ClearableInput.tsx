// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Input } from "@/components/ui/input";
import { XMarkIcon } from "@heroicons/react/24/outline";
import type { FunctionComponent } from "react";

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
}

const ClearableInput: FunctionComponent<Props> = ({
  value,
  onChange,
  placeholder,
  label,
}) => (
  <div className="relative flex-1">
    <Input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={label}
      className="pr-8"
    />
    {value !== "" && (
      <button
        type="button"
        onClick={() => onChange("")}
        aria-label="Clear search"
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:text-foreground"
      >
        <XMarkIcon className="h-4 w-4" />
      </button>
    )}
  </div>
);

export default ClearableInput;
