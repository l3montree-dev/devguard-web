// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import { toast } from "@/lib/toast";
import { ApiError } from "@/services/apiClient";
import type { ConfigScope } from "@/services/configFileService";
import type { Label, LabelCreateRequest } from "@/services/labelService";
import { createLabel, updateLabel } from "@/services/labelService";
import { HEX_COLOR, randomLabelColor } from "@/utils/labelColor";
import { useState, type FunctionComponent, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import LabelBadge from "./LabelBadge";
import LabelColorPicker from "./LabelColorPicker";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel } from "./ui/form";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";

interface Props {
  scope: ConfigScope;
  Trigger: ReactNode;
  onSuccess: () => void;
  label?: Label;
}

const LABEL_MAX_LENGTH = 256;
const DESCRIPTION_MAX_LENGTH = 2000;

const NewLabelDialog: FunctionComponent<Props> = ({
  scope,
  Trigger,
  onSuccess,
  label,
}) => {
  const [open, setOpen] = useState(false);
  const form = useForm<LabelCreateRequest>({
    defaultValues: { label: "", description: "", backgroundColor: "" },
  });
  const name = useWatch({ control: form.control, name: "label" });
  const color = useWatch({ control: form.control, name: "backgroundColor" });

  const handleOpenChange = (next: boolean) => {
    if (next) {
      form.reset({
        label: label?.label ?? "",
        description: label?.description ?? "",
        backgroundColor: label?.backgroundColor ?? randomLabelColor(),
      });
    }
    setOpen(next);
  };

  const handleSubmit = async (data: LabelCreateRequest) => {
    try {
      if (label) {
        await updateLabel(scope, data, label.id);
      } else {
        await createLabel(scope, data);
      }
    } catch (e) {
      toast.error(
        e instanceof ApiError && e.status === 409
          ? `A label named ${data.label} with this color already exists`
          : `Failed to ${label ? "update" : "create"} label`,
      );
      return;
    }
    toast.success(label ? "Label updated" : "Label created");
    setOpen(false);
    onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{Trigger}</DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{label ? "Edit label" : "New label"}</DialogTitle>
          <DialogDescription>
            Labels are inherited by everything below this level.
          </DialogDescription>
        </DialogHeader>
        <div className="flex min-h-16 items-center justify-center rounded-lg border border-dashed p-4">
          {HEX_COLOR.test(color) ? (
            <LabelBadge
              label={name || "Label preview"}
              backgroundColor={color}
            />
          ) : null}
        </div>
        <Form {...form}>
          <form
            className="flex flex-col gap-6"
            onSubmit={form.handleSubmit(handleSubmit)}
          >
            <FormField
              control={form.control}
              name="label"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input
                      data-testid="label-name-input"
                      required
                      maxLength={LABEL_MAX_LENGTH}
                      placeholder="e.g. production"
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      data-testid="label-description-input"
                      rows={2}
                      maxLength={DESCRIPTION_MAX_LENGTH}
                      placeholder="Optional"
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="backgroundColor"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Color</FormLabel>
                  <LabelColorPicker
                    value={field.value}
                    onChange={field.onChange}
                  />
                </FormItem>
              )}
            />
            <DialogFooter className="gap-2 mt-4">
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </DialogClose>
              <Button
                data-testid="submit-label-button"
                type="submit"
                disabled={form.formState.isSubmitting}
              >
                {label ? "Save changes" : "Create label"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default NewLabelDialog;
