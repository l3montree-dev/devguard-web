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
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useState, type FormEvent, type FunctionComponent } from "react";
import CveSearchResults from "./CveSearchResults";
import PackageSearchResults from "./PackageSearchResults";

type ImpactSearchType = "cve" | "package";

const placeholders: Record<ImpactSearchType, string> = {
  cve: "e.g. CVE-2021-44228 or GHSA-jfh8-c2jp-5v3q",
  package: "e.g. pkg:npm/lodash or lodash",
};

interface Props {
  orgSlug: string;
  projectSlug?: string;
  labels: string[];
}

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

  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (value.trim() === "") {
      setSubmitted(null);
    }
  };

  const resultsKey = [submitted?.search, ...props.labels].join("\n");

  return (
    <Card className="mb-10">
      <CardHeader>
        <CardTitle className="text-base">
          Are we affected, and who do we want to contact?
        </CardTitle>
        <CardDescription>
          Search all artifacts, or only the filtered ones, for a CVE or a
          package.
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
          <PackageSearchResults
            key={resultsKey}
            {...props}
            search={submitted.search}
          />
        )}
        {submitted?.type === "cve" && (
          <CveSearchResults
            key={resultsKey}
            {...props}
            search={submitted.search}
          />
        )}
      </CardContent>
    </Card>
  );
};

export default ImpactSearch;
