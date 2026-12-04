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
  CommandSeparator,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import useDecodedParams from "@/hooks/useDecodedParams";
import type { Label } from "@/services/labelService";
import { Check, Settings2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { FunctionComponent } from "react";
import LabelBadge from "../LabelBadge";

interface Props {
  labels: Label[];
  value: string[];
  onChange: (labelIDs: string[]) => void;
  onNavigate?: () => void;
}

const LabelPicker: FunctionComponent<Props> = ({
  labels,
  value,
  onChange,
  onNavigate,
}) => {
  const [open, setOpen] = useState(false);
  const { organizationSlug, projectSlug, assetSlug } = useDecodedParams();

  const selected = labels.filter((label) => value.includes(label.id));

  const toggle = (labelID: string) =>
    onChange(
      value.includes(labelID)
        ? value.filter((id) => id !== labelID)
        : [...value, labelID],
    );

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen} modal>
        <PopoverTrigger asChild>
          <Button
            data-testid="edit-artifact-labels-button"
            type="button"
            variant="outline"
            size="sm"
          >
            Edit labels
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-72 p-0">
          <div className="border-b px-3 py-2 text-sm font-semibold">
            Select labels
          </div>
          <Command>
            <CommandInput placeholder="Search labels" />
            <CommandList className="max-h-64">
              <CommandEmpty>No matching labels found</CommandEmpty>
              <CommandGroup>
                {labels.map((label) => (
                  <CommandItem
                    key={label.id}
                    value={label.id}
                    keywords={[label.label, label.description]}
                    onSelect={() => toggle(label.id)}
                    className="items-start gap-2"
                  >
                    <Check
                      className={
                        value.includes(label.id)
                          ? "mt-0.5 h-4 w-4 shrink-0"
                          : "mt-0.5 h-4 w-4 shrink-0 invisible"
                      }
                    />
                    <span
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-sm"
                      style={{ backgroundColor: label.backgroundColor }}
                    />
                    <div className="min-w-0">
                      <div className="truncate">{label.label}</div>
                      {label.description && (
                        <div className="truncate text-xs text-muted-foreground">
                          {label.description}
                        </div>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
            <CommandSeparator />
            <Link
              href={`/${organizationSlug}/projects/${projectSlug}/assets/${assetSlug}/settings/labels`}
              className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent"
              onClick={() => {
                setOpen(false);
                onNavigate?.();
              }}
            >
              <Settings2 className="h-4 w-4" />
              Manage repository labels
            </Link>
          </Command>
        </PopoverContent>
      </Popover>
      {selected.length === 0 ? (
        <p className="text-sm text-muted-foreground">No labels attached yet.</p>
      ) : (
        <div className="flex flex-wrap gap-1">
          {selected.map((label) => (
            <LabelBadge
              key={label.id}
              label={label.label}
              backgroundColor={label.backgroundColor}
              onRemove={() => toggle(label.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default LabelPicker;
