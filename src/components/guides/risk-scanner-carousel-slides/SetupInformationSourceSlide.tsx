// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { Button } from "@/components/ui/button";
import { CarouselItem } from "@/components/ui/carousel";
import { DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useEffect } from "react";
import type { FunctionComponent } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "@/lib/toast";
import ArtifactForm from "../../common/ArtifactForm";
import type { ArtifactFormValues } from "../../common/ArtifactForm";
import { Form } from "../../ui/form";

interface SetupInformationSourceSlideProps {
  api?: {
    scrollTo: (index: number) => void;
    reInit: () => void;
  };
  prevIndex: number;
  onInformationSourceSetup: (params: {
    branchOrTagName: string;
    isTag: boolean;
    artifactName: string;
    isDefault: boolean;
    informationSources: Array<{ url: string; purl?: string }>;
  }) => Promise<void>;
  onboarding?: boolean;
}

export const SetupInformationSourceSlide: FunctionComponent<
  SetupInformationSourceSlideProps
> = ({ api, onInformationSourceSetup, prevIndex, onboarding }) => {
  const form = useForm<ArtifactFormValues>({
    defaultValues: {
      artifactName: "",
      informationSources: [],
    },
  });

  const sources = useWatch({
    control: form.control,
    name: "informationSources",
  });
  // this is necessary since we sometimes add a purl and thus the form object changes
  // we do this dynamically in the artifact form itself.
  const sourceURLs = sources.reduce((acc, curr) => acc + curr.url, "");
  // validation messages change the slide height, otherwise the buttons get cut off
  const errorFields = Object.keys(form.formState.errors).join(",");
  useEffect(() => {
    api?.reInit();
  }, [api, sources.length, sourceURLs, errorFields]);

  const handleSubmit = async (data: ArtifactFormValues) => {
    if (data.informationSources.length === 0) {
      toast.error("Please add at least one information source URL.");
      return;
    }
    if (data.informationSources.some((el) => !el.url || el.url.trim() === "")) {
      toast.error("Please ensure all information source URLs are valid.");
      return;
    }

    if (!data.artifactName || data.artifactName.trim() === "") {
      toast.error("Please provide a valid artifact name.");
      return;
    }

    await onInformationSourceSetup({
      branchOrTagName: "main",
      isTag: false,
      artifactName: data.artifactName,
      isDefault: true,
      informationSources: data.informationSources || [],
    });
  };

  return (
    <CarouselItem>
      <DialogHeader>
        <DialogTitle>
          Do you want to connect external URLs or create a release asset?
        </DialogTitle>
      </DialogHeader>
      <Form {...form}>
        <form
          className="flex flex-col px-1 mt-10 gap-4"
          onSubmit={form.handleSubmit(handleSubmit)}
        >
          <ArtifactForm form={form} isEditMode={false} />
          <div className="mt-4 flex flex-wrap flex-row gap-2 justify-end">
            {!onboarding && (
              <Button
                variant={"secondary"}
                type="button"
                id="setup-information-sources-back-to-selection"
                onClick={() => api?.scrollTo(prevIndex)}
              >
                Back
              </Button>
            )}
            <Button
              isSubmitting={form.formState.isSubmitting}
              id="setup-information-sources-create"
              data-testid="setup-information-sources-create"
              type="submit"
            >
              Create
            </Button>
          </div>
        </form>
      </Form>
    </CarouselItem>
  );
};
