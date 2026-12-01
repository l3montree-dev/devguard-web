// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { fireEvent, render, screen } from "@testing-library/react";

import DevguardTokenCard from "./DevguardTokenCard";

jest.mock("@/hooks/useAccessToken", () => ({
  __esModule: true,
  default: () => ({
    AccessToken: [],
    accessToken: undefined,
    onCreateAccessToken: jest.fn(),
  }),
}));

describe("DevguardTokenCard", () => {
  it("shows a repository access token confirmation title", async () => {
    render(<DevguardTokenCard />);

    fireEvent.click(screen.getByRole("button", { name: /generate token/i }));

    expect(
      await screen.findByText("Create new repository access token"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Are you sure you want to create a new repository access token? Make sure to copy it, as you won't be able to see it again.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Create new personal access token"),
    ).not.toBeInTheDocument();
  });
});
