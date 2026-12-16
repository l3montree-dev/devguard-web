// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useLabelSource, useLabels } from "@/hooks/useLabels";
import { toast } from "@/lib/toast";
import type { ConfigScope } from "@/services/configFileService";
import {
  contactColor,
  contactLabel,
  contactName,
  createLabel,
  deleteLabel,
  isContactLabel,
  updateLabel,
} from "@/services/labelService";
import type { FunctionComponent } from "react";
import { useForm } from "react-hook-form";
import Callout from "./Callout";

interface Props {
  scope: ConfigScope;
}

interface Contact {
  name: string;
  description: string;
}

export const scopeName: Record<ConfigScope["level"], string> = {
  organization: "organization",
  project: "group",
  asset: "repository",
};

const ContactForm: FunctionComponent<Props> = ({ scope }) => {
  const { data: labels, isLoading, mutate } = useLabels(scope);
  const labelSource = useLabelSource(scope);

  const current = labels?.find(isContactLabel);
  const inheritedFrom = current && labelSource(current);
  const own = inheritedFrom ? undefined : current;

  const form = useForm<Contact>({
    values: {
      name: current ? contactName(current.label) : "",
      description: current?.description ?? "",
    },
    mode: "onTouched",
  });

  const handleSubmit = async (contact: Contact) => {
    const body = {
      label: contactLabel(contact.name.trim()),
      description: contact.description.trim(),
      backgroundColor: contactColor,
      celExpression: "",
    };
    try {
      if (own) {
        await updateLabel(scope, body, own.id);
      } else {
        await createLabel(scope, body);
      }
    } catch {
      toast.error("Failed to save contact");
      return;
    }
    toast.success("Contact saved");
    mutate();
  };

  const handleDelete = async () => {
    if (!own) return;
    try {
      await deleteLabel(scope, own.id);
    } catch {
      toast.error("Failed to remove contact");
      return;
    }
    toast.success("Contact removed");
    mutate();
  };

  if (isLoading) {
    return <Skeleton className="h-48 w-full" />;
  }

  return (
    <Form {...form}>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={form.handleSubmit(handleSubmit)}
      >
        {inheritedFrom && (
          <Callout intent="info" showIcon>
            <span className="text-sm">
              This contact is inherited from {inheritedFrom}. Saving creates a
              contact for this {scopeName[scope.level]} which overrides it.
            </span>
          </Callout>
        )}
        <FormField
          control={form.control}
          name="name"
          rules={{
            validate: (value) => !!value.trim() || "Name is required",
          }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input
                  data-testid="contact-name-input"
                  placeholder="Team Platform"
                  maxLength={100}
                  {...field}
                />
              </FormControl>
              <FormMessage />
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
                  data-testid="contact-description-input"
                  placeholder="How to reach the contact, e.g. the team channel"
                  maxLength={2000}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-2">
          {own && (
            <Button type="button" variant="outline" onClick={handleDelete}>
              Remove contact
            </Button>
          )}
          <Button
            data-testid="save-contact-button"
            type="submit"
            disabled={form.formState.isSubmitting}
          >
            Save contact
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default ContactForm;
