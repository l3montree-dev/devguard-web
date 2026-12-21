// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { useMemo, useState } from "react";

interface Selection {
  ids: Set<string>;
  groups: Map<string, Set<string>>;
}

const empty: Selection = { ids: new Set(), groups: new Map() };

const toggled = (set: Set<string>, keys: string[]) => {
  const allSelected = keys.every((key) => set.has(key));
  const next = new Set(set);
  keys.forEach((key) => (allSelected ? next.delete(key) : next.add(key)));
  return next;
};

export default function useBulkSelection() {
  const [selection, setSelection] = useState(empty);

  const actions = useMemo(
    () => ({
      toggle: (id: string, group?: string) =>
        setSelection(({ ids, groups }) => {
          const excluded = group === undefined ? undefined : groups.get(group);
          if (group === undefined || !excluded) {
            return { ids: toggled(ids, [id]), groups };
          }
          return {
            ids,
            groups: new Map(groups).set(group, toggled(excluded, [id])),
          };
        }),
      // inside a selected group the keys are toggled through its exclusions
      toggleMany: (keys: string[], group?: string) =>
        setSelection(({ ids, groups }) => {
          const excluded = group === undefined ? undefined : groups.get(group);
          if (group === undefined || !excluded) {
            return { ids: toggled(ids, keys), groups };
          }
          const allSelected = keys.every((key) => !excluded.has(key));
          const next = new Set(excluded);
          keys.forEach((key) =>
            allSelected ? next.add(key) : next.delete(key),
          );
          return { ids, groups: new Map(groups).set(group, next) };
        }),
      toggleAll: (keys: string[]) =>
        setSelection(({ ids, groups }) => ({
          ids: toggled(ids, keys),
          groups,
        })),
      toggleGroup: (group: string) =>
        setSelection(({ ids, groups }) => {
          const next = new Map(groups);
          if (!next.delete(group)) next.set(group, new Set());
          return { ids, groups: next };
        }),
      deselect: (keys: string[]) =>
        setSelection(({ ids, groups }) => ({
          ids: new Set([...ids].filter((id) => !keys.includes(id))),
          groups,
        })),
      clear: () => setSelection(empty),
    }),
    [],
  );

  const isSelected = (id: string, group?: string) => {
    const excluded =
      group === undefined ? undefined : selection.groups.get(group);
    return excluded ? !excluded.has(id) : selection.ids.has(id);
  };

  return {
    ...selection,
    ...actions,
    isEmpty: selection.ids.size === 0 && selection.groups.size === 0,
    isSelected,
    excludedIds: [...selection.groups.values()].flatMap((excluded) => [
      ...excluded,
    ]),
  };
}
