// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { useActiveAsset } from "@/hooks/useActiveAsset";
import { useArtifacts } from "@/context/AssetVersionContext";
import { useActiveAssetVersion } from "@/hooks/useActiveAssetVersion";
import { useActiveOrg } from "@/hooks/useActiveOrg";
import { useActiveProject } from "@/hooks/useActiveProject";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useCurrentUserRole } from "@/hooks/useUserRole";
import AuthGuard from "@/components/AuthGuard";
import { UserRole } from "@/types/view/vuln";
import type { VulnEventDTO } from "@/types/view/vulnEvents";
import { classNames } from "@/utils/common";
import {
  eventTypeMessages,
  evTypeBackground,
  findUser,
  removeUnderscores,
} from "@/utils/view";
import {
  ArrowPathIcon,
  ArrowRightStartOnRectangleIcon,
  BookOpenIcon,
  ChatBubbleOvalLeftEllipsisIcon,
  CheckIcon,
  ChevronDownIcon,
  EllipsisVerticalIcon,
  InformationCircleIcon,
  MagnifyingGlassIcon,
  SpeakerXMarkIcon,
  StopIcon,
  WrenchIcon,
} from "@heroicons/react/24/outline";
import {
  ArrowDownToDot,
  Component,
  Eye,
  GitBranchIcon,
  GitPullRequestCreateArrowIcon,
  PackageMinus,
  PackagePlus,
  Scale,
  Sparkles,
  Unlink,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import Markdown from "../common/Markdown";
import rehypeExternalLinks from "rehype-external-links";
import remarkGfm from "remark-gfm";
import Alert from "../common/Alert";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import FormatDate from "./FormatDate";
import VexRuleMatcher from "../vex-rules/VexRuleMatcher";

export function EventTypeIcon({
  eventType,
}: {
  eventType: VulnEventDTO["type"];
}) {
  switch (eventType) {
    case "licenseDecision":
      return <Scale className="h-4 w-4" />;
    case "accepted":
      return <SpeakerXMarkIcon className="h-4 w-4" />;
    case "fixed":
    case "implemented":
      return <CheckIcon className="h-4 w-4" />;
    case "detected":
      return <MagnifyingGlassIcon className="h-4 w-4" />;
    case "falsePositive":
    case "notApplicable":
      return <StopIcon className="h-4 w-4" />;
    case "mitigate":
      return <WrenchIcon className="h-4 w-4" />;
    case "markedForTransfer":
      return <ArrowRightStartOnRectangleIcon className="h-4 w-4" />;
    case "rawRiskAssessmentUpdated":
      return <ArrowPathIcon className="h-4 w-4" />;
    case "reopened":
      return <MagnifyingGlassIcon className="h-4 w-4" />;
    case "comment":
      return <ChatBubbleOvalLeftEllipsisIcon className="h-4 w-4" />;
    case "attachedComplianceComponent":
      return <Component className="h-4 w-4" />;
    case "removedComplianceComponent":
      return <Unlink className="h-4 w-4" />;
    case "published":
      return <Eye className="h-4 w-4" />;
    case "withdrawn":
      return <ArrowDownToDot className="h-4 w-4" />;
    case "created":
      return <Sparkles className="h-4 w-4" />;
    case "detectedInArtifact":
      return <PackagePlus className="h-4 w-4" />;
    case "fixedInArtifact":
      return <PackageMinus className="h-4 w-4" />;
  }
}

function hasQuickfix(
  directDependencyFixedVersion: string | null | undefined,
): boolean {
  return !!directDependencyFixedVersion;
}

const RiskFeedGroupHeader = ({
  groupedEvents,
  children,
}: {
  groupedEvents: VulnEventDTO[];
  children: React.ReactNode;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const artifacts = useArtifacts();
  const type = groupedEvents[0].type;

  return (
    <Collapsible asChild open={isOpen} onOpenChange={setIsOpen}>
      <li className="relative flex flex-row items-start gap-4 transition-all">
        <div
          className={classNames(
            evTypeBackground[type],
            "h-7 w-7 rounded-full border-2 flex flex-row items-center z-10 justify-center border-background p-1 shrink-0",
          )}
        >
          <EventTypeIcon eventType={type} />
        </div>
        <div className="w-full overflow-hidden rounded border">
          <CollapsibleTrigger asChild>
            <button className="w-full bg-card px-2 py-2 text-left font-medium flex flex-row items-center justify-between gap-2 hover:bg-muted/50 transition-colors">
              <span className="flex flex-row items-center gap-2 text-left">
                {(() => {
                  const msg = eventTypeMessages(
                    groupedEvents[0],
                    "",
                    artifacts,
                  );
                  return msg.charAt(0).toUpperCase() + msg.slice(1);
                })()}
                <Badge
                  variant="secondary"
                  className="shrink-0 whitespace-nowrap text-xs font-normal"
                >
                  {groupedEvents.length}x
                </Badge>
              </span>
              <ChevronDownIcon
                className={classNames(
                  "h-4 w-4 text-muted-foreground transition-transform duration-200",
                  isOpen && "rotate-180",
                )}
              />
            </button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="flex flex-col gap-10 p-4 pt-6">{children}</ul>
          </CollapsibleContent>
        </div>
      </li>
    </Collapsible>
  );
};

const RiskFeedItem = ({
  event,
  org,
  currentUser,
  vulnerabilityName,
  deleteEvent,
  directDependencyFixedVersion,
  inGroup,
}: {
  event: VulnEventDTO;
  org: ReturnType<typeof useActiveOrg>;
  project: ReturnType<typeof useActiveProject>;
  asset: ReturnType<typeof useActiveAsset>;
  currentUser: ReturnType<typeof useCurrentUser>;
  activeAssetVersion: ReturnType<typeof useActiveAssetVersion>;
  currentUserRole: UserRole | null;
  vulnerabilityName: string;
  deleteEvent?: (eventId: string) => void;
  page: number;
  directDependencyFixedVersion?: string | null;
  inGroup?: boolean;
}) => {
  const user = findUser(event.userId, org, currentUser);
  const artifacts = useArtifacts();

  const msg = event.justification;
  // synced upstream "affected" statements: no state change, only extra context
  const isEnrichment = event.createdByVexRule && event.type === "comment";

  return (
    <li
      className={classNames(
        event.originalAssetVersionName && "opacity-75 hover:opacity-100",

        "relative flex flex-row items-start gap-4 transition-all",
      )}
      key={event.id}
    >
      <div
        className={classNames(
          event.createdByVexRule || hasQuickfix(directDependencyFixedVersion)
            ? "border-dashed border"
            : "",
          inGroup ? "left-[15px]" : "left-[13px]",
          "absolute h-full border-l border-r -bottom-[35px]",
        )}
      />
      {!inGroup && (
        <div
          className={classNames(
            isEnrichment
              ? "bg-info text-info-foreground"
              : event.createdByVexRule
                ? "bg-secondary text-secondary-foreground"
                : evTypeBackground[event.type],
            "h-7 w-7 rounded-full border-2 flex flex-row items-center z-10 justify-center border-background p-1",
          )}
        >
          {isEnrichment ? (
            <InformationCircleIcon className="h-4 w-4" />
          ) : (
            <EventTypeIcon eventType={event.type} />
          )}
        </div>
      )}
      <div className={classNames("w-full")}>
        <div className="flex w-full flex-col">
          <div className="flex flex-row items-start gap-2">
            {isEnrichment ? (
              <Avatar>
                <AvatarFallback className="bg-info-muted">
                  <BookOpenIcon className="w-5 h-5 text-info-muted-foreground" />
                </AvatarFallback>
              </Avatar>
            ) : event.createdByVexRule ? (
              <Avatar>
                <AvatarFallback className="bg-secondary">
                  <GitPullRequestCreateArrowIcon className="w-5 h-5 text-muted-foreground" />
                </AvatarFallback>
              </Avatar>
            ) : event.userId === "system" ? (
              <Avatar>
                <AvatarFallback className="bg-secondary">
                  <Image
                    width={20}
                    height={20}
                    src="/logo_icon.svg"
                    alt="logo"
                  />
                </AvatarFallback>
              </Avatar>
            ) : event.userAgent == "devguard-mcp-server" ? (
              <Avatar>
                <AvatarFallback className="bg-warning !text-black">
                  <Sparkles className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
            ) : (
              <Avatar>
                {Boolean(user?.avatarUrl) && (
                  <AvatarImage src={user?.avatarUrl} alt={event.userId} />
                )}
                <AvatarFallback className="bg-secondary">
                  {user.realName.charAt(0)}
                </AvatarFallback>
              </Avatar>
            )}
            <div className="w-full overflow-hidden rounded border">
              <div className="w-full">
                <p className="w-full bg-card px-2 py-2 pr-20 font-semibold">
                  {isEnrichment
                    ? `Vulnerability enriched by ${event.vexRule?.vexSource || "a VEX statement"}`
                    : `${event.createdByVexRule ? "VEX Rule" : findUser(event.userId, org, currentUser).displayName} ${eventTypeMessages(event, vulnerabilityName, artifacts)}`}
                  {event.mechanicalJustification &&
                    "- " +
                      removeUnderscores(
                        event.mechanicalJustification,
                      ).toLowerCase()}
                </p>
              </div>

              {(Boolean(msg) || isEnrichment) && (
                <div className="mdx-editor-content p-2 pt-0 border-t text-sm bg-card">
                  {Boolean(msg) && (
                    <Markdown
                      rehypePlugins={[
                        [rehypeExternalLinks, { target: "_blank" }],
                      ]}
                      remarkPlugins={[remarkGfm]}
                    >
                      {msg}
                    </Markdown>
                  )}
                  {isEnrichment && (
                    <div className="mt-3 flex items-start gap-2 rounded-md border border-info/40 bg-info-muted/20 px-3 py-2 text-sm text-info-muted-foreground">
                      <InformationCircleIcon
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0"
                      />
                      <div className="flex min-w-0 flex-col gap-2">
                        <span>
                          <span className="font-bold">
                            Vulnerability enrichment.
                          </span>{" "}
                          This information comes from an upstream VEX statement
                          marking the vulnerability as affected. It adds context
                          but does not change its state.
                        </span>
                        {event.vexRule?.celExpression && (
                          <div className="flex flex-row items-center gap-2">
                            <span className="shrink-0">Applies to</span>
                            <VexRuleMatcher
                              celExpression={event.vexRule.celExpression}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  {event.userAgent === "devguard-mcp-server" && (
                    <div className="mt-3 flex items-start gap-2 rounded-md border border-warning-border bg-warning-muted px-3 py-2 text-sm text-warning">
                      <span aria-hidden="true" className="mt-0.5 shrink-0">
                        ⚠️
                      </span>
                      <span>
                        <span className="sr-only">Warning: </span>
                        <span className="font-bold">
                          AI-applied action! Review carefully.
                        </span>{" "}
                        This action was applied by an AI agent. Verify that it
                        is accurate and suitable for your specific context. AI
                        output can contain errors or incomplete information.
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-row items-center justify-between gap-2 mt-2">
          <div className="ml-10 flex flex-row mt-2 text-xs font-normal text-muted-foreground whitespace-nowrap items-start">
            <FormatDate dateString={event.createdAt} />
            {deleteEvent && (
              <AuthGuard require="admin">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size={"icon"}
                      className="h-4 w-4 p-0 m-0"
                    >
                      <EllipsisVerticalIcon className="h-4 w-4 text-muted-foreground p-0 m-0" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    <Alert
                      title="Are you sure you want to delete this event?"
                      description="This action cannot be undone. All data associated with this event will be deleted."
                      onConfirm={() => deleteEvent(event.id)}
                    >
                      <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                        Delete Event in History
                      </DropdownMenuItem>
                    </Alert>
                  </DropdownMenuContent>
                </DropdownMenu>
              </AuthGuard>
            )}
          </div>
          {event.originalAssetVersionName && (
            <div>
              <Badge variant={"outline"}>
                <GitBranchIcon className="mr-1 h-3 w-3 text-muted-foreground" />
                {event.originalAssetVersionName}
              </Badge>
            </div>
          )}
        </div>
      </div>
    </li>
  );
};

function groupContiguousEventsByType(
  events: VulnEventDTO[],
): (VulnEventDTO | VulnEventDTO[])[] {
  const result: (VulnEventDTO | VulnEventDTO[])[] = [];

  for (const event of events) {
    if (event.type === "comment" || event.originalAssetVersionName === "") {
      result.push(event);
      continue;
    }

    const last = result[result.length - 1];
    if (Array.isArray(last) && last[0].type === event.type) {
      last.push(event);
    } else if (
      !Array.isArray(last) &&
      last &&
      last.type !== "comment" &&
      last.type === event.type
    ) {
      result[result.length - 1] = [last, event];
    } else {
      result.push(event);
    }
  }

  return result;
}

export default function RiskAssessmentFeed({
  events,
  vulnerabilityName,
  page,
  deleteEvent,
  directDependencyFixedVersion,
}: {
  events: VulnEventDTO[];
  vulnerabilityName: string;
  page: string;
  deleteEvent: (eventId: string) => Promise<void>;
  directDependencyFixedVersion?: string | null;
}) {
  const groupedEvents = groupContiguousEventsByType(events);

  const org = useActiveOrg();
  const project = useActiveProject();
  const asset = useActiveAsset();
  const currentUser = useCurrentUser();
  const currentUserRole = useCurrentUserRole();

  const activeAssetVersion = useActiveAssetVersion();

  const [isOpen, setIsOpen] = useState(false);

  const deleteHistory = async () => {
    const hiddenGroups = groupedEvents.slice(0, groupedEvents.length - 3);
    const hiddenEvents = hiddenGroups.flatMap((groupOrEvent) =>
      Array.isArray(groupOrEvent) ? groupOrEvent : [groupOrEvent],
    );
    for (const event of hiddenEvents) {
      await deleteEvent(event.id);
    }
  };

  return (
    <div>
      <ul className="relative flex flex-col pb-10 text-foreground" role="list">
        {groupedEvents.length > 2 && !isOpen && (
          <div className="pointer-events-none absolute left-3.5 top-5 bottom-10 border-l-2 border-dotted" />
        )}
        {groupedEvents.length > 2 && (
          <div className="relative mb-10">
            <Collapsible open={isOpen} onOpenChange={setIsOpen}>
              <div className="ml-7 flex items-center flex-row justify-center">
                <Button
                  onClick={() => setIsOpen((prev) => !prev)}
                  variant="ghost"
                >
                  {isOpen ? "Hide" : "Show"} whole history (+
                  {groupedEvents.length - 2} elements)
                </Button>
                <AuthGuard require="admin">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size={"icon"}
                        className="h-4 w-4 opacity-50 p-0 m-0"
                      >
                        <EllipsisVerticalIcon className="h-4 w-4 text-muted-foreground p-0 m-0" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      <Alert
                        title="Are you sure you want to delete the entire event history?"
                        description="This action cannot be undone. All data associated with this event will be deleted."
                        onConfirm={() => deleteHistory()}
                      >
                        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                          Delete all Events in History
                        </DropdownMenuItem>
                      </Alert>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </AuthGuard>
              </div>

              <CollapsibleContent className="flex mt-10 flex-col gap-10">
                {groupedEvents
                  .slice(0, groupedEvents.length - 2)
                  .map((groupOrEvent) => {
                    if (Array.isArray(groupOrEvent)) {
                      return (
                        <RiskFeedGroupHeader
                          key={groupOrEvent[0].id}
                          groupedEvents={groupOrEvent}
                        >
                          {groupOrEvent.map((event) => (
                            <RiskFeedItem
                              activeAssetVersion={activeAssetVersion}
                              vulnerabilityName={vulnerabilityName}
                              deleteEvent={deleteEvent}
                              page={page as unknown as number}
                              org={org}
                              project={project}
                              asset={asset}
                              currentUser={currentUser}
                              currentUserRole={currentUserRole}
                              key={event.id}
                              event={event}
                              directDependencyFixedVersion={
                                directDependencyFixedVersion
                              }
                              inGroup
                            />
                          ))}
                        </RiskFeedGroupHeader>
                      );
                    }
                    const event = groupOrEvent as VulnEventDTO;

                    return (
                      <RiskFeedItem
                        activeAssetVersion={activeAssetVersion}
                        vulnerabilityName={vulnerabilityName}
                        deleteEvent={deleteEvent}
                        page={page as unknown as number}
                        org={org}
                        project={project}
                        asset={asset}
                        currentUser={currentUser}
                        currentUserRole={currentUserRole}
                        key={event.id}
                        event={event}
                        directDependencyFixedVersion={
                          directDependencyFixedVersion
                        }
                      />
                    );
                  })}
              </CollapsibleContent>
            </Collapsible>
          </div>
        )}
        <div className="flex flex-col gap-10">
          {groupedEvents
            .slice(Math.max(groupedEvents.length - 2, 0), groupedEvents.length)
            .map((groupOrEvent) => {
              if (Array.isArray(groupOrEvent)) {
                return (
                  <RiskFeedGroupHeader
                    key={groupOrEvent[0].id}
                    groupedEvents={groupOrEvent}
                  >
                    {groupOrEvent.map((event) => (
                      <RiskFeedItem
                        activeAssetVersion={activeAssetVersion}
                        vulnerabilityName={vulnerabilityName}
                        deleteEvent={deleteEvent}
                        page={page as unknown as number}
                        org={org}
                        project={project}
                        asset={asset}
                        currentUser={currentUser}
                        currentUserRole={currentUserRole}
                        key={event.id}
                        event={event}
                        directDependencyFixedVersion={
                          directDependencyFixedVersion
                        }
                        inGroup
                      />
                    ))}
                  </RiskFeedGroupHeader>
                );
              }
              const event = groupOrEvent as VulnEventDTO;
              return (
                <RiskFeedItem
                  activeAssetVersion={activeAssetVersion}
                  vulnerabilityName={vulnerabilityName}
                  deleteEvent={deleteEvent}
                  page={page as unknown as number}
                  org={org}
                  project={project}
                  asset={asset}
                  currentUser={currentUser}
                  currentUserRole={currentUserRole}
                  key={event.id}
                  event={event}
                  directDependencyFixedVersion={directDependencyFixedVersion}
                />
              );
            })}
        </div>
      </ul>
    </div>
  );
}
