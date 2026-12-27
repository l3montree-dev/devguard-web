// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: AGPL-3.0-or-later

"use client";

import { Children, cloneElement, isValidElement } from "react";
import type {
  OryFormSsoRootProps,
  OryNodeSsoButtonProps,
  OrySettingsSsoProps,
} from "@ory/elements-react";
import type { LoginFlow, UiNode } from "@ory/client-fetch";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const markdownImage = /!\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/g;

// The Kratos provider label may embed icons as markdown images, e.g.
// "![](https://example.com/light.svg) ![](https://example.com/dark.svg) My GitLab" - a second image is used in dark mode.
function splitProviderLabel(label: string) {
  const icons = Array.from(label.matchAll(markdownImage), (m) => m[1]);
  return {
    text: label.replace(markdownImage, "").trim(),
    lightIcon: icons[0],
    darkIcon: icons[1] ?? icons[0],
  };
}

function parseProviderLabel(node: UiNode) {
  const context = node.meta.label?.context as { provider?: string } | undefined;
  const label =
    context?.provider ??
    String((node.attributes as { value?: unknown }).value ?? "");
  return splitProviderLabel(label);
}

// Ory interpolates the provider into the translated "Link account" header.
export function formatAccountLinkingNotice(flow: LoginFlow): LoginFlow {
  const notice = flow.ui.messages?.find((message) => message.id === 1010016);
  const context = notice?.context as { provider?: unknown } | undefined;
  if (typeof context?.provider !== "string") return flow;

  const { text, lightIcon } = splitProviderLabel(context.provider);
  if (!lightIcon) return flow;

  const messages = flow.ui.messages?.map((message) =>
    message === notice
      ? { ...message, context: { ...context, provider: text } }
      : message,
  );
  return { ...flow, ui: { ...flow.ui, messages } };
}

function SsoProviderIcon({
  lightIcon,
  darkIcon,
}: {
  lightIcon?: string;
  darkIcon?: string;
}) {
  if (!lightIcon || !darkIcon) return null;

  return (
    <>
      <img
        src={lightIcon}
        alt=""
        aria-hidden
        className="mr-2 h-5 w-5 shrink-0 dark:hidden"
      />
      <img
        src={darkIcon}
        alt=""
        aria-hidden
        className="mr-2 hidden h-5 w-5 shrink-0 dark:block"
      />
    </>
  );
}

export function OrySsoButton({
  node,
  attributes,
  buttonProps,
  className,
}: OryNodeSsoButtonProps & { className?: string }) {
  const { text, lightIcon, darkIcon } = parseProviderLabel(node);
  return (
    <Button
      variant="outline"
      className={`px-6 flex-1 ${className ?? ""}`.trim()}
      name={buttonProps.name}
      type={buttonProps.type === "button" ? "button" : "submit"}
      value={buttonProps.value?.toString()}
      disabled={attributes.disabled}
      onClick={buttonProps.onClick}
    >
      <SsoProviderIcon lightIcon={lightIcon} darkIcon={darkIcon} />
      {text}
    </Button>
  );
}

export function OrySsoRoot({ children }: OryFormSsoRootProps) {
  const ssoButtons = Children.toArray(children);
  const providerCount = ssoButtons.length;

  const rootClassName =
    providerCount >= 3
      ? "flex justify-between gap-3 mt-3 items-center"
      : "flex gap-3 mt-3 items-center";

  const withLayout = ssoButtons.map((child) => {
    if (!isValidElement<{ className?: string }>(child)) return child;

    const baseClass = child.props.className ?? "";

    if (providerCount === 1) {
      return cloneElement(child, {
        className: `${baseClass} w-full`.trim(),
      });
    }

    if (providerCount === 2) {
      return cloneElement(child, {
        className: `${baseClass} flex-1`.trim(),
      });
    }

    return child;
  });

  return <div className={rootClassName}>{withLayout}</div>;
}

export function OrySsoSettings({
  linkButtons,
  unlinkButtons,
}: OrySettingsSsoProps) {
  return (
    <div className="flex flex-row flex-wrap gap-2">
      {linkButtons.map((button) => {
        const attrs = button.attributes as {
          name?: string;
          type?: string;
          value?: string;
          disabled?: boolean;
        };
        const { text, lightIcon, darkIcon } = parseProviderLabel(button);
        return (
          <Button
            key={`link:${attrs.name ?? ""}:${attrs.value ?? ""}`}
            variant="secondary"
            className="w-44"
            name={attrs.name}
            type={attrs.type === "button" ? "button" : "submit"}
            value={attrs.value}
            disabled={attrs.disabled}
            onClick={button.onClick}
          >
            <SsoProviderIcon lightIcon={lightIcon} darkIcon={darkIcon} />
            Link {text}
          </Button>
        );
      })}
      {unlinkButtons.length > 0 && linkButtons.length > 0 && (
        <Separator className="my-2" />
      )}
      {unlinkButtons.map((button) => {
        const attrs = button.attributes as {
          name?: string;
          type?: string;
          value?: string;
          disabled?: boolean;
        };
        const { text, lightIcon, darkIcon } = parseProviderLabel(button);
        return (
          <Button
            key={`unlink:${attrs.name ?? ""}:${attrs.value ?? ""}`}
            variant="secondary"
            className="w-44"
            name={attrs.name}
            type={attrs.type === "button" ? "button" : "submit"}
            value={attrs.value}
            disabled={attrs.disabled}
            onClick={button.onClick}
          >
            <SsoProviderIcon lightIcon={lightIcon} darkIcon={darkIcon} />
            Unlink {text}
          </Button>
        );
      })}
    </div>
  );
}
