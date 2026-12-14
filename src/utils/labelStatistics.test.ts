// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { percentChange } from "./labelStatistics";

describe("percentChange", () => {
  it.each([
    [150, 100, 50],
    [50, 100, -50],
    [100, 100, 0],
  ])("%s compared to %s is %s percent", (current, previous, expected) => {
    expect(percentChange(current, previous)).toBe(expected);
  });

  it("has no change without a previous value", () => {
    expect(percentChange(10, 0)).toBeNull();
  });
});
