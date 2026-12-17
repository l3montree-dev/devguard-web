// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { ApiError, apiFetch, readErrorMessage } from "@/services/apiClient";
import type { ComplianceScope } from "@/services/compliancePostureService";
import { complianceScopeBaseUrl } from "@/services/compliancePostureService";

export interface DefaultOscalDocument {
  name: string;
  url: string;
  publisher: string;
  description: string;
  // a logo in public/
  logo?: string;
  // logos with black parts that must not be inverted, like the federal eagle
  logoNeedsLightBackground?: boolean;
  sourceUrl?: string;
  license?: { name: string; url: string };
}

const BSI_SOURCE_URL =
  "https://github.com/BSI-Bund/Stand-der-Technik-Bibliothek";

const BSI_LICENSE = {
  name: "CC BY-SA 4.0",
  url: `${BSI_SOURCE_URL}/blob/main/LICENSE`,
};

export const DEFAULT_CATALOGS: DefaultOscalDocument[] = [
  {
    name: "Grundschutz++",
    publisher: "BSI",
    logo: "/assets/bsi.svg",
    logoNeedsLightBackground: true,
    sourceUrl: BSI_SOURCE_URL,
    license: BSI_LICENSE,
    description:
      "The modernised IT-Grundschutz of the German Federal Office for Information Security as a machine-readable catalog.",
    url: "https://raw.githubusercontent.com/BSI-Bund/Stand-der-Technik-Bibliothek/685defc38c3ecbe5534bee922244c4b105c7d218/control_layer/Grundschutz%2B%2B/Grundschutz%2B%2B-resolved_catalog.json",
  },
  {
    name: "BSI-Anforderungen-zum-Risikomanagement",
    publisher: "BSI",
    logo: "/assets/bsi.svg",
    logoNeedsLightBackground: true,
    sourceUrl: BSI_SOURCE_URL,
    license: BSI_LICENSE,
    description: "Requirements of the BSI for risk management.",
    url: "https://raw.githubusercontent.com/BSI-Bund/Stand-der-Technik-Bibliothek/13f3b11dbd5c6947155abc8bcc14877749542f2c/control_layer/Risikomanagement/BSI-Anforderungen-zum-Risikomanagement-catalog.json",
  },
  {
    name: "Lieferkettensicherheit",
    publisher: "BSI",
    logo: "/assets/bsi.svg",
    logoNeedsLightBackground: true,
    sourceUrl: BSI_SOURCE_URL,
    license: BSI_LICENSE,
    description: "Requirements of the BSI for supply chain security.",
    url: "https://raw.githubusercontent.com/BSI-Bund/Stand-der-Technik-Bibliothek/13f3b11dbd5c6947155abc8bcc14877749542f2c/control_layer/Lieferkettensicherheit/Lieferkettensicherheit-resolved_catalog.json",
  },
];

// the OSCAL data of the default compliance components
const DEFAULT_COMPONENTS_URL = "/oscal/default-compliance-components.json";

export const catalogsUrl = (scope: ComplianceScope) =>
  `${complianceScopeBaseUrl(scope)}compliance-postures/catalogs/`;

const complianceComponentsUrl = (scope: ComplianceScope) =>
  `${complianceScopeBaseUrl(scope)}compliance-components/`;

const send = async (path: string, init: RequestInit) => {
  const resp = await apiFetch(path, init);
  if (!resp.ok) {
    throw new ApiError(await readErrorMessage(resp), resp.status);
  }
};

export const fetchOscalDocument = async (url: string): Promise<unknown> => {
  const resp = await fetch(url);
  if (!resp.ok) {
    throw new Error(`could not load ${url}: ${resp.status}`);
  }
  return resp.json();
};

export const saveCatalog = (
  scope: ComplianceScope,
  name: string | undefined,
  catalog: unknown,
) =>
  send(catalogsUrl(scope), {
    method: "POST",
    body: JSON.stringify({ name, catalog }),
  });

export const deleteCatalog = (scope: ComplianceScope, name: string) =>
  send(`${catalogsUrl(scope)}${encodeURIComponent(name)}/`, {
    method: "DELETE",
  });

export const uploadComponents = (
  scope: ComplianceScope,
  oscalDocument: unknown,
) =>
  send(complianceComponentsUrl(scope), {
    method: "POST",
    body: JSON.stringify(oscalDocument),
  });

export const deleteComplianceComponent = (
  scope: ComplianceScope,
  componentId: string,
) =>
  send(`${complianceComponentsUrl(scope)}${componentId}/`, {
    method: "DELETE",
  });

export interface DefaultComplianceComponent {
  uuid: string;
  title: string;
  description: string;
  implementedControlCount: number;
  // what the backend expects when the component is activated
  oscalDocument: unknown;
}

interface OscalComponent {
  uuid: string;
  title: string;
  description: string;
  "control-implementations"?: { "implemented-requirements"?: unknown[] }[];
}

export const fetchDefaultComponents = async (): Promise<
  DefaultComplianceComponent[]
> => {
  const document = (await fetchOscalDocument(DEFAULT_COMPONENTS_URL)) as {
    "component-definition"?: { components?: OscalComponent[] };
  };
  const oscal = document["component-definition"];
  return (oscal?.components ?? []).map((component) => ({
    uuid: component.uuid,
    title: component.title,
    description: component.description,
    implementedControlCount: (component["control-implementations"] ?? [])
      .map((ci) => ci["implemented-requirements"]?.length ?? 0)
      .reduce((a, b) => a + b, 0),
    oscalDocument: {
      "component-definition": { ...oscal, components: [component] },
    },
  }));
};
