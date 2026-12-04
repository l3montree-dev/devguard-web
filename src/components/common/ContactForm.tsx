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
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useActiveOrg } from "@/hooks/useActiveOrg";
import { useActiveProject } from "@/hooks/useActiveProject";
import { useLabels } from "@/hooks/useLabels";
import { toast } from "@/lib/toast";
import type { ConfigScope } from "@/services/configFileService";
import {
  contactColor,
  createLabel,
  deleteLabel,
  effectiveContact,
  formatContactLabel,
  updateLabel,
} from "@/services/labelService";
import type { Contact } from "@/services/labelService";
import { useEffect } from "react";
import type { FunctionComponent } from "react";
import { useForm } from "react-hook-form";
import Callout from "./Callout";

interface Props {
  scope: ConfigScope;
}

const scopeName: Record<ConfigScope["level"], string> = {
  organization: "organization",
  project: "group",
  asset: "repository",
};

const emptyContact: Contact = { name: "", phone: "", email: "" };

const ContactForm: FunctionComponent<Props> = ({ scope }) => {
  const { data: labels, isLoading, mutate } = useLabels(scope);
  const org = useActiveOrg();
  const project = useActiveProject();

  const current = labels ? effectiveContact(labels, scope) : undefined;
  const own = current && !current.inherited ? current.label : undefined;

  const form = useForm<Contact>({ defaultValues: emptyContact });

  useEffect(() => {
    form.reset(current?.contact ?? emptyContact);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.label.id, current?.label.label]);

  const handleSubmit = async (contact: Contact) => {
    const body = {
      label: formatContactLabel(contact),
      backgroundColor: contactColor,
      description: "",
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
        className="flex flex-col gap-4"
        onSubmit={form.handleSubmit(handleSubmit)}
      >
        {current?.inherited && (
          <Callout intent="info" showIcon>
            <span className="text-sm">
              This contact is inherited from the{" "}
              {current.inherited === "organization"
                ? `organization ${org.name}`
                : `group ${project.name}`}
              . Saving creates a contact for this {scopeName[scope.level]} which
              overrides it.
            </span>
          </Callout>
        )}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input required maxLength={100} {...field} />
              </FormControl>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone number</FormLabel>
              <FormControl>
                <Input
                  type="tel"
                  maxLength={30}
                  {...field}
                  onChange={(e) =>
                    field.onChange(e.target.value.replace(/[^\d+\-/() ]/g, ""))
                  }
                />
              </FormControl>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email address</FormLabel>
              <FormControl>
                <Input type="email" maxLength={100} {...field} />
              </FormControl>
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-2">
          {own && (
            <Button type="button" variant="outline" onClick={handleDelete}>
              Remove contact
            </Button>
          )}
          <Button type="submit" disabled={form.formState.isSubmitting}>
            Save contact
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default ContactForm;
