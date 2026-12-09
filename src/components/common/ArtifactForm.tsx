// Copyright 2025 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import type { ArtifactRequest } from "@/services/artifactService";
import type { Label } from "@/services/labelService";
import { AlertTriangle, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useFieldArray } from "react-hook-form";
import type { UseFormReturn } from "react-hook-form";
import { Button } from "../ui/button";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Input } from "../ui/input";

import { validateArtifactNameAgainstPurlSpec } from "../../utils/common";
import { documentationLinks } from "@/const/documentationLinks";
import { Alert, AlertDescription } from "../ui/alert";
import LabelPicker from "./LabelPicker";

export type ArtifactFormValues = ArtifactRequest & { labelIDs?: string[] };

interface Props {
  form: UseFormReturn<ArtifactFormValues>;
  isEditMode?: boolean;
  labels?: Label[];
  onNavigate?: () => void;
}

const ArtifactForm = ({
  form,
  isEditMode = false,
  labels,
  onNavigate,
}: Props) => {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "informationSources" as const,
  });

  const artifactName = form.watch("artifactName");

  const purlValidation = validateArtifactNameAgainstPurlSpec(artifactName);

  return (
    <>
      <FormField
        control={form.control}
        name="artifactName"
        rules={{
          required: "Artifact name is required",
          validate: (value) =>
            !value?.includes("@") || "You shall not enter a version/branch",
        }}
        render={({ field }) => (
          <FormItem className="mt-2">
            <FormLabel>Artifact Name</FormLabel>
            <FormControl>
              <Input
                data-testid="artifact-name-input"
                placeholder="Enter artifact name"
                disabled={isEditMode}
                {...field}
              />
            </FormControl>
            <FormDescription>
              Artifact names should be{" "}
              <Link
                target="_blank"
                href="https://github.com/package-url/purl-spec"
              >
                Package-URLs
              </Link>{" "}
              without the Version Information. Format:{" "}
              <code className="text-xs bg-muted px-1 rounded">
                pkg:&lt;type&gt;/&lt;namespace&gt;/&lt;name&gt;
              </code>
              {" (e.g., "}
              <code className="text-xs bg-muted px-1 rounded">
                pkg:npm/express
              </code>
              {", "}
              <code className="text-xs bg-muted px-1 rounded">
                pkg:maven/org.apache/commons
              </code>
              {"). Any Qualifiers can be added straight to the artifact name."}
            </FormDescription>
            <FormMessage />
            {field.value?.includes("@") && (
              <p className="mt-1 text-sm text-muted-foreground">
                DevGuard automatically appends the branch or version (the ref)
                to the artifact name, so adding it here yourself causes a
                duplicated reference (e.g. <code>@main@main</code>).{" "}
                <Link
                  target="_blank"
                  className="underline"
                  href={documentationLinks.artifactVersioning}
                >
                  Learn why
                </Link>
                .
              </p>
            )}
          </FormItem>
        )}
      />

      {!purlValidation.isValid && (
        <Alert variant={"default"}>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{purlValidation.warning}</AlertDescription>
        </Alert>
      )}

      {labels && (
        <FormField
          control={form.control}
          name="labelIDs"
          render={({ field }) => (
            <FormItem className="py-4">
              <FormLabel>Labels</FormLabel>
              <LabelPicker
                labels={labels}
                value={field.value ?? []}
                onChange={field.onChange}
                onNavigate={onNavigate}
              />
            </FormItem>
          )}
        />
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <FormLabel>SBOM Sources/ Origins</FormLabel>
          <Button
            data-testid="sbom-url-upload-button"
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ url: "" })}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add SBOM URL
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          DevGuard periodically fetches SBOMs from these publicly reachable URLs
          and adds each one as a source/ origin of this artifact.
        </p>

        {fields.map((field, index) => (
          <div key={field.id} className="flex items-start gap-2">
            <FormField
              control={form.control}
              name={`informationSources.${index}.url`}
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormControl>
                    <Input
                      data-testid="upstream-url-field"
                      placeholder="https://example.com/sbom.json"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Remove SBOM URL"
              className="text-muted-foreground"
              onClick={() => remove(index)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    </>
  );
};

export default ArtifactForm;
