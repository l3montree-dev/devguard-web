// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check, X } from "lucide-react";
import { useState } from "react";
import type { FunctionComponent } from "react";

interface Props {
  labels: string[];
  value: string[];
  onChange: (labels: string[]) => void;
}

const LabelFilter: FunctionComponent<Props> = ({ labels, value, onChange }) => {
  const [open, setOpen] = useState(false);

  const toggle = (label: string) =>
    onChange(
      value.includes(label)
        ? value.filter((l) => l !== label)
        : [...value, label],
    );

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline" size="sm">
            Select labels
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-72 p-0">
          <Command>
            <CommandInput placeholder="Search labels" />
            <CommandList className="max-h-64">
              <CommandEmpty>No matching labels found</CommandEmpty>
              <CommandGroup>
                {labels.map((label) => (
                  <CommandItem
                    key={label}
                    value={label}
                    onSelect={() => toggle(label)}
                    className="gap-2"
                  >
                    <Check
                      className={
                        value.includes(label)
                          ? "h-4 w-4 shrink-0"
                          : "h-4 w-4 shrink-0 invisible"
                      }
                    />
                    <span className="truncate">{label}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {value.map((label) => (
        <Badge key={label} variant="secondary" className="gap-1">
          {label}
          <button
            type="button"
            onClick={() => toggle(label)}
            aria-label={`Remove label ${label}`}
            className="-mr-1 rounded-full p-0.5 hover:bg-black/20"
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}
    </div>
  );
};

export default LabelFilter;
