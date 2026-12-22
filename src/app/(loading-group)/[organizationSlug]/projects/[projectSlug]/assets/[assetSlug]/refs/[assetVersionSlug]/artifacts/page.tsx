// Copyright 2025 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later
"use client";

import EmptyParty from "@/components/common/EmptyParty";
import Section from "@/components/common/Section";
import Page from "@/components/Page";
import { Button } from "@/components/ui/button";
import { documentationLinks } from "@/const/documentationLinks";
import AuthGuard from "@/components/AuthGuard";
import {
  createArtifact as createArtifactRequest,
  deleteArtifact as deleteArtifactRequest,
  syncArtifactExternalSources,
  updateArtifact as updateArtifactRequest,
} from "@/services/artifactService";
import type {
  ArtifactRequest,
  InformationSource,
} from "@/services/artifactService";
import {
  attachLabelsToArtifact,
  detachLabelsFromArtifact,
  isContactLabel,
} from "@/services/labelService";
import type { Label } from "@/services/labelService";
import { useArtifacts } from "@/hooks/useArtifacts";
import { useLabels } from "@/hooks/useLabels";
import type { ArtifactFormValues } from "@/components/common/ArtifactForm";
import type { ArtifactDTO } from "@/types/dto";
import { QuestionMarkCircleIcon } from "@heroicons/react/24/outline";
import { difference, uniqBy } from "lodash";
import { TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "@/lib/toast";
import ArtifactRow, { sourceKey } from "@/components/artifacts/ArtifactRow";
import { BranchTagSelector } from "../../../../../../../../../../components/BranchTagSelector";
import ArtifactDialog from "../../../../../../../../../../components/common/ArtifactDialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../../../../../../../../../components/ui/alert-dialog";
import {
  useArtifacts as useInitialArtifacts,
  useRootNodes,
  useUpdateAssetVersionState,
} from "../../../../../../../../../../context/AssetVersionContext";
import { useAssetBranchesAndTags } from "../../../../../../../../../../hooks/useActiveAssetVersion";
import useDecodedParams from "../../../../../../../../../../hooks/useDecodedParams";
import { useActiveAsset } from "@/hooks/useActiveAsset";

const Artifacts = () => {
  const initialArtifacts = useInitialArtifacts();

  const updateAssetVersionState = useUpdateAssetVersionState();

  const asset = useActiveAsset();

  const [dialogState, setDialogState] = useState<{
    isOpen: boolean;
    mode: "create" | "edit";
    artifact: ArtifactDTO | null;
  }>({
    isOpen: false,
    mode: "create",
    artifact: null,
  });

  const [deleteDialogOpen, setDeleteDialogOpen] = useState<ArtifactDTO | null>(
    null,
  );

  const [selectedSourceUrls, setSelectedSourceUrls] = useState<Set<string>>(
    new Set(),
  );

  const { rootNodes, mutate } = useRootNodes();

  const artifactForm = useForm<ArtifactFormValues>({
    defaultValues: {
      artifactName: "",
      informationSources: [],
      labelIDs: [],
    },
  });

  const { organizationSlug, projectSlug, assetSlug, assetVersionSlug } =
    useDecodedParams() as {
      organizationSlug: string;
      projectSlug: string;
      assetSlug: string;
      assetVersionSlug: string;
    };

  const assetVersionPath = `/${organizationSlug}/projects/${projectSlug}/assets/${assetSlug}/refs/${assetVersionSlug}`;

  const versionScope = {
    organization: organizationSlug,
    projectSlug,
    assetSlug,
    assetVersionSlug,
  };

  // labels are attached by a background job, so the artifacts fetched by the layout might still miss them
  const { data: artifacts = initialArtifacts, mutate: mutateArtifacts } =
    useArtifacts(versionScope);

  const updateArtifacts = (update: (prev: ArtifactDTO[]) => ArtifactDTO[]) => {
    updateAssetVersionState((prev) => ({
      ...prev!,
      artifacts: update(prev!.artifacts),
    }));
    mutateArtifacts((prev) => update(prev ?? initialArtifacts));
  };

  const { data: allAssetLabels = [] } = useLabels({
    level: "asset",
    ...versionScope,
  });

  const dialogLabels = uniqBy(
    [
      ...allAssetLabels.filter((label) => !isContactLabel(label)),
      ...(dialogState.artifact?.labels ?? []),
    ],
    "id",
  );

  const openCreateDialog = () => {
    setDialogState({
      isOpen: true,
      mode: "create",
      artifact: null,
    });
    artifactForm.reset({
      artifactName: "",
      informationSources: [],
      labelIDs: [],
    });
  };

  const openEditDialog = (artifact: ArtifactDTO) => {
    setDialogState({
      isOpen: true,
      mode: "edit",
      artifact: artifact,
    });
    artifactForm.reset({
      artifactName: artifact.artifactName,
      informationSources:
        rootNodes && artifact.artifactName in rootNodes
          ? rootNodes[artifact.artifactName]
          : [],
      labelIDs: (artifact.labels ?? []).map((label) => label.id),
    });
  };

  const closeDialog = () => {
    setDialogState({
      isOpen: false,
      mode: "create",
      artifact: null,
    });
    artifactForm.reset();
  };

  const handleSubmit = async (data: ArtifactFormValues) => {
    let success = false;

    if (dialogState.mode === "create") {
      success = await createArtifact(data);
    } else if (dialogState.mode === "edit" && dialogState.artifact) {
      success = await updateArtifact({
        artifactName: data.artifactName,
        informationSources: data.informationSources,
      });
    }

    if (success) {
      await syncArtifactLabels(
        data.artifactName,
        dialogState.artifact?.labels ?? [],
        data.labelIDs ?? [],
      );
      mutate();
      closeDialog();
    }
  };

  const syncArtifactLabels = async (
    artifactName: string,
    attached: Label[],
    labelIDs: string[],
  ) => {
    const attachedIDs = attached.map((label) => label.id);
    const toAttach = difference(labelIDs, attachedIDs);
    const toDetach = difference(attachedIDs, labelIDs);
    if (toAttach.length === 0 && toDetach.length === 0) return;

    try {
      await Promise.all([
        toAttach.length > 0 &&
          attachLabelsToArtifact(versionScope, artifactName, toAttach),
        toDetach.length > 0 &&
          detachLabelsFromArtifact(versionScope, artifactName, toDetach),
      ]);
    } catch (error) {
      toast.error("Failed to update artifact labels: " + String(error));
      return;
    }

    const labels = dialogLabels.filter((label) => labelIDs.includes(label.id));
    updateArtifacts((prev) =>
      prev.map((a) => (a.artifactName === artifactName ? { ...a, labels } : a)),
    );
  };

  const handleDelete = async () => {
    if (deleteDialogOpen) {
      try {
        await deleteArtifactRequest(
          versionScope,
          deleteDialogOpen.artifactName,
        );
      } catch (error) {
        toast.error("Failed to delete artifact: " + String(error));
        return;
      }
      updateArtifacts((prev) =>
        prev.filter((a) => a.artifactName != deleteDialogOpen.artifactName),
      );

      toast.success("Artifact deleted");
      setDeleteDialogOpen(null);
    }
  };

  const syncExternalSources = async (artifactName: string) => {
    try {
      await syncArtifactExternalSources(versionScope, artifactName);
    } catch (error) {
      toast.error("Failed to sync external sources: " + String(error));
      return;
    }

    toast.success("External sources synced. Reload required to see updates.");
  };

  const createArtifact = async (data: ArtifactRequest): Promise<boolean> => {
    let newArtifact;
    try {
      newArtifact = await createArtifactRequest(versionScope, {
        artifactName: data.artifactName,
        informationSources: data.informationSources || [],
      });
    } catch (error) {
      if ((error as { status?: number }).status === 409) {
        toast.error("Artifact name already used.");
        return false;
      }
      toast.error("Failed to create artifact: " + String(error));
      return false;
    }

    updateArtifacts((prev) => [...prev, newArtifact]);
    mutate();
    toast.success("Artifact created successfully");
    return true;
  };

  const updateArtifact = async (
    artifact: ArtifactRequest,
  ): Promise<boolean> => {
    let resp;
    try {
      resp = await updateArtifactRequest(versionScope, {
        artifactName: artifact.artifactName,
        informationSources: artifact.informationSources || [],
      });
    } catch (error) {
      toast.error("Failed to update artifact: " + String(error));
      return false;
    }
    const updatedArtifact = resp.artifact;

    if (resp.invalidURLs && resp.invalidURLs.length > 0) {
      toast.error(
        `Some upstream URLs were invalid: ${resp.invalidURLs.map((r) => r.url + ": " + r.reason).join(", ")}`,
      );
      return false;
    }

    updateArtifacts((prev) =>
      prev.map((a) =>
        a.artifactName === artifact.artifactName
          ? { ...updatedArtifact, labels: a.labels }
          : a,
      ),
    );
    mutate();
    toast.success("Artifact updated");
    return true;
  };

  const { branches, tags } = useAssetBranchesAndTags();

  const handleToggleSource = (url: string) => {
    setSelectedSourceUrls((prev) => {
      const next = new Set(prev);
      if (next.has(url)) {
        next.delete(url);
      } else {
        next.add(url);
      }
      return next;
    });
  };

  const handleToggleAllSources = (urls: string[]) => {
    setSelectedSourceUrls((prev) => {
      const next = new Set(prev);
      const allSelected = urls.every((url) => next.has(url));
      if (allSelected) {
        urls.forEach((url) => next.delete(url));
      } else {
        urls.forEach((url) => next.add(url));
      }
      return next;
    });
  };

  const handleBulkDeleteSources = async () => {
    const urlsToDelete = Array.from(selectedSourceUrls);
    if (urlsToDelete.length === 0) return;

    // Group selected URLs by artifact
    const artifactUpdates: Array<{
      artifactName: string;
      remainingSources: InformationSource[];
    }> = [];

    for (const artifact of artifacts) {
      const artifactSources = rootNodes?.[artifact.artifactName] || [];
      const remainingSources = artifactSources.filter(
        (source) =>
          !urlsToDelete.includes(sourceKey(artifact.artifactName, source.url)),
      );

      // Only include artifacts that have sources being deleted
      if (
        remainingSources.length !== artifactSources.length ||
        urlsToDelete.includes(`artifact:${artifact.artifactName}`)
      ) {
        artifactUpdates.push({
          artifactName: artifact.artifactName,
          remainingSources,
        });
      }
    }

    if (artifactUpdates.length === 0) {
      toast.info("Nothing to delete");
      return;
    }

    toast.info(`Deleting ${artifactUpdates.length} artifact(s)...`);

    const results = await Promise.all(
      artifactUpdates.map(async ({ artifactName, remainingSources }) => {
        // an artifact whose last source is removed is deleted outright
        const deleted = remainingSources.length === 0;

        try {
          if (deleted) {
            await deleteArtifactRequest(versionScope, artifactName);
          } else {
            await updateArtifactRequest(versionScope, {
              artifactName,
              informationSources: remainingSources,
            });
          }
          return { artifactName, ok: true, deleted };
        } catch (error) {
          console.error("Error updating artifact:", artifactName, error);
          return { artifactName, ok: false, deleted };
        }
      }),
    );

    const successCount = results.filter((r) => r.ok).length;
    const errorCount = results.length - successCount;
    const deletedArtifactNames = results
      .filter((r) => r.ok && r.deleted)
      .map((r) => r.artifactName);

    if (deletedArtifactNames.length > 0) {
      updateArtifacts((prev) =>
        prev.filter((a) => !deletedArtifactNames.includes(a.artifactName)),
      );
    }

    if (successCount > 0) {
      toast.success(
        deletedArtifactNames.length > 0
          ? `Successfully deleted ${deletedArtifactNames.length} artifact(s)`
          : `Successfully removed sources from ${successCount} artifact(s)`,
      );
      mutate();
    }
    if (errorCount > 0) {
      toast.error(`Failed to update ${errorCount} artifact(s)`);
    }

    setSelectedSourceUrls(new Set());
  };

  return (
    <Page title={"Artifacts (" + asset.name + ")"}>
      <div className="flex flex-row">
        <div className="flex-1">
          <div className="mb-4 flex items-center justify-between">
            <BranchTagSelector branches={branches} tags={tags} />
            <AuthGuard require="admin">
              <Button
                data-testid="create-artifact-button"
                onClick={openCreateDialog}
              >
                Create new Artifact
              </Button>
            </AuthGuard>
          </div>
          <Section
            primaryHeadline
            description={
              <span>
                Manage and view artifacts associated with this ref (branch or
                tag). An artifact represents a build output or deliverable
                linked to your repository (e.g. source code, binaries, container
                images).{" "}
                <Link
                  className="text-primary text-sm inline-flex items-center gap-1"
                  href={documentationLinks.artifactExplaining}
                  target="_blank"
                >
                  <QuestionMarkCircleIcon className="w-3 h-3" />
                  Learn more about artifacts.
                </Link>
              </span>
            }
            title="Manage Artifacts"
            forceVertical
          >
            <div>
              {artifacts.length === 0 ? (
                <EmptyParty
                  title="No Artifacts Available"
                  description="There are currently no artifacts associated with this ref (branch or tag)."
                />
              ) : (
                <div className="overflow-hidden rounded-lg border">
                  <div className="overflow-auto">
                    <table className="w-full overflow-x-auto text-sm">
                      <thead className="border-b bg-card text-foreground">
                        {/* Bulk action row - shown when sources are selected and user is logged in */}
                        <AuthGuard require="admin">
                          {selectedSourceUrls.size > 0 && (
                            <tr className="bg-muted/50">
                              <td colSpan={4} className="px-4 py-2">
                                <div className="flex flex-row items-center justify-between">
                                  <span className="text-sm mr-2">
                                    {selectedSourceUrls.size} item
                                    {selectedSourceUrls.size !== 1
                                      ? "s"
                                      : ""}{" "}
                                    selected
                                  </span>
                                  <div className="flex flex-row items-center gap-2">
                                    <Button
                                      variant="destructive"
                                      size="sm"
                                      onClick={handleBulkDeleteSources}
                                    >
                                      Delete Selected
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() =>
                                        setSelectedSourceUrls(new Set())
                                      }
                                    >
                                      Clear Selection
                                    </Button>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </AuthGuard>
                        <tr>
                          <th className="p-4 text-left">Artifact Name</th>
                          <th className="p-4 text-left">SBOM Sources</th>
                          <th className="p-4 text-left">Labels</th>
                          <AuthGuard require="admin">
                            <th className="w-12" />
                          </AuthGuard>
                        </tr>
                      </thead>
                      <tbody className="text-sm text-foreground">
                        {artifacts.map((artifact, i) => (
                          <ArtifactRow
                            key={artifact.artifactName}
                            artifact={artifact}
                            index={i}
                            rootNodes={rootNodes![artifact.artifactName] || []}
                            href={`${assetVersionPath}?artifact=${encodeURIComponent(artifact.artifactName)}`}
                            selectedSourceUrls={selectedSourceUrls}
                            onToggleSource={handleToggleSource}
                            onToggleAllSources={handleToggleAllSources}
                            onEdit={() => openEditDialog(artifact)}
                            onSync={() =>
                              syncExternalSources(artifact.artifactName)
                            }
                            onDelete={() => setDeleteDialogOpen(artifact)}
                          />
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </Section>
        </div>
      </div>

      <ArtifactDialog
        form={artifactForm}
        isOpen={dialogState.isOpen}
        onOpenChange={(open) => !open && closeDialog()}
        onSubmit={handleSubmit}
        onDelete={dialogState.mode === "edit" ? handleDelete : undefined}
        isEditMode={dialogState.mode === "edit"}
        labels={dialogLabels}
      />
      <AlertDialog
        open={Boolean(deleteDialogOpen)}
        onOpenChange={() => setDeleteDialogOpen(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              <TriangleAlert className="mr-2 inline-block h-6 w-6 text-destructive" />
              Are you sure you want to delete this artifact?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. All data associated with this ref
              will be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              data-testid="confirm-artifact-deletion"
              onClick={() => handleDelete()}
            >
              <span>Confirm</span>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Page>
  );
};

export default Artifacts;
