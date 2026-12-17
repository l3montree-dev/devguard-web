// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import AuthGuard from "@/components/AuthGuard";
import { Tile, TileGrid, UploadTile } from "@/components/common/Tile";
import { Badge } from "@/components/ui/badge";
import { AsyncButton, Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type {
  OscalDocumentEntry,
  OscalDocumentOrigin,
} from "@/hooks/useOscalDocuments";
import { toast } from "@/lib/toast";
import type { DefaultOscalDocument } from "@/services/oscalDocumentService";
import { capitalize } from "lodash";
import { FileUp, Trash2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { FunctionComponent, ReactNode } from "react";
import Image from "next/image";
import { classNames } from "@/utils/common";

export const inheritedLabel: Record<
  Exclude<OscalDocumentOrigin, "own">,
  string
> = {
  organization: "Inherited from the organization",
  project: "Inherited from a project",
  asset: "Inherited from the repository",
};

interface Props {
  description: string;
  // e.g. "framework", used in messages
  documentLabel: string;
  // the OSCAL model of the documents, e.g. "catalog"
  oscalType: string;
  icon: LucideIcon;
  defaults: DefaultOscalDocument[];
  entries: OscalDocumentEntry[];
  isLoading: boolean;
  onActivateDefault: (document: DefaultOscalDocument) => Promise<void>;
  // the name of an uploaded document is the title of the document
  onUpload: (document: unknown) => Promise<void>;
  onDelete: (name: string) => Promise<void>;
}

export const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : "Please try again later.";

export const DefaultDocumentLogo: FunctionComponent<{
  document: DefaultOscalDocument;
  fallback: LucideIcon;
}> = ({ document, fallback: Fallback }) =>
  document.logo ? (
    <Image
      src={document.logo}
      alt=""
      width={24}
      height={24}
      className={classNames(
        "h-6 w-6 object-contain",
        document.logoNeedsLightBackground &&
          "dark:rounded-sm dark:bg-white dark:p-0.5",
      )}
    />
  ) : (
    <Fallback className="h-4 w-4" />
  );

const ExternalLink: FunctionComponent<{
  href: string;
  children: ReactNode;
}> = ({ href, children }) => (
  <a href={href} target="_blank" rel="noreferrer" className="hover:underline">
    {children}
  </a>
);

// Lists the default and uploaded OSCAL documents of a scope and lets admins
// activate, upload and remove them.
const OscalDocumentsPanel: FunctionComponent<Props> = ({
  description,
  documentLabel,
  oscalType,
  icon: Icon,
  defaults,
  entries,
  isLoading,
  onActivateDefault,
  onUpload,
  onDelete,
}) => {
  const entryByName = new Map(entries.map((e) => [e.name, e]));
  const defaultNames = new Set(defaults.map((d) => d.name));
  const customEntries = entries.filter((e) => !defaultNames.has(e.name));

  const handleActivate = async (document: DefaultOscalDocument) => {
    try {
      await onActivateDefault(document);
      toast.success(`${document.name} activated`);
    } catch (e) {
      toast.error(`Could not activate ${document.name}`, {
        description: errorMessage(e),
      });
    }
  };

  const handleDelete = async (documentName: string) => {
    try {
      await onDelete(documentName);
      toast.success(`${documentName} removed`);
    } catch (e) {
      toast.error(`Could not remove ${documentName}`, {
        description: errorMessage(e),
      });
    }
  };

  const handleUpload = async (file: File) => {
    let document: unknown;
    try {
      document = JSON.parse(await file.text());
    } catch {
      toast.error(`The ${documentLabel} is not valid JSON`);
      return;
    }
    try {
      await onUpload(document);
      toast.success(`${file.name} uploaded`);
    } catch (e) {
      toast.error(`Could not upload the ${documentLabel}`, {
        description: errorMessage(e),
      });
    }
  };

  const renderStatus = (entry: OscalDocumentEntry | undefined) => {
    if (!entry) return <span>Not activated</span>;
    if (entry.origin !== "own") {
      return (
        <div>
          <Badge variant="secondary">{inheritedLabel[entry.origin]}</Badge>
        </div>
      );
    }
    return (
      <div>
        <Badge variant="success">Active here</Badge>
      </div>
    );
  };

  const renderSourceAndLicense = (document: DefaultOscalDocument) => (
    <span className="flex flex-row gap-2">
      {document.sourceUrl && (
        <ExternalLink href={document.sourceUrl}>Source</ExternalLink>
      )}
      {document.license && (
        <ExternalLink href={document.license.url}>
          {document.license.name}
        </ExternalLink>
      )}
    </span>
  );

  const renderAction = (
    entry: OscalDocumentEntry | undefined,
    documentName: string,
    defaultDocument?: DefaultOscalDocument,
  ) => {
    if (entry && entry.origin !== "own") return null;
    if (entry) {
      return (
        <AuthGuard require="admin">
          <AsyncButton
            variant="ghost"
            size="sm"
            aria-label={`Remove ${documentName}`}
            data-testid={`remove-${documentName}`}
            onClick={() => handleDelete(documentName)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </AsyncButton>
        </AuthGuard>
      );
    }
    if (!defaultDocument) return null;
    if (!defaultDocument.url) {
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <span>
              <Button variant="secondary" size="sm" disabled>
                Activate
              </Button>
            </span>
          </TooltipTrigger>
          <TooltipContent>
            No source is configured for this {documentLabel} yet.
          </TooltipContent>
        </Tooltip>
      );
    }
    return (
      <AuthGuard require="admin">
        <AsyncButton
          variant="secondary"
          size="sm"
          data-testid={`activate-${defaultDocument.name}`}
          onClick={() => handleActivate(defaultDocument)}
        >
          Activate
        </AsyncButton>
      </AuthGuard>
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">{description}</p>

      {isLoading ? (
        <TileGrid>
          {Array.from(Array(3).keys()).map((i) => (
            <Skeleton key={i} className="h-36 w-full" />
          ))}
        </TileGrid>
      ) : (
        <TileGrid>
          {defaults.map((d) => {
            const entry = entryByName.get(d.name);
            return (
              <Tile
                key={d.name}
                data-testid="oscal-document-tile"
                icon={<DefaultDocumentLogo document={d} fallback={Icon} />}
                title={d.name}
                subtitle={`${capitalize(documentLabel)} · ${d.publisher}`}
                description={d.description}
                action={renderAction(entry, d.name, d)}
                footer={
                  <div className="flex flex-row items-center justify-between gap-2">
                    {renderStatus(entry)}
                    {renderSourceAndLicense(d)}
                  </div>
                }
              />
            );
          })}
          {customEntries.map((e) => (
            <Tile
              key={e.name}
              data-testid="oscal-document-tile"
              icon={<FileUp className="h-4 w-4" />}
              title={e.name}
              subtitle={`Uploaded ${documentLabel}`}
              description={`An uploaded OSCAL ${oscalType}.`}
              action={renderAction(e, e.name)}
              footer={renderStatus(e)}
            />
          ))}
          <AuthGuard require="admin">
            <UploadTile
              label={`Upload your own ${documentLabel}`}
              accept={{ "application/json": [".json"] }}
              data-testid={`upload-${documentLabel.replaceAll(" ", "-")}`}
              onFile={handleUpload}
            />
          </AuthGuard>
        </TileGrid>
      )}
    </div>
  );
};

export default OscalDocumentsPanel;
