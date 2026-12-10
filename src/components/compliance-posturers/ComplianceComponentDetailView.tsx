// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import Page from "@/components/Page";
import EmptyParty from "@/components/common/EmptyParty";
import Section from "@/components/common/Section";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useComplianceComponent } from "@/hooks/useCompliancePostures";
import { useCatalogName } from "@/hooks/useOscalDocuments";
import type { ComplianceScope } from "@/services/compliancePostureService";
import { classNames } from "@/utils/common";
import type { FunctionComponent } from "react";
import { useState } from "react";
import { usePathname } from "next/navigation";
import CustomPagination from "@/components/common/CustomPagination";
import ComplianceComponentIcon from "./ComplianceComponentIcon";
import FrameworkIcon from "./FrameworkIcon";

const PAGE_SIZE = 20;

interface Props {
  scope: ComplianceScope;
  componentId: string;
  contextName: string;
}

const ComplianceComponentDetailView: FunctionComponent<Props> = ({
  scope,
  componentId,
  contextName,
}) => {
  const { data: component, isLoading } = useComplianceComponent(
    scope,
    componentId,
  );
  const controls = component?.implementedControls ?? [];
  const catalogName = useCatalogName(scope);
  const pathname = usePathname() ?? "";
  const componentsHref = pathname.replace(/\/[^/]+$/, "");
  const [page, setPage] = useState(1);
  const visibleControls = controls.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  return (
    <Page
      title={
        (component?.title ?? "Compliance Component") + " (" + contextName + ")"
      }
      breadcrumbs={[
        {
          title: "Compliance Postures",
          href: componentsHref.replace(/\/components$/, ""),
        },
        { title: "Components", href: componentsHref },
        { title: component?.title ?? "Component", href: "" },
      ]}
    >
      {isLoading ? (
        <div className="mt-4 flex flex-col gap-2">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="mt-4 h-64 w-full" />
        </div>
      ) : !component ? (
        <EmptyParty
          title="Component not found."
          description="It might have been removed."
        />
      ) : (
        <Section
          forceVertical
          primaryHeadline
          Title={
            <span className="flex flex-row items-center gap-3">
              <ComplianceComponentIcon title={component.title} />
              {component.title}
            </span>
          }
          description={component.description}
          className="mb-4 mt-4"
        >
          <h3 className="font-semibold">
            Implemented controls{" "}
            <Badge variant="secondary">{controls.length}</Badge>
          </h3>
          {controls.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              This component does not claim to implement any controls.
            </p>
          ) : (
            <div className="overflow-hidden rounded-lg border">
              <div className="overflow-auto">
                <table className="w-full text-sm">
                  <thead className="border-b bg-card text-foreground">
                    <tr>
                      <th className="p-4 text-left">Framework</th>
                      <th className="whitespace-nowrap p-4 text-left">
                        Control ID
                      </th>
                      <th className="p-4 text-left">Implementation</th>
                    </tr>
                  </thead>
                  <tbody className="text-foreground">
                    {visibleControls.map((ic, i, arr) => {
                      const framework = catalogName(ic.documentId);
                      return (
                        <tr
                          key={`${ic.documentId}/${ic.controlId}`}
                          data-testid="compliance-component-control-row"
                          className={classNames(
                            "align-top",
                            i === arr.length - 1 ? "" : "border-b",
                            i % 2 !== 0 && "bg-card/50",
                          )}
                        >
                          <td className="p-4">
                            <div className="flex flex-row items-center gap-2">
                              <FrameworkIcon framework={framework} />
                              <span className="whitespace-nowrap">
                                {framework}
                              </span>
                            </div>
                          </td>
                          <td className="p-4">
                            <Badge
                              variant="outline"
                              className="whitespace-nowrap font-mono text-xs"
                            >
                              {ic.controlId}
                            </Badge>
                          </td>
                          <td className="p-4 text-muted-foreground">
                            {ic.description}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {controls.length > PAGE_SIZE && (
            <CustomPagination
              data={visibleControls}
              total={controls.length}
              page={page}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          )}
        </Section>
      )}
    </Page>
  );
};

export default ComplianceComponentDetailView;
