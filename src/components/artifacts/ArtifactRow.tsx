// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import Purl from "@/components/common/Purl";
import type { InformationSource } from "@/services/artifactService";
import type { ArtifactDTO } from "@/types/dto";
import {
  classNames,
  validateArtifactNameAgainstPurlSpec,
} from "@/utils/common";
import {
  ChevronDownIcon,
  ChevronRightIcon,
  EllipsisHorizontalIcon,
  ArrowTopRightOnSquareIcon,
} from "@heroicons/react/24/outline";
import { Tooltip } from "@radix-ui/react-tooltip";
import { AlertTriangle } from "lucide-react";
import { useState } from "react";
import type { FunctionComponent } from "react";
import { isAdmin, useCurrentUserRole } from "@/hooks/useUserRole";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { TooltipContent, TooltipTrigger } from "../ui/tooltip";
import AuthGuard from "../AuthGuard";
import LabelBadge from "../LabelBadge";
import Link from "next/link";

interface Props {
  artifact: ArtifactDTO;
  index: number;
  rootNodes: InformationSource[];
  href: string;
  selectedSourceUrls: Set<string>;
  onToggleSource: (url: string) => void;
  onToggleAllSources: (urls: string[]) => void;
  onEdit: () => void;
  onSync: () => void;
  onDelete: () => void;
}

export const sourceKey = (artifactName: string, url: string) =>
  JSON.stringify([artifactName, url]);

const trimOriginUrl = (url: string): string => {
  // Remove "sbom:" prefix if it exists
  let trimmedUrl = url.startsWith("sbom:") ? url.substring(5) : url;

  // Extract the part before @ if it exists
  const atIndex = trimmedUrl.indexOf("@");
  return atIndex !== -1 ? trimmedUrl.substring(0, atIndex) : trimmedUrl;
};

const ArtifactRow: FunctionComponent<Props> = ({
  artifact,
  index,
  rootNodes,
  href,
  selectedSourceUrls,
  onToggleSource,
  onToggleAllSources,
  onEdit,
  onSync,
  onDelete,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const role = useCurrentUserRole();
  const hasUpstreamUrls = rootNodes && rootNodes.length > 0;

  // Track selection state for this artifact's sources
  const sourceUrls = hasUpstreamUrls
    ? rootNodes.map((node) => sourceKey(artifact.artifactName, node.url))
    : [`artifact:${artifact.artifactName}`];
  const allSelected = sourceUrls.every((url) => selectedSourceUrls.has(url));
  const someSelected = sourceUrls.some((url) => selectedSourceUrls.has(url));

  const valid = validateArtifactNameAgainstPurlSpec(artifact.artifactName);

  return (
    <>
      {/* Artifact name row - clickable to expand/collapse */}
      <tr
        className={classNames(
          "cursor-pointer hover:bg-muted/50 border-b",
          index % 2 !== 0 && "bg-card/50",
        )}
        onClick={(e) => {
          // Don't toggle if clicking on checkbox or link icon
          if (
            (e.target as HTMLElement).closest(
              'button, input, [role="checkbox"], a',
            )
          )
            return;
          hasUpstreamUrls && setIsExpanded((prev) => !prev);
        }}
      >
        <td className="py-3 px-4">
          <div className="flex items-center gap-2">
            {hasUpstreamUrls ? (
              isExpanded ? (
                <ChevronDownIcon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              ) : (
                <ChevronRightIcon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              )
            ) : (
              <div className="w-4 h-4 flex-shrink-0" />
            )}
            {isAdmin(role) && (
              <div onClick={(e) => e.stopPropagation()} className="pt-1">
                <Checkbox
                  checked={
                    allSelected ? true : someSelected ? "indeterminate" : false
                  }
                  onCheckedChange={() => onToggleAllSources(sourceUrls)}
                  disabled={!isAdmin(role)}
                />
              </div>
            )}
            <Purl purl={artifact.artifactName} />
            <Link
              className="-translate-y-px rounded p-1 -m-1 hover:bg-muted"
              href={href}
              aria-label={`"Navigate to artifact ${artifact.artifactName}"`}
            >
              <ArrowTopRightOnSquareIcon className="w-4 h-4" />
            </Link>
            {!valid.isValid && (
              <Tooltip>
                <TooltipTrigger>
                  <AlertTriangle className="h-4 text-primary w-4" />
                </TooltipTrigger>
                <TooltipContent>{valid.warning}</TooltipContent>
              </Tooltip>
            )}
          </div>
        </td>
        <td className="py-3 px-4">
          {hasUpstreamUrls ? (
            <Badge variant="outline" className="w-fit">
              {rootNodes.length} source{rootNodes.length !== 1 ? "s" : ""}
            </Badge>
          ) : (
            <span className="text-sm text-muted-foreground">
              No SBOM data yet
            </span>
          )}
        </td>
        <td className="py-3 px-4">
          {artifact.labels && artifact.labels.length > 0 ? (
            <div className="flex flex-wrap gap-1">
              {artifact.labels.map((label) => (
                <LabelBadge
                  key={label.id}
                  label={label.label}
                  backgroundColor={label.backgroundColor}
                />
              ))}
            </div>
          ) : (
            <span className="text-sm text-muted-foreground">No labels</span>
          )}
        </td>
        {isAdmin(role) && (
          <td
            className="py-3 px-4 text-right"
            onClick={(e) => e.stopPropagation()}
          >
            <DropdownMenu>
              <AuthGuard require="admin">
                <DropdownMenuTrigger className="artifact-options" asChild>
                  <Button
                    variant="ghost"
                    size={"icon"}
                    data-testid="artifact-options-button"
                  >
                    <EllipsisHorizontalIcon className="h-5 w-5 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={onEdit}
                    data-testid="edit-artifact-menu-item"
                  >
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={onSync}
                    data-testid="sync-sbom-urls-menu-item"
                  >
                    Sync SBOM URLs
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    data-testid="delete-artifact-menu-item"
                    onClick={onDelete}
                  >
                    <span className="text-destructive">Delete</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </AuthGuard>
            </DropdownMenu>
          </td>
        )}
      </tr>

      {/* SBOM Sources/Origins - shown when expanded */}
      {isExpanded &&
        hasUpstreamUrls &&
        rootNodes.map((node, nodeIndex) => (
          <tr
            key={node.url}
            className={classNames(
              "border-b border-border hover:bg-muted/50",
              nodeIndex === rootNodes.length - 1 ? "" : "",
            )}
          >
            <td className="py-3 pl-10 pr-4" colSpan={isAdmin(role) ? 4 : 3}>
              <div className="flex items-start gap-3">
                {isAdmin(role) && (
                  <div className="pt-0.5" onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      checked={selectedSourceUrls.has(
                        sourceKey(artifact.artifactName, node.url),
                      )}
                      onCheckedChange={() =>
                        onToggleSource(
                          sourceKey(artifact.artifactName, node.url),
                        )
                      }
                      disabled={!isAdmin(role)}
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs pt-0.5">
                      {trimOriginUrl(node.url)}
                    </span>
                  </div>
                </div>
              </div>
            </td>
          </tr>
        ))}
    </>
  );
};

export default ArtifactRow;
