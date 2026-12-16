// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CrownIcon, Info } from "lucide-react";
import { useTheme } from "next-themes";
import type { FunctionComponent } from "react";
import { ImageZoom } from "../../common/Zoom";
import DevguardTokenCard from "../../DevguardTokenCard";
import type { Surface } from "@/lib/surface";

export type CiProvider = "github" | "gitlab";

export type TokenProvider = CiProvider | "other";

export const ciTokenInstructions: Record<
  CiProvider,
  { title: string; description: string }
> = {
  github: {
    title:
      'Navigate to Settings > Secrets and Variables > Actions. Press the button "New repository secret"',
    description:
      "For example, for the DevGuard project it's the following URL: https://github.com/l3montree-dev/devguard/settings/secrets/actions",
  },
  gitlab: {
    title:
      'Navigate to CI/CD Settings > Variables > Expand. Press the button "Add variable"',
    description:
      "For example, for the DevGuard project it's the following URL: https://gitlab.com/l3montree/example-project/-/settings/ci_cd",
  },
};

const images: Record<CiProvider, { light: string; dark: string; alt: string }> =
  {
    github: {
      light: "/assets/repo-secret.png",
      dark: "/assets/repo-secret-dark.png",
      alt: "Open the project settings in GitHub",
    },
    gitlab: {
      light: "/assets/gitlab-token-white.png",
      dark: "/assets/gitlab-token-dark.png",
      alt: "Open the CI/CD settings in GitLab",
    },
  };

const tokenCardDescription: Record<TokenProvider, string> = {
  github:
    "Your workflow uses this token to upload the scan results to DevGuard. Click 'Generate token', copy the token and store it as a repository secret. It is only shown once.",
  gitlab:
    "Your pipeline uses this token to upload the scan results to DevGuard. Click 'Generate token', copy the token and store it as a masked/hidden variable. Don't mark it as 'protected', otherwise only protected branches can be scanned. It is only shown once.",
  other:
    "Your pipeline uses this token to upload the scan results to DevGuard. Click 'Generate token', copy the token and store it as a secret in your CI system. It is only shown once.",
};

// screenshot of where to put the secret + the token card to create it
const CiTokenSetup: FunctionComponent<{
  provider: TokenProvider;
  // the surface the setup is rendered on
  variant?: Surface;
}> = ({ provider, variant }) => {
  const { theme } = useTheme();

  return (
    <>
      {provider === "gitlab" && (
        <Alert className="mb-5">
          <CrownIcon />
          <AlertTitle>
            You have to be at least <span className="">maintainer</span> to
            configure variables.
          </AlertTitle>
        </Alert>
      )}
      {provider === "other" && (
        <Alert className="mb-5">
          <Info />
          <AlertTitle>Using another CI system?</AlertTitle>
          <AlertDescription>
            DevGuard has no setup guide for your CI system, but the token works
            in any pipeline. Generate it below and store it as a secret wherever
            your pipeline runs the DevGuard CLI.
          </AlertDescription>
        </Alert>
      )}
      {provider !== "other" && (
        <div className="relative aspect-video w-full max-w-4xl">
          <ImageZoom
            alt={images[provider].alt}
            className="rounded-lg border object-fill"
            src={
              theme === "dark" ? images[provider].dark : images[provider].light
            }
            fill
          />
        </div>
      )}
      <div className={provider === "other" ? undefined : "mt-10"}>
        <DevguardTokenCard
          variant={variant}
          description={tokenCardDescription[provider]}
        />
      </div>
    </>
  );
};

export default CiTokenSetup;
