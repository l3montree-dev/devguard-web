// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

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
import type { Label } from "@/services/labelService";
import { Check } from "lucide-react";
import { useState } from "react";
import type { FunctionComponent } from "react";
import LabelBadge from "../LabelBadge";

interface Props {
  labels: Label[];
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
                    key={label.label}
                    value={label.label}
                    onSelect={() => toggle(label.label)}
                    className="gap-2"
                  >
                    <Check
                      className={
                        value.includes(label.label)
                          ? "h-4 w-4 shrink-0"
                          : "h-4 w-4 shrink-0 invisible"
                      }
                    />
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-sm"
                      style={{ backgroundColor: label.backgroundColor }}
                    />
                    <span className="truncate">{label.label}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {value.map((label) => (
        <LabelBadge
          key={label}
          label={label}
          backgroundColor={
            labels.find((l) => l.label === label)?.backgroundColor ?? "#dedede"
          }
          onRemove={() => toggle(label)}
        />
      ))}
    </div>
  );
};

export default LabelFilter;
