// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import CopyCode from "@/components/common/CopyCode";
import LoggedInAs from "@/components/misc/LoggedInAs";
import { useConfig } from "@/context/ConfigContext";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useLoginHref } from "@/hooks/useLoginHref";
import { classNames } from "@/utils/common";

interface Props {
  errorId?: string;
  statusCode: number;
  title: string;
  description: string;
}

export default function KratosErrorPage({
  errorId,
  statusCode,
  title,
  description,
}: Props) {
  const config = useConfig();
  const user = useCurrentUser();
  const loginHref = useLoginHref();

  const errorDetails = [
    `Title: ${title}`,
    `Status: ${statusCode}`,
    description ? `Message: ${description}` : null,
    errorId ? `Error ID: ${errorId}` : null,
    `App version: ${process.env.NEXT_PUBLIC_VERSION ?? "n/a"}`,
    `Time: ${new Date().toISOString()}`,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <main className="grid min-h-full place-items-center bg-background px-6 py-24 sm:py-32 lg:px-8">
      <div className="text-center max-w-4xl w-full">
        <Image
          src={
            statusCode >= 500
              ? "/assets/500-gopher.png"
              : "/assets/403-gopher.png"
          }
          alt="An Error Occurred"
          width={500}
          height={500}
          className="mx-auto h-48 w-auto rounded-lg"
        />
        <h1 className="mt-4 text-balance text-2xl font-semibold tracking-tight text-foreground">
          {statusCode} Error
        </h1>
        <h2 className="mt-4 text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {title}
        </h2>
        {description && (
          <p className="mt-6 text-pretty text-muted-foreground text-lg">
            {description}
          </p>
        )}

        <div className="mt-4 text-left">
          <p className="mb-1 text-sm text-muted-foreground">
            Technical details
          </p>
          <CopyCode codeString={errorDetails} />
        </div>

        <div className="mt-5 flex items-center justify-center gap-x-2">
          {user ? (
            <div className="flex flex-row items-center gap-4">
              <div className="text-muted-foreground flex items-center gap-4">
                You are currently logged in as <LoggedInAs user={user} />
              </div>
              <Link
                href="/"
                className={classNames(
                  buttonVariants({ variant: "default" }),
                  "!text-primary-foreground",
                )}
              >
                Go home
              </Link>
            </div>
          ) : (
            <Link
              href={loginHref}
              className={classNames(
                buttonVariants({ variant: "default" }),
                "!text-primary-foreground",
              )}
            >
              Login
            </Link>
          )}
          <Link
            href={config.issueTrackerUrl}
            target="_blank"
            rel="noreferrer noopener"
            className={classNames(
              buttonVariants({ variant: "secondary" }),
              "!text-secondary-foreground",
            )}
          >
            Create an Issue
          </Link>
        </div>
      </div>
    </main>
  );
}
