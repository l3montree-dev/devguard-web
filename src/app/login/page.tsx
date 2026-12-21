// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";

import { getLoginFlow } from "@ory/nextjs/app";
import type { OryPageParams } from "@ory/nextjs/app";
import oryConfig from "../../ory.config";
import ShipyardPanel from "@/components/shipyard/ShipyardPanel";
import { AltchaLogin } from "../../components/ory/AltchaFlows";
import { loginComponentOverrides } from "../../components/ory/overrides";
import { Card, CardContent } from "../../components/ui/card";
import PrivacyPolicyLink from "../../components/PrivacyPolicyLink";
import TermsOfUseLink from "../../components/TermsOfUseLink";
import FlowSkeleton from "../../components/ory/FlowSkeleton";
import Footer from "@/components/misc/Footer";
import FourSideGridPattern from "@/components/misc/FourSideGridPattern";
import ThemeToggle from "@/components/misc/ThemeToggle";

export const metadata: Metadata = {
  title: "DevGuard - Sign in",
  description: "Sign into DevGuard.",
};

const LoginForm = async ({ searchParams }: OryPageParams) => {
  const flow = await getLoginFlow(oryConfig, searchParams);

  if (!flow) {
    return null;
  }

  return (
    <AltchaLogin
      flow={flow}
      config={oryConfig}
      components={loginComponentOverrides}
    />
  );
};

const LoginPage = (props: OryPageParams) => {
  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      <FourSideGridPattern />
      <div
        theme-id="login-theme-toggle"
        className="absolute top-9 right-7 z-10"
      >
        <ThemeToggle />
      </div>
      <div
        theme-id="login-main"
        className="flex min-h-screen items-center justify-center flex-col pt-6"
      >
        <div theme-id="login-container" className="w-full max-w-6xl">
          <Card theme-id="login-card" className="overflow-hidden p-0">
            <CardContent
              theme-id="login-grid"
              className="grid p-0 md:grid-cols-5"
            >
              {/* Left: login form */}
              <div
                theme-id="login-column"
                className="flex flex-col justify-center p-8 col-span-2"
              >
                <div theme-id="login-logo" className="mb-6 flex justify-center">
                  <Image
                    className="hidden h-16 w-auto dark:block"
                    src={"/logo_inverse_horizontal.svg"}
                    alt="DevGuard by l3montree Logo"
                    width={200}
                    height={200}
                  />
                  <Image
                    className="h-16 w-auto dark:hidden"
                    src={"/logo_horizontal.svg"}
                    alt="DevGuard by l3montree Logo"
                    width={200}
                    height={200}
                  />
                </div>

                <Suspense fallback={<FlowSkeleton />}>
                  <LoginForm searchParams={props.searchParams} />
                </Suspense>

                <p
                  theme-id="login-terms"
                  className="mt-6 text-center text-xs text-muted-foreground"
                >
                  By using DevGuard you agree to our <TermsOfUseLink /> and{" "}
                  <PrivacyPolicyLink />.
                </p>
              </div>
              <div theme-id="login-shipyard" className="contents">
                <ShipyardPanel />
              </div>
            </CardContent>
          </Card>
        </div>
        <div theme-id="login-footer" className="mt-14">
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
