// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import Alert from "@/components/common/Alert";
import Callout from "@/components/common/Callout";
import DangerZone from "@/components/common/DangerZone";
import ListItem from "@/components/common/ListItem";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast";
import { getLogoutUrl } from "@/server/actions/logout";
import { deleteAccount } from "@/services/userService";

const UserDangerZone = () => {
  const handleLogout = async () => {
    window.location.href = await getLogoutUrl();
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteAccount();
      toast.success("Account deleted successfully");
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a soft push keeps the deleted user in the client cache
      window.location.href = "/";
    } catch {
      toast.error("Failed to delete account");
    }
  };

  return (
    <DangerZone>
      <div className="flex flex-col gap-4">
        {/* The import is only available through the devguard-cli for now, see dataTransferService.
        {!config.singleOrganizationMode && (
          <ImportSection
            title="Import Organization"
            description="Imports an organization archive as a new organization. You become its owner."
            importPath="/organizations/import/"
          />
        )} */}
        <ListItem
          Title="Logout"
          Description="End your current session on this device."
          Button={
            <Button
              id="settings-page-logout-button"
              variant="destructiveOutline"
              onClick={handleLogout}
            >
              Logout
            </Button>
          }
        />
        <ListItem
          Title="Delete Account"
          Description="This will delete your account. Organizations you own are not deleted. This action cannot be undone."
          Button={
            <Alert
              title="Are you sure to delete your account?"
              description="This action cannot be undone. You will be logged out. Your personal access tokens and integrations are not deleted."
              onConfirm={handleDeleteAccount}
            >
              <Button variant="destructive">Delete Account</Button>
            </Alert>
          }
        >
          <Callout intent="warning" showIcon>
            <p>
              The following is not deleted together with your account. Remove it
              yourself before deleting your account:
            </p>
            <ul className="mt-2 list-disc pl-5">
              <li>Personal access tokens</li>
              <li>
                GitHub, GitLab, Jira and Redmine integrations you set up, see
                the integration settings of each organization
              </li>
            </ul>
          </Callout>
        </ListItem>
      </div>
    </DangerZone>
  );
};

export default UserDangerZone;
