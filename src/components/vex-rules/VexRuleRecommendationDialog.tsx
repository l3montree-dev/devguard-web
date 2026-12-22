// Copyright 2026 L3montree GmbH and the DevGuard Contributors.
// SPDX-License-Identifier: 	AGPL-3.0-or-later

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { VexRuleRecommendation } from "@/types/view/vexRules";
import type { FunctionComponent } from "react";
import VexRuleRecommendationCard, {
  recommendedBy,
} from "./VexRuleRecommendationCard";

interface Props {
  recommendation?: VexRuleRecommendation;
  onClose: () => void;
  onCreateRule: (recommendation: VexRuleRecommendation) => Promise<void>;
}

const VexRuleRecommendationDialog: FunctionComponent<Props> = ({
  recommendation,
  onClose,
  onCreateRule,
}) => (
  <Dialog
    open={recommendation !== undefined}
    onOpenChange={(open) => !open && onClose()}
  >
    <DialogContent className="max-w-2xl">
      <DialogHeader>
        <DialogTitle>
          {recommendation ? recommendedBy(recommendation) : "VEX rule"}
        </DialogTitle>
      </DialogHeader>
      {recommendation && (
        <VexRuleRecommendationCard
          recommendation={recommendation}
          showRecommender={false}
          onCreateRule={async () => {
            await onCreateRule(recommendation);
            onClose();
          }}
        />
      )}
    </DialogContent>
  </Dialog>
);

export default VexRuleRecommendationDialog;
