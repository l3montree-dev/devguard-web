// Copyright 2025 rafaeishikho.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import * as React from "react";

import { cn } from "@/lib/utils";
import { toast } from "@/lib/toast";
import { Label } from "./label";

import {
  ArrowPathIcon,
  ClipboardDocumentIcon,
} from "@heroicons/react/24/outline";
import { classNames } from "../../utils/common";
import Alert from "../common/Alert";
import { Button } from "./button";
interface InputWithButtonProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  value: string;
  nameKey: string;
  message?: string;
  variant?: "default" | "onCard";
  copyable?: boolean;
  copyToastDescription?: string;
  mutable?: boolean;
  update?: {
    update: () => void;
    label?: string;
    updateConfirmTitle: string;
    updateConfirmDescription: string;
  };
}

const InputWithButton = (props: InputWithButtonProps) => {
  const {
    onClick,
    copyable,
    copyToastDescription,
    update,
    label,
    message,
    variant,
    mutable,
    nameKey,
    className,
    ...inputProps
  } = props;

  const handleCopy = () => {
    navigator.clipboard.writeText(props.value ?? "");
    toast("Copied to clipboard", {
      description:
        copyToastDescription ?? "The code has been copied to your clipboard.",
    });
  };
  return (
    <div className="flex flex-col items-stretch gap-2 pt-4">
      <Label className="font-medium">{label}</Label>
      <div
        className={cn(
          "flex h-10 w-full rounded-md border border-input px-3 dark:border-foreground/10 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          variant === "onCard" ? "bg-background/70 dark:bg-input" : "bg-card",
        )}
      >
        <div className="flex flex-row  justify-between w-full gap-1">
          <input
            {...inputProps}
            value={props.value ?? ""}
            className={classNames(
              "w-full bg-transparent focus:outline-none",
              className,
            )}
            readOnly={!mutable || !inputProps.onChange}
            name={"input" + nameKey}
          />
          <div className="flex shrink-0 flex-row items-center gap-2">
            {copyable && props.value && (
              <button
                name={"clipboard-" + nameKey}
                className="cursor-pointer transition-all hover:opacity-100"
                type="button"
                onClick={handleCopy}
              >
                <ClipboardDocumentIcon className="h-4 w-4" />
              </button>
            )}

            {update && (
              <Alert
                title={update.updateConfirmTitle}
                description={update.updateConfirmDescription}
                onConfirm={() => update?.update()}
              >
                {update.label ? (
                  <Button
                    name={"update-" + nameKey}
                    type="button"
                    size="xs"
                    variant="secondary"
                    className="h-6"
                  >
                    <ArrowPathIcon className="mr-1 h-3.5 w-3.5" />
                    {update.label}
                  </Button>
                ) : (
                  <button
                    name={"update-" + nameKey}
                    className="cursor-pointer transition-all hover:opacity-100"
                    type="button"
                  >
                    <ArrowPathIcon className="h-4 w-4" />
                  </button>
                )}
              </Alert>
            )}
          </div>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
};

InputWithButton.displayName = "InputWithButton";

export { InputWithButton };
