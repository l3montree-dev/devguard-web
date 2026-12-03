// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useOrganizationComponentList,
  useProjectComponentList,
} from "@/hooks/useComponents";
import { useDependencyVulnSearch } from "@/hooks/useLabelStatistics";
import { parseContact } from "@/services/labelService";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import {
  useMemo,
  useState,
  type FormEvent,
  type FunctionComponent,
} from "react";
import { assetKey } from "./labelStatistics";

type ImpactSearchType = "cve" | "package";

const placeholders: Record<ImpactSearchType, string> = {
  cve: "e.g. CVE-2021-44228 or GHSA-jfh8-c2jp-5v3q",
  package: "e.g. pkg:npm/lodash or lodash",
};

// the first page of matches is shown
const PAGE_SIZE = 50;

interface Props {
  orgSlug: string;
  // without a project the whole organization is searched
  projectSlug?: string;
  labels: string[];
  contacts: Map<string, string | null>;
}

const ContactCell: FunctionComponent<{
  contacts: Map<string, string | null>;
  projectSlug: string;
  assetSlug: string;
}> = ({ contacts, projectSlug, assetSlug }) => {
  const contact = contacts.get(assetKey(projectSlug, assetSlug));
  if (!contact) {
    return <td className="px-3 py-2 text-muted-foreground">–</td>;
  }
  const { name, email, phone } = parseContact(contact);
  return (
    <td className="px-3 py-2">
      {name || email || phone}
      <span className="block text-xs text-muted-foreground">
        {[email, phone].filter(Boolean).join(" · ")}
      </span>
    </td>
  );
};

// one table cell for the artifact with its repository and branch below, links to the artifact on its branch
const ArtifactCell: FunctionComponent<{
  orgSlug: string;
  projectSlug: string;
  assetSlug: string;
  assetVersionSlug: string;
  assetName: string;
  assetVersionName: string;
  artifactName?: string | null;
}> = (artifact) => (
  <td className="px-3 py-2">
    <Link
      href={`/${artifact.orgSlug}/projects/${artifact.projectSlug}/assets/${artifact.assetSlug}/refs/${artifact.assetVersionSlug}?artifact=${encodeURIComponent(artifact.artifactName ?? "")}`}
      className="font-mono hover:underline"
    >
      {artifact.artifactName}
    </Link>
    <span className="block text-xs text-muted-foreground">
      {artifact.assetName} · {artifact.assetVersionName}
    </span>
  </td>
);

const PackageResults: FunctionComponent<Props & { search: string }> = ({
  orgSlug,
  projectSlug,
  labels,
  contacts,
  search,
}) => {
  const query = useMemo(() => {
    const params = new URLSearchParams({
      search,
      page: "1",
      pageSize: String(PAGE_SIZE),
    });
    labels.forEach((label) => params.append("labels", label));
    return params;
  }, [search, labels]);

  const orgResults = useOrganizationComponentList(
    { organization: orgSlug },
    projectSlug ? null : query,
  );
  const projectResults = useProjectComponentList(
    { organization: orgSlug, projectSlug: projectSlug ?? "" },
    projectSlug ? query : null,
  );
  const { data, isLoading, error } = projectSlug ? projectResults : orgResults;

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Searching…</p>;
  }
  if (error) {
    return (
      <p className="text-sm text-muted-foreground">
        The search failed. Please try again later.
      </p>
    );
  }
  if (!data || data.data.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No artifact with the selected labels contains a package matching &quot;
        {search}&quot;.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">
        {data.total > data.data.length
          ? `Showing ${data.data.length} of ${data.total} matches`
          : `${data.total} matches`}
      </p>
      <div className="max-h-96 overflow-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="sticky top-0 border-b bg-muted text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">Package</th>
              <th className="px-3 py-2 font-medium">Artifact</th>
              <th className="px-3 py-2 font-medium">Contact</th>
            </tr>
          </thead>
          <tbody>
            {data.data.map((occurrence) => (
              <tr
                key={`${occurrence.assetId}/${occurrence.assetVersionName}/${occurrence.artifactName}/${occurrence.dependencyPurl}`}
                className="border-b last:border-0 even:bg-muted/40"
              >
                <td className="px-3 py-2 font-mono">
                  {occurrence.dependencyPurl}
                </td>
                <ArtifactCell
                  orgSlug={orgSlug}
                  projectSlug={occurrence.projectSlug}
                  assetSlug={occurrence.assetSlug}
                  assetVersionSlug={occurrence.assetVersionSlug}
                  assetName={occurrence.assetName}
                  assetVersionName={occurrence.assetVersionName}
                  artifactName={occurrence.artifactName}
                />
                <ContactCell
                  contacts={contacts}
                  projectSlug={occurrence.projectSlug}
                  assetSlug={occurrence.assetSlug}
                />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const CveResults: FunctionComponent<Props & { search: string }> = ({
  orgSlug,
  projectSlug,
  labels,
  contacts,
  search,
}) => {
  const { data, isLoading, error } = useDependencyVulnSearch(
    orgSlug,
    projectSlug,
    search,
    labels,
    PAGE_SIZE,
  );

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Searching…</p>;
  }
  if (error) {
    return (
      <p className="text-sm text-muted-foreground">
        The search failed. Please try again later.
      </p>
    );
  }
  if (!data || data.data.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No artifact with the selected labels is affected by &quot;{search}
        &quot;.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">
        {data.total > data.data.length
          ? `Showing ${data.data.length} of ${data.total} matches`
          : `${data.total} matches`}
      </p>
      <div className="max-h-96 overflow-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="sticky top-0 border-b bg-muted text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">Vulnerability</th>
              <th className="px-3 py-2 font-medium">Artifact</th>
              <th className="px-3 py-2 font-medium">Contact</th>
              <th className="px-3 py-2 font-medium">State</th>
            </tr>
          </thead>
          <tbody>
            {data.data.map((vuln) => (
              <tr
                key={`${vuln.id}/${vuln.artifactName}`}
                className="border-b last:border-0 even:bg-muted/40"
              >
                <td className="px-3 py-2">
                  <Link
                    href={`/${orgSlug}/projects/${vuln.projectSlug}/assets/${vuln.assetSlug}/refs/${vuln.assetVersionSlug}/dependency-risks/${vuln.id}`}
                    className="font-mono hover:underline"
                  >
                    {vuln.cveID}
                  </Link>
                </td>
                <ArtifactCell
                  orgSlug={orgSlug}
                  projectSlug={vuln.projectSlug}
                  assetSlug={vuln.assetSlug}
                  assetVersionSlug={vuln.assetVersionSlug}
                  assetName={vuln.assetName}
                  assetVersionName={vuln.assetVersionName}
                  artifactName={vuln.artifactName}
                />
                <ContactCell
                  contacts={contacts}
                  projectSlug={vuln.projectSlug}
                  assetSlug={vuln.assetSlug}
                />
                <td className="px-3 py-2">{vuln.state}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const ImpactSearch: FunctionComponent<Props> = (props) => {
  const [type, setType] = useState<ImpactSearchType>("cve");
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState<{
    type: ImpactSearchType;
    search: string;
  } | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (query.trim() === "") {
      return;
    }
    setSubmitted({ type, search: query.trim() });
  };

  // an empty search field also removes the results of the last search
  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (value.trim() === "") {
      setSubmitted(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          Are we affected, and who do we want to contact?
        </CardTitle>
        <CardDescription>
          Search the selected artifacts for a CVE or a package.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-2 sm:flex-row sm:items-center"
        >
          <Tabs
            value={type}
            onValueChange={(value) => setType(value as ImpactSearchType)}
          >
            <TabsList>
              <TabsTrigger value="cve">CVE</TabsTrigger>
              <TabsTrigger value="package">Package</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="relative flex-1">
            <Input
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder={placeholders[type]}
              aria-label={type === "cve" ? "CVE" : "Package"}
              className="pr-8"
            />
            {query !== "" && (
              <button
                type="button"
                onClick={() => handleQueryChange("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:text-foreground"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            )}
          </div>
          <Button type="submit" disabled={query.trim() === ""}>
            <MagnifyingGlassIcon className="mr-1.5 h-4 w-4" />
            Search
          </Button>
        </form>
        {submitted?.type === "package" && (
          <PackageResults {...props} search={submitted.search} />
        )}
        {submitted?.type === "cve" && (
          <CveResults {...props} search={submitted.search} />
        )}
      </CardContent>
    </Card>
  );
};

export default ImpactSearch;
