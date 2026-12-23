// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import CelCodeBlock from "@/components/common/CelCodeBlock";
import {
  ARTIFACT_LABEL_COMPLETIONS,
  checkCelSyntax,
} from "@/components/common/celLinter";
import { toast } from "@/lib/toast";
import { ApiError } from "@/services/apiClient";
import type { ConfigScope } from "@/services/configFileService";
import type { Label, LabelCreateRequest } from "@/services/labelService";
import { createLabel, updateLabel } from "@/services/labelService";
import { HEX_COLOR, randomLabelColor } from "@/utils/labelColor";
import { useState, type FunctionComponent, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { AlertTriangle } from "lucide-react";
import LabelBadge from "./LabelBadge";
import LabelColorPicker from "./LabelColorPicker";
import { Alert, AlertDescription } from "./ui/alert";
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

const CEL_EXPRESSION_PLACEHOLDER = `// Optional - attaches the label to every artifact the expression matches, e.g.
// ref.isLatestTagByCreatedAt
// ref.isLatestTagBySemverStable && artifact.name.startsWith("pkg:oci/")`;

// The rules people usually want, one click away.
const EXAMPLES: Array<{ label: string; expression: string }> = [
  {
    label: "Latest tag",
    expression: "ref.isLatestTagByCreatedAt",
  },
  {
    label: "Default branch",
    expression: "ref.defaultBranch",
  },
  {
    label: "Container images",
    expression: 'artifact.name.startsWith("pkg:oci/")',
  },
  {
    label: "amd64 artifacts",
    expression: 'artifact.name.contains("arch=amd64")',
  },
];

const NewLabelDialog: FunctionComponent<Props> = ({
  scope,
  Trigger,
  onSuccess,
  label,
}) => {
  const [open, setOpen] = useState(false);
  const form = useForm<LabelCreateRequest>({
    defaultValues: {
      label: "",
      description: "",
      backgroundColor: "",
      celExpression: "",
    },
  });
  const name = useWatch({ control: form.control, name: "label" });
  const color = useWatch({ control: form.control, name: "backgroundColor" });
  const celExpression =
    useWatch({ control: form.control, name: "celExpression" }) ?? "";
  const removesRule =
    Boolean(label?.celExpression) && celExpression.trim() === "";
  const syntaxError =
    celExpression.trim() === ""
      ? null
      : checkCelSyntax(celExpression, ARTIFACT_LABEL_COMPLETIONS);

  const handleOpenChange = (next: boolean) => {
    if (next) {
      form.reset({
        label: label?.label ?? "",
        description: label?.description ?? "",
        backgroundColor: label?.backgroundColor ?? randomLabelColor(),
        celExpression: label?.celExpression ?? "",
      });
    }
    setOpen(next);
  };

  const handleSubmit = async (data: LabelCreateRequest) => {
    // an empty expression turns the label into a manual one
    data = { ...data, celExpression: data.celExpression?.trim() ?? "" };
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
          : e instanceof ApiError && e.status === 400 && data.celExpression
            ? "The server rejected the CEL expression. Check the field names and functions used."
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
      <DialogContent className="max-w-lg">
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
            <FormField
              control={form.control}
              name="celExpression"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Automatic rule</FormLabel>
                  <div className="flex flex-row flex-wrap gap-2">
                    {EXAMPLES.map((example) => (
                      <Button
                        key={example.label}
                        type="button"
                        variant={
                          field.value === example.expression
                            ? "secondary"
                            : "outline"
                        }
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => field.onChange(example.expression)}
                      >
                        {example.label}
                      </Button>
                    ))}
                  </div>
                  <CelCodeBlock
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    language="cel-artifact-label"
                    height={100}
                    placeholder={CEL_EXPRESSION_PLACEHOLDER}
                  />
                  {syntaxError ? (
                    <span className="text-xs text-destructive">
                      {syntaxError.message}
                    </span>
                  ) : removesRule ? (
                    <Alert variant="default">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        Removing the rule detaches this label from every
                        artifact it is attached to. Afterwards you can attach it
                        manually again.
                      </AlertDescription>
                    </Alert>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      Optional. The label is attached to every artifact the
                      expression matches. Type{" "}
                      <code className="font-mono">artifact.</code> or{" "}
                      <code className="font-mono">ref.</code> for suggestions.
                    </span>
                  )}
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
                disabled={form.formState.isSubmitting || !!syntaxError}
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
