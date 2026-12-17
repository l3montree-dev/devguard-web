// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Search } from "lucide-react";
import type { FunctionComponent } from "react";

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const DropdownSearchInput: FunctionComponent<Props> = ({
  value,
  onChange,
  placeholder = "Search",
}) => (
  <div className="-mx-1 -mt-1 mb-1 flex items-center border-b px-3">
    <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
    <input
      // Radix DropdownMenu hijacks typing for its typeahead navigation.
      onKeyDown={(e) => e.stopPropagation()}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="flex h-11 w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground"
    />
  </div>
);

export default DropdownSearchInput;
