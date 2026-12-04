// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import { useActiveOrg } from "@/hooks/useActiveOrg";
import { toast } from "@/lib/toast";
import { ApiError } from "@/services/apiClient";
import type { Team, TeamRequest } from "@/services/teamService";
import { createTeam, updateTeam } from "@/services/teamService";
import { classNames } from "@/utils/common";
import { useState, type FunctionComponent, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface Props {
  Trigger: ReactNode;
  onSuccess: () => void;
  team?: Team;
}

const nameMaxLength = 256;
const descriptionMaxLength = 2000;

const TeamDialog: FunctionComponent<Props> = ({ Trigger, onSuccess, team }) => {
  const org = useActiveOrg();
  const defaultObject = {
    name: team?.name ?? "",
    description: team?.description ?? "",
  };
  const [open, setOpen] = useState(false);
  const form = useForm<TeamRequest>({
    defaultValues: defaultObject,
  });

  const handleOpenChange = (next: boolean) => {
    if (next) form.reset(defaultObject);
    setOpen(next);
  };

  const handleSubmit = async (data: TeamRequest) => {
    try {
      if (team) {
        await updateTeam(org.slug, team.id, data);
      } else {
        await createTeam(org.slug, data);
      }
    } catch (e) {
      toast.error(
        e instanceof ApiError && e.status === 409
          ? `A team named ${data.name} already exists`
          : `Failed to ${team ? "update" : "create"} team`,
      );
      return;
    }

    toast.success(team ? "Team updated" : "Team created");
    setOpen(false);
    onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{Trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{team ? "Edit team" : "New team"}</DialogTitle>
          <DialogDescription>
            After creating a team you can add members to it and give it access
            to projects and repositories.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            className="flex flex-col gap-4"
            onSubmit={form.handleSubmit(handleSubmit)}
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input required maxLength={nameMaxLength} {...field} />
                  </FormControl>
                  <p
                    className={classNames(
                      "m-1 text-right text-xs",
                      field.value.length > nameMaxLength
                        ? "text-destructive"
                        : "text-muted-foreground",
                    )}
                  >
                    {field.value.length} / {nameMaxLength}
                  </p>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (optional)</FormLabel>
                  <FormControl>
                    <Textarea {...field} />
                  </FormControl>
                  <p
                    className={classNames(
                      "m-1 text-right text-xs",
                      field.value.length > descriptionMaxLength
                        ? "text-destructive"
                        : "text-muted-foreground",
                    )}
                  >
                    {field.value.length} / {descriptionMaxLength}
                  </p>
                </FormItem>
              )}
            />
            <div className="flex justify-end">
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {team ? "Save" : "Add"} team
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default TeamDialog;
