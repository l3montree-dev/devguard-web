// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { useActiveOrg } from "./useActiveOrg";

export const useCanAutosetup = () => {
  const org = useActiveOrg();
  return (
    Boolean(org.externalEntityProviderId) || org.gitLabIntegrations.length > 0
  );
};
