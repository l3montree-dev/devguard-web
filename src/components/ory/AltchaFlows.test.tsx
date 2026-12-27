// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

import { render } from "@testing-library/react";
import { Login } from "@ory/elements-react/theme";
import type { LoginFlow } from "@ory/client-fetch";
import oryConfig from "@/ory.config";
import { AltchaLogin } from "./AltchaFlows";

jest.mock("./AltchaWidget", () => () => null);
jest.mock("@ory/elements-react/theme", () => ({ Login: jest.fn(() => null) }));

describe("account linking notice", () => {
  it.each([
    [
      "![](https://example.org/light.svg) ![](https://example.org/dark.svg) GitHub",
      "GitHub",
    ],
    ["![logo](https://example.org/logo.svg) My GitLab", "My GitLab"],
    ["OpenCode", "OpenCode"],
  ])("passes the provider name to Ory for %s", (provider, name) => {
    const context = { provider, duplicateIdentifier: "test@example.org" };
    const flow: LoginFlow = {
      id: "test",
      type: "browser",
      state: "choose_method",
      request_url: "/login",
      issued_at: new Date(0),
      expires_at: new Date(60000),
      ui: {
        action: "/login",
        method: "POST",
        nodes: [],
        messages: [
          { id: 1010016, type: "info", text: "", context },
          { id: 1010017, type: "info", text: "Sign in and link", context },
        ],
      },
    };

    render(<AltchaLogin config={oryConfig} flow={flow} />);

    const received = jest.mocked(Login).mock.lastCall![0].flow;
    expect(received.ui.messages?.[0].context).toEqual({
      ...context,
      provider: name,
    });
    expect(received.ui.messages?.[1]).toBe(flow.ui.messages?.[1]);
    expect(received.ui.nodes).toBe(flow.ui.nodes);
    expect(context.provider).toBe(provider);
  });
});
