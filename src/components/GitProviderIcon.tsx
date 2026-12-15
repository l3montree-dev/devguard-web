// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import React from "react";

interface Props {
  externalEntityProviderIdOrRepositoryId?: string;
}

const GitProviderIcon = ({ externalEntityProviderIdOrRepositoryId }: Props) => {
  if (externalEntityProviderIdOrRepositoryId === "opencode") {
    return (
      <img
        src="/logos/opencode.svg"
        alt="OpenCode Logo"
        className="h-4 w-4 relative right-[1px]"
      />
    );
  }

  return (
    <img
      src="/assets/gitlab.svg"
      alt="GitLab Logo"
      className="h-4 w-4 relative"
    />
  );
};

export default GitProviderIcon;
