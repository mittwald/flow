/* prettier-ignore */
/* This file is auto-generated with the remote-components-generator */
"use client";
import createFlowRemoteComponent from "@/components/createFlowRemoteComponent";
import { RemoteWizardStepListContentElement } from "@mittwald/flow-remote-elements";
export { type RemoteWizardStepListContentElement } from "@mittwald/flow-remote-elements";

export const WizardStepListContent = createFlowRemoteComponent(
  "flr-wizard-step-list-content",
  "WizardStepListContent",
  RemoteWizardStepListContentElement,
  {
    slotProps: {
      wrapper: "flr-slot-root-wrapper",
    },
    eventProps: {
      onStepSelect: { event: "stepSelect" } as never,
    },
  },
);
