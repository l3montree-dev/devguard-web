// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import { SparklesIcon } from "@heroicons/react/20/solid";
import { FlaskConical } from "lucide-react";
import type { FunctionComponent } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CarouselItem } from "@/components/ui/carousel";
import { DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { classNames } from "@/utils/common";
import { useCanAutosetup } from "@/hooks/useCanAutosetup";

interface SetupMethodSelectionSlideProps {
  api?: {
    scrollTo: (index: number) => void;
  };
  autosetupSlideIndex: number;
  selectScannerSlideIndex: number;
  selectedScanner: "custom-setup" | "auto-setup" | undefined;
  setSelectedScanner: (scanner: "custom-setup" | "auto-setup") => void;
}

// only shown for gitlab and synced assets, all others start at the scanner selection
export const SetupMethodSelectionSlide: FunctionComponent<
  SetupMethodSelectionSlideProps
> = ({
  api,
  selectedScanner,
  setSelectedScanner,
  autosetupSlideIndex,
  selectScannerSlideIndex,
}) => {
  const canAutosetup = useCanAutosetup();

  // selecting a setup route directly continues with its first slide
  const handleSelect = (scanner: "custom-setup" | "auto-setup") => {
    setSelectedScanner(scanner);
    api?.scrollTo(
      scanner === "auto-setup" ? autosetupSlideIndex : selectScannerSlideIndex,
    );
  };

  return (
    <CarouselItem>
      <DialogHeader>
        <DialogTitle>How do you want to Setup Devguard?</DialogTitle>
      </DialogHeader>
      <div className="mt-10">
        <Card
          onClick={canAutosetup ? () => handleSelect("auto-setup") : undefined}
          className={classNames(
            "col-span-2 border",
            selectedScanner === "auto-setup"
              ? "border-primary"
              : "border-transparent",
            canAutosetup ? "cursor-pointer hover:border-primary" : "opacity-50",
          )}
        >
          <CardContent data-testid="auto-setup-gitlab" className="p-0">
            <CardHeader>
              <CardTitle className="text-lg items-center flex flex-row leading-tight">
                <SparklesIcon className="inline-block mr-2 w-4 h-4" />
                Auto Setup
                <Badge variant="default" className="ml-auto">
                  Recommended
                </Badge>
              </CardTitle>
              <CardDescription>
                {canAutosetup
                  ? "We do the difficult part for you. But we need your permissions!"
                  : "Auto Setup requires a GitLab integration. Ask an owner or admin of your organization to set one up."}
              </CardDescription>
            </CardHeader>
          </CardContent>
        </Card>
      </div>
      <Card
        className={classNames(
          "cursor-pointer mt-2   ",
          selectedScanner === "custom-setup"
            ? "border border-primary"
            : "border border-transparent hover:border-primary",
        )}
        onClick={() => handleSelect("custom-setup")}
      >
        <CardHeader>
          <CardTitle className="text-lg items-center flex flex-row leading-tight">
            <FlaskConical className="inline-block mr-2 w-4 h-4" />
            Custom Setup
            <Badge variant="blue" className="ml-auto">
              Expert
            </Badge>
          </CardTitle>
          <CardDescription>
            Explicitly select which scans to integrate, use your own scanner or
            upload a SBOM file.
          </CardDescription>
        </CardHeader>
      </Card>
    </CarouselItem>
  );
};
