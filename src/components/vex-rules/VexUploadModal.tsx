// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import { useEffect, useState, useCallback } from "react";
import type { FunctionComponent } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Card, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { useDropzone } from "react-dropzone";
import { LinkIcon } from "@heroicons/react/24/outline";
import { Loader2, CloudUpload } from "lucide-react";
import useDecodedParams from "@/hooks/useDecodedParams";
import { createExternalReference } from "@/services/externalReferenceService";
import { toast } from "@/lib/toast";
import FileUpload from "../FileUpload";
import AutoHeight from "embla-carousel-auto-height";
import { Carousel, CarouselContent, CarouselItem } from "../ui/carousel";
import type { CarouselApi } from "../ui/carousel";
import Fade from "embla-carousel-fade";

interface VexUploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpload: (params: { file: File }) => Promise<void>;
  // the page owns the sources list, so it revalidates it
  onSourceAdded: () => void;
}

const VexUploadModal: FunctionComponent<VexUploadModalProps> = ({
  open,
  onOpenChange,
  onUpload,
  onSourceAdded,
}) => {
  const params = useDecodedParams();
  const { organizationSlug, projectSlug, assetSlug } = params;

  const [carouselApi, setCarouselApi] = useState<CarouselApi>();
  const [isUploading, setIsUploading] = useState(false);
  const [vexFile, setVexFile] = useState<File | null>(null);

  // Upstream VEX sources state
  const [newVexUrl, setNewVexUrl] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  // Use a proxy API like RiskScannerDialog does
  const setProxyApi = useCallback((emblaApi: CarouselApi) => {
    setCarouselApi(emblaApi);
  }, []);

  const scope = { organization: organizationSlug, projectSlug, assetSlug };

  // Only for its mutate: revalidating this key refreshes the sources list on the
  // VEX rules page once a source is added here.

  const vexDropzone = useDropzone({
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        setVexFile(acceptedFiles[0]);
      }
    },
    accept: {
      "application/json": [".json"],
    },
    maxFiles: 1,
  });

  useEffect(() => {
    setTimeout(() => {
      carouselApi?.reInit();
    }, 0);
  }, [carouselApi]);

  const handleUploadClick = async () => {
    if (!vexFile) return;

    setIsUploading(true);
    try {
      await onUpload({
        file: vexFile,
      });
      // Reset form
      setVexFile(null);
      onOpenChange(false);
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddSource = async () => {
    if (!newVexUrl.trim()) {
      toast.error("Please enter a URL");
      return;
    }

    setIsAdding(true);
    try {
      await createExternalReference(scope, { url: newVexUrl.trim() });
      toast.success("VEX source added successfully");
      setNewVexUrl("");
      onSourceAdded();
    } catch (error) {
      toast.error("Failed to add VEX source");
    } finally {
      setIsAdding(false);
    }
  };

  const canAddSource = !isAdding && newVexUrl.trim() !== "";

  const isFileUploadDisabled = !vexFile || isUploading;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <Carousel
          opts={{
            watchDrag: false,
            containScroll: false,
          }}
          plugins={[AutoHeight(), Fade()]}
          setApi={setProxyApi}
        >
          <CarouselContent className="border-0">
            {/* Step 1: Method Selection */}
            <CarouselItem>
              <div className="px-1 pb-2">
                <DialogHeader>
                  <DialogTitle>Add VEX information</DialogTitle>
                  <DialogDescription>
                    Choose how you want to provide VEX information to your
                    project
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 mt-6">
                  <Card
                    onClick={() => {
                      carouselApi?.scrollTo(1);
                    }}
                    className="cursor-pointer hover:border-primary border"
                  >
                    <CardHeader data-testid="upload-vex-file">
                      <CardTitle className="text-lg flex items-center gap-2 leading-tight">
                        <CloudUpload className="w-5 h-5" />
                        Upload a VEX File
                      </CardTitle>
                      <CardDescription>
                        Upload a CycloneDX VEX file (JSON format) directly to
                        define vulnerability exploitability for your components
                      </CardDescription>
                    </CardHeader>
                  </Card>

                  <Card
                    onClick={() => {
                      carouselApi?.scrollTo(2);
                    }}
                    className="cursor-pointer hover:border-primary border"
                  >
                    <CardHeader data-testid="supply-vex-source-url">
                      <CardTitle className="text-lg flex items-center gap-2 leading-tight">
                        <LinkIcon className="w-5 h-5" />
                        Supply a source URL
                      </CardTitle>
                      <CardDescription>
                        Configure upstream VEX sources that will be periodically
                        synced to fetch the latest vulnerability exploitability
                        information
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </div>
              </div>
            </CarouselItem>

            {/* Step 2: File Upload */}

            <CarouselItem>
              <div className="px-1">
                <DialogHeader>
                  <DialogTitle>Upload VEX File</DialogTitle>
                  <DialogDescription>
                    Select a VEX file in CycloneDX format - rules are created
                    based on the given VEX decisions.
                  </DialogDescription>
                </DialogHeader>

                <div className="mt-6">
                  <FileUpload
                    id="file-upload-vex"
                    files={vexFile ? [vexFile.name] : []}
                    dropzone={vexDropzone}
                  />
                </div>

                <div className="mt-8 flex flex-wrap flex-row gap-2 justify-end">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setVexFile(null);
                      carouselApi?.scrollTo(0);
                    }}
                    disabled={isUploading}
                  >
                    Back
                  </Button>
                  <Button
                    data-testid="upload-vex-file-selected-button"
                    onClick={handleUploadClick}
                    disabled={isFileUploadDisabled}
                    isSubmitting={isUploading}
                  >
                    {isUploading ? "Uploading..." : "Upload VEX"}
                  </Button>
                </div>
              </div>
            </CarouselItem>

            {/* Step 3: Add a source URL */}
            <CarouselItem>
              <div className="px-1">
                <DialogHeader>
                  <DialogTitle>Add a VEX source</DialogTitle>
                  <DialogDescription>
                    Point DevGuard at an upstream VEX or CSAF URL.
                  </DialogDescription>
                </DialogHeader>

                <div className="mt-6">
                  <Label htmlFor="vex-url" className="mb-2 block">
                    Source URL
                  </Label>
                  <Input
                    id="vex-url"
                    data-testid="vex-source-url-input"
                    placeholder="https://supplier.example.com/vex.json"
                    value={newVexUrl}
                    onChange={(e) => setNewVexUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleAddSource();
                      }
                    }}
                  />
                </div>

                <div className="mt-8 flex flex-wrap flex-row gap-2 justify-end">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setNewVexUrl("");
                      carouselApi?.scrollTo(0);
                    }}
                  >
                    Back
                  </Button>
                  <Button
                    data-testid="add-vex-source-submit-button"
                    onClick={handleAddSource}
                    disabled={!canAddSource}
                  >
                    {isAdding && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Add VEX source
                  </Button>
                </div>
              </div>
            </CarouselItem>
          </CarouselContent>
        </Carousel>
      </DialogContent>
    </Dialog>
  );
};

export default VexUploadModal;
