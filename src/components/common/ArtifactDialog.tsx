// Copyright 2025 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Label } from "@/services/labelService";
import type { UseFormReturn } from "react-hook-form";
import { Button } from "../ui/button";
import { Form } from "../ui/form";
import ArtifactForm from "./ArtifactForm";
import type { ArtifactFormValues } from "./ArtifactForm";

interface Props {
  form: UseFormReturn<ArtifactFormValues>;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSubmit?: (data: ArtifactFormValues) => Promise<void> | void;
  onDelete?: () => Promise<void> | void;
  isEditMode?: boolean;
  labels?: Label[];
}

const ArtifactDialog = ({
  form,
  isOpen,
  onOpenChange,
  onSubmit,
  isEditMode = false,
  labels,
}: Props) => {
  const handleSubmit = async (data: ArtifactFormValues) => {
    if (onSubmit) {
      await onSubmit(data);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? "Edit artifact" : "Create new artifact"}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Update the artifact details, labels and external SBOM URLs."
              : "Create a new artifact to associate with this repository."}
          </DialogDescription>
        </DialogHeader>
        <hr />
        <Form {...form}>
          <form
            className="flex flex-col gap-4"
            onSubmit={form.handleSubmit(handleSubmit)}
          >
            <ArtifactForm
              form={form}
              isEditMode={isEditMode}
              labels={labels}
              onNavigate={() => onOpenChange?.(false)}
            />
            <DialogFooter>
              <div className="flex w-full flex-col justify-end gap-4 items-end">
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onOpenChange?.(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    data-testid="submit-artifact-button"
                    disabled={form.formState.isSubmitting}
                    type="submit"
                    variant="default"
                  >
                    {form.formState.isSubmitting
                      ? isEditMode
                        ? "Updating..."
                        : "Creating..."
                      : isEditMode
                        ? "Update"
                        : "Create"}
                  </Button>
                </div>
              </div>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default ArtifactDialog;
