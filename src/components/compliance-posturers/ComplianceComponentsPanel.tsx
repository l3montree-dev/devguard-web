// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import AuthGuard from "@/components/AuthGuard";
import Alert from "@/components/common/Alert";
import { Tile, TileGrid, UploadTile } from "@/components/common/Tile";
import { Badge } from "@/components/ui/badge";
import { AsyncButton, Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useComplianceComponents } from "@/hooks/useCompliancePostures";
import {
  useDefaultComponents,
  useDocumentOrigin,
} from "@/hooks/useOscalDocuments";
import { toast } from "@/lib/toast";
import type { ComplianceScope } from "@/services/compliancePostureService";
import type { DefaultComplianceComponent } from "@/services/oscalDocumentService";
import {
  deleteComplianceComponent,
  uploadComponents,
} from "@/services/oscalDocumentService";
import type { ComplianceComponentImplementsControlDTO } from "@/types/dto";
import { uniq } from "lodash";
import { Trash2 } from "lucide-react";
import type { FunctionComponent } from "react";
import ComplianceComponentIcon from "./ComplianceComponentIcon";
import FrameworkIcon from "./FrameworkIcon";
import { errorMessage, inheritedLabel } from "./OscalDocumentsPanel";

const frameworksOf = (
  implementedControls: ComplianceComponentImplementsControlDTO[],
) =>
  uniq(
    (implementedControls ?? []).map(
      (ic) => ic.frameworkControlId.split(":")[0],
    ),
  );

interface Props {
  scope: ComplianceScope;
  onOpenComponent: (componentId: string) => void;
}

const ComplianceComponentsPanel: FunctionComponent<Props> = ({
  scope,
  onOpenComponent,
}) => {
  const {
    data: components,
    isLoading,
    mutate,
  } = useComplianceComponents(scope);
  const origin = useDocumentOrigin(scope);
  const { data: defaultComponents } = useDefaultComponents();

  const activeUuids = new Set((components ?? []).map((c) => c.uuid));

  const handleActivate = async (component: DefaultComplianceComponent) => {
    try {
      await uploadComponents(scope, component.oscalDocument);
      await mutate();
      toast.success(`${component.title} activated`);
    } catch (e) {
      toast.error(`Could not activate ${component.title}`, {
        description: errorMessage(e),
      });
    }
  };

  const handleUpload = async (file: File) => {
    let document: unknown;
    try {
      document = JSON.parse(await file.text());
    } catch {
      toast.error("The file is not valid JSON");
      return;
    }
    try {
      await uploadComponents(scope, document);
      await mutate();
      toast.success(`${file.name} uploaded`);
    } catch (e) {
      toast.error("Could not upload the components", {
        description: errorMessage(e),
      });
    }
  };

  const handleDelete = async (componentId: string, title: string) => {
    try {
      await deleteComplianceComponent(scope, componentId);
      await mutate();
      toast.success(`${title} removed`);
    } catch (e) {
      toast.error(`Could not remove ${title}`, {
        description: errorMessage(e),
      });
    }
  };

  if (isLoading) {
    return (
      <TileGrid>
        {Array.from(Array(3).keys()).map((i) => (
          <Skeleton key={i} className="h-36 w-full" />
        ))}
      </TileGrid>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        Components implement compliance controls (e.g. branch protection). They
        apply here and on every level below and can only be removed on the level
        they were added on.
      </p>
      <TileGrid>
        {(components ?? []).map((component) => {
          const controlCount = component.implementedControls?.length ?? 0;
          const componentOrigin = origin(component);
          return (
            <Tile
              key={component.id}
              data-testid="compliance-component-tile"
              icon={<ComplianceComponentIcon title={component.title} />}
              title={component.title}
              subtitle={`${controlCount} implemented ${controlCount === 1 ? "control" : "controls"}`}
              description={component.description}
              onSelect={() => onOpenComponent(component.id)}
              action={
                componentOrigin === "own" && (
                  <AuthGuard require="admin">
                    <Alert
                      title={`Remove ${component.title}?`}
                      description="Its compliance statements are removed as well."
                      confirmLabel="Remove"
                      onConfirm={() =>
                        handleDelete(component.id, component.title)
                      }
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Remove ${component.title}`}
                        data-testid={`remove-${component.title}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </Alert>
                  </AuthGuard>
                )
              }
              footer={
                <>
                  <div className="flex flex-row flex-wrap gap-x-3 gap-y-1">
                    {frameworksOf(component.implementedControls).map(
                      (framework) => (
                        <span
                          key={framework}
                          className="flex flex-row items-center gap-1.5"
                        >
                          <FrameworkIcon framework={framework} />
                          {framework}
                        </span>
                      ),
                    )}
                  </div>
                  {componentOrigin !== "own" && (
                    <div>
                      <Badge variant="secondary">
                        {inheritedLabel[componentOrigin]}
                      </Badge>
                    </div>
                  )}
                </>
              }
            />
          );
        })}
        {(defaultComponents ?? [])
          .filter((d) => !activeUuids.has(d.uuid))
          .map((d) => (
            <Tile
              key={d.uuid}
              data-testid="default-compliance-component-tile"
              icon={<ComplianceComponentIcon title={d.title} />}
              title={d.title}
              subtitle={`${d.implementedControlCount} implemented ${d.implementedControlCount === 1 ? "control" : "controls"}`}
              description={d.description}
              action={
                <AuthGuard require="admin">
                  <AsyncButton
                    variant="secondary"
                    size="sm"
                    data-testid={`activate-${d.title}`}
                    onClick={() => handleActivate(d)}
                  >
                    Activate
                  </AsyncButton>
                </AuthGuard>
              }
              footer={<span>Not activated</span>}
            />
          ))}
        <AuthGuard require="admin">
          <UploadTile
            label="Upload components"
            accept={{ "application/json": [".json"] }}
            data-testid="upload-compliance-components"
            onFile={handleUpload}
          />
        </AuthGuard>
      </TileGrid>
    </div>
  );
};

export default ComplianceComponentsPanel;
