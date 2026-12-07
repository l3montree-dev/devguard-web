// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  contrastRatio,
  HEX_COLOR,
  randomLabelColor,
  readableTextColor,
} from "./labelColor";

describe("readableTextColor", () => {
  it.each([
    ["#ffff00", "#fafaf0"],
    ["#22c55e", "#f9fafb"],
    ["#1e3a8a", "#1b2027"],
    ["#000000", "#0d1117"],
    ["#ffffff", "#ffffff"],
  ])("reaches a contrast of 4.5 for %s on %s", (color, background) => {
    expect(
      contrastRatio(readableTextColor(color, background), background),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps a color which is readable already", () => {
    expect(readableTextColor("#000000", "#ffffff")).toBe("#000000");
  });
});

describe("randomLabelColor", () => {
  it("returns a hex color", () => {
    expect(randomLabelColor()).toMatch(HEX_COLOR);
  });
});
