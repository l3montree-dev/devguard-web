// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

"use client";

import Alert from "@/components/common/Alert";
import Section from "@/components/common/Section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLabelSource, useLabels } from "@/hooks/useLabels";
import { toast } from "@/lib/toast";
import type { ConfigScope } from "@/services/configFileService";
import { deleteLabel, isContactLabel } from "@/services/labelService";
import { classNames } from "@/utils/common";
import { Edit, Trash2 } from "lucide-react";
import type { FunctionComponent } from "react";
import LabelBadge from "./LabelBadge";
import NewLabelDialog from "./NewLabelDialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

interface Props {
  scope: ConfigScope;
}

const scopeLabel: Record<ConfigScope["level"], string> = {
  organization: "Organization",
  project: "Project",
  asset: "Repository",
};

// a rule on a single line - comment lines are dropped, the tooltip shows the full rule
const ruleSummary = (celExpression: string) =>
  celExpression
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "" && !line.startsWith("//"))
    .join(" ");

const LabelsTable: FunctionComponent<Props> = ({ scope }) => {
  const { data = [], isLoading, mutate } = useLabels(scope);
  const labels = data.filter((label) => !isContactLabel(label));

  const labelSource = useLabelSource(scope);

  const handleDelete = async (id: string) => {
    try {
      await deleteLabel(scope, id);
    } catch {
      toast.error("Failed to delete label");
      return;
    }

    toast.success("Label deleted");
    mutate();
  };

  return (
    <Section
      title={`${scopeLabel[scope.level]} labels`}
      description="Labels can be attached to artifacts. Labels of the parent organization and project are inherited."
      forceVertical
      primaryHeadline
    >
      <div className="overflow-hidden rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b bg-card text-foreground">
              <tr>
                <th className="whitespace-nowrap p-4 text-left font-medium">
                  Name
                </th>
                <th className="whitespace-nowrap p-4 text-left font-medium">
                  Description
                </th>
                <th className="whitespace-nowrap p-4 text-left font-medium">
                  Rule
                </th>
                <th className="w-px p-4" />
                <th className="w-px p-4" />
              </tr>
            </thead>
            <tbody className="text-foreground">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, row) => (
                  <tr key={row} className="border-b last:border-0">
                    <td className="p-4" colSpan={5}>
                      <Skeleton className="h-4 w-full" />
                    </td>
                  </tr>
                ))
              ) : labels.length === 0 ? (
                <tr>
                  <td className="p-4 text-muted-foreground" colSpan={5}>
                    No labels configured yet.
                  </td>
                </tr>
              ) : (
                labels.map((label, i) => {
                  const inheritedFrom = labelSource(label);
                  return (
                    <tr
                      key={label.id}
                      className={classNames(
                        "border-b last:border-0",
                        i % 2 !== 0 && "bg-card/75",
                      )}
                    >
                      <td className="p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <LabelBadge
                            label={label.label}
                            backgroundColor={label.backgroundColor}
                          />
                          {inheritedFrom && (
                            <Badge
                              variant="secondary"
                              className="shrink-0 whitespace-nowrap"
                            >
                              Inherited from {inheritedFrom}
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="p-4 px-2 text-muted-foreground">
                        {label.description}
                      </td>
                      <td className="p-4 px-2">
                        {label.celExpression ? (
                          <Tooltip>
                            <TooltipTrigger className="block max-w-xs truncate text-left font-mono text-xs">
                              {ruleSummary(label.celExpression)}
                            </TooltipTrigger>
                            <TooltipContent>
                              <pre className="whitespace-pre-wrap font-mono text-xs">
                                {label.celExpression}
                              </pre>
                            </TooltipContent>
                          </Tooltip>
                        ) : (
                          <span className="text-muted-foreground">Manual</span>
                        )}
                      </td>
                      <td className="py-4 text-right">
                        {!inheritedFrom && (
                          <NewLabelDialog
                            scope={scope}
                            label={label}
                            onSuccess={() => mutate()}
                            Trigger={
                              <Button
                                variant="ghost"
                                size="sm"
                                aria-label={`Edit ${label.label}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            }
                          />
                        )}
                      </td>
                      <td className="py-4 px-2 text-right">
                        {!inheritedFrom && (
                          <Alert
                            onConfirm={() => handleDelete(label.id)}
                            title="Delete label"
                            description={`The label ${label.label} will be removed from all artifacts. This cannot be undone.`}
                          >
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`Delete ${label.label}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </Alert>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="flex justify-end">
        <NewLabelDialog
          scope={scope}
          onSuccess={() => mutate()}
          Trigger={<Button data-testid="add-label-button">Add label</Button>}
        />
      </div>
    </Section>
  );
};

export default LabelsTable;
