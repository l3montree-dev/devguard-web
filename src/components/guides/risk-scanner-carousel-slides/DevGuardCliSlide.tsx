// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { Button } from "@/components/ui/button";
import { CarouselItem } from "@/components/ui/carousel";
import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useState } from "react";
import type { FunctionComponent } from "react";
import { useConfig } from "../../../context/ConfigContext";
import { useActiveAsset } from "../../../hooks/useActiveAsset";
import { useActiveOrg } from "../../../hooks/useActiveOrg";
import { useActiveProject } from "../../../hooks/useActiveProject";
import useAccessToken from "../../../hooks/useAccessToken";
import { generateDockerSnippet } from "../../../integrationSnippets";
import { innerCardClassName, type Surface } from "@/lib/surface";
import CopyCode from "../../common/CopyCode";
import Section from "../../common/Section";
import AccessTokenSection from "../../AccessTokenSection";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../ui/tabs";

interface DevGuardCliInstructionsProps {
  scannerImage: string;
  defaultTab?: "sca" | "sast";
  variant?: Surface;
}

export const DevGuardCliInstructions: FunctionComponent<
  DevGuardCliInstructionsProps
> = ({ scannerImage, defaultTab = "sca", variant }) => {
  const accessToken = useAccessToken();
  const org = useActiveOrg();
  const project = useActiveProject();
  const asset = useActiveAsset();
  const config = useConfig();

  const [tab, setTab] = useState<"sca" | "sast">(defaultTab);
  return (
    <div className="flex flex-col gap-4 text-sm text-muted-foreground">
      <Section
        className="mb-4"
        forceVertical
        title="Install DevGuard CLI using Docker or Podman"
      >
        <>
          <p>
            You can also use the DevGuard CLI via Docker by pulling the official
            image from GitHub Container Registry.
          </p>
          <CopyCode
            language="shell"
            codeString={`docker pull ${scannerImage}`}
          />
        </>
      </Section>
      <AccessTokenSection description="Local DevGuard CLI" />
      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as "sca" | "sast")}
        className="w-full"
      >
        <div className="flex">
          <TabsList>
            <TabsTrigger value="sca">Dependency vulnerabilities</TabsTrigger>
            <TabsTrigger value="sast">Source Code vulnerabilities</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="sca" className="mt-2">
          <Card className={innerCardClassName(variant)}>
            <CardHeader>
              <CardTitle className="text-md">
                Scan for known vulnerabilities
              </CardTitle>
              <CardDescription>
                Perform a software composition analysis (SCA) to identify known
                vulnerabilities in your project&apos;s dependencies.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CopyCode
                language="shell"
                codeString={`# Using docker
${generateDockerSnippet(scannerImage, "sca", org.slug, project.slug, asset.slug, config.devguardApiUrlPublicInternet, config.frontendUrl, accessToken.accessToken?.privKey)}
`}
              />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="sast" className="mt-2">
          <Card className={innerCardClassName(variant)}>
            <CardHeader>
              <CardTitle className="text-md">
                Scan for security issues in your source code
              </CardTitle>
              <CardDescription>
                Perform a static application security testing (SAST) to identify
                security issues in your project&apos;s source code.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CopyCode
                language="shell"
                codeString={`# Using docker
${generateDockerSnippet(scannerImage, "sast", org.slug, project.slug, asset.slug, config.devguardApiUrlPublicInternet, config.frontendUrl, accessToken.accessToken?.privKey)}
`}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

interface DevGuardCliSlideProps {
  api?: {
    scrollTo: (index: number) => void;
    reInit: () => void;
  };

  onClose: () => void;
  prevIndex: number;
  scannerImage: string;
  defaultTab?: "sca" | "sast";
  onboarding?: boolean;
}

export const DevGuardCliSlide: FunctionComponent<DevGuardCliSlideProps> = ({
  api,
  prevIndex,
  onClose,
  scannerImage,
  defaultTab = "sca",
  onboarding,
}) => {
  return (
    <CarouselItem>
      <DialogHeader>
        <DialogTitle>Install the DevGuard CLI to scan your project</DialogTitle>
        <DialogDescription>
          To scan your project locally, you can use the DevGuard CLI. Follow the
          instructions below to install the CLI tool.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col px-1 mt-4 gap-4">
        <DevGuardCliInstructions
          scannerImage={scannerImage}
          defaultTab={defaultTab}
        />

        <div className="mt-0 flex flex-wrap flex-row gap-2 justify-end">
          {!onboarding && (
            <Button
              variant={"secondary"}
              id="devguard-cli-scan-back-to-selection"
              onClick={() => api?.scrollTo(prevIndex)}
            >
              Back
            </Button>
          )}
          <Button id="install-devguard-cli-finish" onClick={onClose}>
            Finish
          </Button>
        </div>
      </div>
    </CarouselItem>
  );
};
