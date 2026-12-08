// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

"use client";

import CelCodeBlock from "@/components/common/CelCodeBlock";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useActiveOrg } from "@/hooks/useActiveOrg";
import { toast } from "@/lib/toast";
import type { Team } from "@/services/teamService";
import { updateTeam } from "@/services/teamService";
import type { Diagnostic } from "@codemirror/lint";
import { useState, type FunctionComponent, type ReactNode } from "react";

interface Props {
  team: Team;
  Trigger: ReactNode;
  onSuccess: () => void;
}

const rulesPlaceholder = `# The OIDC id token of a user is available as idtoken.
# A user joins this team if at least one rule matches.
# Rules on fields missing in the token do not match.
#
# rules:
#   - name: developers
#     expr: 'idtoken.claims.group == "developer"`;

const exampleRules = [
  {
    label: "Members of an OIDC group or via Mail",
    rule: `rules:
  - name: developers
    expr: idtoken.claims.group == "developer"
  - name: company-mail
    expr: idtoken.email.endsWith("@example.com")`,
  },
];

const TeamRulesDialog: FunctionComponent<Props> = ({
  team,
  Trigger,
  onSuccess,
}) => {
  const org = useActiveOrg();
  const [open, setOpen] = useState(false);
  const [rulesText, setRulesText] = useState(team.rules);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [rulesHelpOpen, setRulesHelpOpen] = useState(false);

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setRulesText(team.rules);
      setCodeError(null);
    }
    setOpen(next);
  };

  const handleValidation = (isValid: boolean, diagnostics: Diagnostic[]) => {
    setCodeError(
      isValid ? null : (diagnostics[0]?.message ?? "Invalid team rules"),
    );
  };

  const canSave = !codeError && !isSaving && rulesText !== team.rules;

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateTeam(org.slug, team.id, {
        name: team.name,
        description: team.description,
        managedByRules: team.managedByRules,
        rules: rulesText,
      });
    } catch (e) {
      setCodeError(e instanceof Error ? e.message : "Failed to save rules");
      toast.error("Failed to save rules");
      return;
    } finally {
      setIsSaving(false);
    }

    toast.success("Rules saved");
    setOpen(false);
    onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{Trigger}</DialogTrigger>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>{team.name} rules</DialogTitle>
          <DialogDescription>
            Define CEL rules in YAML. They are evaluated against the OIDC id
            token of a user when they log in. Users matching at least one rule
            become members of this team.
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setRulesHelpOpen((v) => !v)}
            className="text-xs text-muted-foreground underline hover:text-foreground"
          >
            {rulesHelpOpen ? "Hide example rules" : "Show example rules"}
          </button>
        </div>
        {rulesHelpOpen && (
          <div className="grid gap-3">
            {exampleRules.map(({ label, rule }) => (
              <CelCodeBlock
                key={label}
                value={rule}
                language="yaml"
                label={label}
                readOnly
              />
            ))}
          </div>
        )}
        <CelCodeBlock
          value={rulesText}
          language="yaml"
          label="YAML"
          placeholder={rulesPlaceholder}
          onChange={setRulesText}
          onValidation={handleValidation}
          onSave={canSave ? handleSave : undefined}
        />
        {codeError && <p className="text-sm text-destructive">{codeError}</p>}
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={!canSave}>
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TeamRulesDialog;
