// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { useState } from "react";

const toggled = (set: Set<string>, key: string) => {
  const next = new Set(set);
  if (!next.delete(key)) next.add(key);
  return next;
};

// A selected package stands for all of its recommendations, also those not
// loaded yet.
export default function useRecommendationSelection() {
  const [ids, setIds] = useState<Set<string>>(new Set());
  const [packages, setPackages] = useState<Set<string>>(new Set());

  return {
    ids,
    packages,
    isEmpty: ids.size === 0 && packages.size === 0,
    toggleId: (id: string) => setIds((prev) => toggled(prev, id)),
    togglePackage: (packageName: string) =>
      setPackages((prev) => toggled(prev, packageName)),
    clear: () => {
      setIds(new Set());
      setPackages(new Set());
    },
  };
}
