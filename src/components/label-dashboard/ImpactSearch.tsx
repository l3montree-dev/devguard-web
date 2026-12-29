// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import ClearableInput from "@/components/common/ClearableInput";
import Section from "@/components/common/Section";
import { Button } from "@/components/ui/button";
import type { ViewMode } from "@/types/view/navigation";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { useState, type FormEvent, type FunctionComponent } from "react";
import ImpactSearchResults from "./ImpactSearchResults";

interface Props {
  orgSlug: string;
  projectSlug?: string;
  assetSlug?: string;
  labels: string[];
  mode: ViewMode;
}

const ImpactSearch: FunctionComponent<Props> = (props) => {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (query.trim() === "") {
      return;
    }
    setSearch(query.trim());
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (value.trim() === "") {
      setSearch(null);
    }
  };

  return (
    <div className="mb-10">
      <Section
        forceVertical
        className="mb-4"
        title="Are we affected, and who do we want to contact?"
        description="Search all artifacts, or only the filtered ones, for a CVE or a package."
      >
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-2 sm:flex-row sm:items-center"
        >
          <ClearableInput
            value={query}
            onChange={handleQueryChange}
            placeholder="e.g. CVE-2021-44228, GHSA-jfh8-c2jp-5v3q or lodash"
            label="CVE or package"
          />
          <Button type="submit" disabled={query.trim() === ""}>
            <MagnifyingGlassIcon className="mr-1.5 h-4 w-4" />
            Search
          </Button>
        </form>
      </Section>
      {search && (
        <ImpactSearchResults
          key={[search, ...props.labels].join("\n")}
          {...props}
          search={search}
        />
      )}
    </div>
  );
};

export default ImpactSearch;
