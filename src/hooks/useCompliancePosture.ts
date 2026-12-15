// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { useMemo } from "react";
import useSWR from "swr";

import { fetcher } from "@/data-fetcher/fetcher";
import type {
  ComplianceScope,
  PostureScope,
} from "@/services/compliancePostureService";
import {
  complianceScopeBaseUrl,
  readPosture,
} from "@/services/compliancePostureService";
import type {
  ComplianceComponentDetailsDTO,
  ComplianceComponentImplementsControlDTO,
  CompliancePostureWithControlDTO,
} from "@/types/dto";
import type { DetailedComplianceRiskDTO } from "@/types/view/vulnEvents";

export const useCompliancePosture = (
  scope: PostureScope,
  controlHash: string | undefined,
) =>
  useSWR(
    controlHash ? (["posture", scope, controlHash] as const) : null,
    async ([, postureScope, control]) =>
      (await readPosture(
        postureScope,
        control,
      )) as unknown as DetailedComplianceRiskDTO,
  );

export type ControlOfFrameworks = Pick<
  CompliancePostureWithControlDTO,
  "controlId" | "documentIds"
>;

export const implementsControl = (
  ic: ComplianceComponentImplementsControlDTO,
  control: ControlOfFrameworks,
) =>
  ic.controlId === control.controlId &&
  (control.documentIds ?? []).includes(ic.documentId);

// The compliance components of the scope which implement the control in one of its frameworks.
export const useComplianceComponentsForControl = (
  scope: ComplianceScope,
  control: ControlOfFrameworks | undefined,
) => {
  const { data } = useSWR<ComplianceComponentDetailsDTO[]>(
    control ? `${complianceScopeBaseUrl(scope)}compliance-components/` : null,
    fetcher,
  );
  const components = useMemo(
    () =>
      control &&
      data?.filter((c) =>
        (c.implementedControls ?? []).some((ic) =>
          implementsControl(ic, control),
        ),
      ),
    [data, control],
  );
  return { data: components };
};
