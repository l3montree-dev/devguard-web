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
import { contactColor, contactName, type Label } from "@/services/labelService";
import { xor } from "lodash";
import { Check, ListFilter } from "lucide-react";
import { useState, type FunctionComponent } from "react";
import LabelBadge from "../LabelBadge";

interface Props {
  labels: Label[];
  contacts: Label[];
  value: string[];
  contact: string | null;
  onChange: (labels: string[]) => void;
  onContactChange: (contact: string | null) => void;
}

const checkClassName = (checked: boolean) =>
  checked ? "h-4 w-4 shrink-0" : "h-4 w-4 shrink-0 invisible";

const LabelFilter: FunctionComponent<Props> = ({
  labels,
  contacts,
  value,
  contact,
  onChange,
  onContactChange,
}) => {
  const [open, setOpen] = useState(false);

  const toggle = (label: string) => onChange(xor(value, [label]));

  const toggleContact = (label: string) =>
    onContactChange(label === contact ? null : label);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            data-testid="label-filter-button"
            type="button"
            variant="outline"
            size="sm"
          >
            <ListFilter className="mr-2 h-4 w-4" />
            Filter
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-72 p-0">
          <Command>
            <CommandInput placeholder="Search labels and contacts" />
            <CommandList className="max-h-72">
              <CommandEmpty>No matches found</CommandEmpty>
              {labels.length > 0 && (
                <CommandGroup heading="Labels">
                  {labels.map((label) => (
                    <CommandItem
                      key={label.label}
                      value={label.label}
                      onSelect={() => toggle(label.label)}
                      className="gap-2"
                    >
                      <Check
                        className={checkClassName(value.includes(label.label))}
                      />
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-sm"
                        style={{ backgroundColor: label.backgroundColor }}
                      />
                      <span className="truncate">{label.label}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {contacts.length > 0 && (
                <CommandGroup heading="Contact">
                  {contacts.map((label) => (
                    <CommandItem
                      key={label.label}
                      value={label.label}
                      keywords={[contactName(label.label), label.description]}
                      onSelect={() => toggleContact(label.label)}
                      className="items-start gap-2"
                    >
                      <Check
                        className={`mt-0.5 ${checkClassName(contact === label.label)}`}
                      />
                      <div className="min-w-0">
                        <div className="truncate">
                          {contactName(label.label)}
                        </div>
                        <div className="truncate text-xs text-muted-foreground">
                          {label.description}
                        </div>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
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
      {contact && (
        <LabelBadge
          label={contactName(contact)}
          backgroundColor={contactColor}
          onRemove={() => onContactChange(null)}
        />
      )}
    </div>
  );
};

export default LabelFilter;
