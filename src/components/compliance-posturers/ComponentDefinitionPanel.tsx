// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import AuthGuard from "@/components/AuthGuard";
import Alert from "@/components/common/Alert";
import { Tile } from "@/components/common/Tile";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useComplianceComponents } from "@/hooks/useCompliancePostures";
import { useComponentDefinitions } from "@/hooks/useOscalDocuments";
import type { OscalDocumentEntry } from "@/hooks/useOscalDocuments";
import type { ComplianceScope } from "@/services/compliancePostureService";
import {
  DEFAULT_COMPONENT_DEFINITIONS,
  deleteComponentDefinition,
  fetchOscalDocument,
  saveComponentDefinition,
} from "@/services/oscalDocumentService";
import type { ComplianceComponentImplementsControlDTO } from "@/types/dto";
import { uniq } from "lodash";
import { Component, Trash2 } from "lucide-react";
import type { FunctionComponent } from "react";
import ComplianceComponentIcon from "./ComplianceComponentIcon";
import FrameworkIcon from "./FrameworkIcon";
import OscalDocumentsPanel, { inheritedLabel } from "./OscalDocumentsPanel";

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

const ComponentDefinitionPanel: FunctionComponent<Props> = ({
  scope,
  onOpenComponent,
}) => {
  const {
    data: definitions,
    isLoading,
    mutate,
  } = useComponentDefinitions(scope);
  const { data: components } = useComplianceComponents(scope);

  const renderComponents = (
    entry: OscalDocumentEntry,
    remove: () => Promise<void>,
  ) => {
    const ofDefinition = (components ?? []).filter(
      (c) => c.componentDefinition === entry.name,
    );
    return ofDefinition.map((component) => {
      const controlCount = component.implementedControls?.length ?? 0;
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
            entry.origin === "own" && (
              <AuthGuard require="admin">
                <Alert
                  title={`Remove ${entry.name}?`}
                  description={`This removes the component definition and all of its ${ofDefinition.length} components, not only ${component.title}.`}
                  confirmLabel="Remove"
                  onConfirm={remove}
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Remove ${entry.name}`}
                    data-testid={`remove-${entry.name}`}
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
              <div className="flex flex-row flex-wrap items-center gap-2">
                <span>From {entry.name}</span>
                {entry.origin !== "own" && (
                  <Badge variant="secondary">
                    {inheritedLabel[entry.origin]}
                  </Badge>
                )}
              </div>
            </>
          }
        />
      );
    });
  };

  return (
    <OscalDocumentsPanel
      description="Components implement compliance controls (e.g. branch protection). They come from OSCAL component definitions, which apply here and on every level below and can only be removed on the level they were activated on."
      documentLabel="component definition"
      oscalType="component definition"
      icon={Component}
      defaults={DEFAULT_COMPONENT_DEFINITIONS}
      entries={definitions}
      isLoading={isLoading}
      renderActiveEntry={renderComponents}
      onActivateDefault={async (document) => {
        await saveComponentDefinition(
          scope,
          document.name,
          await fetchOscalDocument(document.url),
        );
        await mutate();
      }}
      onUpload={async (componentDefinition) => {
        await saveComponentDefinition(scope, undefined, componentDefinition);
        await mutate();
      }}
      onDelete={async (name) => {
        await deleteComponentDefinition(scope, name);
        await mutate();
      }}
    />
  );
};

export default ComponentDefinitionPanel;
