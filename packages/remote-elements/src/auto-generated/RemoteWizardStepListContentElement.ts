/* prettier-ignore */
/* This file is auto-generated with the remote-components-generator */
import { FlowRemoteElement } from "@/lib/FlowRemoteElement";
import type { WizardStepListContentProps as RemoteWizardStepListContentElementProps } from "@mittwald/flow-react-components";
export type { WizardStepListContentProps as RemoteWizardStepListContentElementProps } from "@mittwald/flow-react-components";

export class RemoteWizardStepListContentElement extends FlowRemoteElement<RemoteWizardStepListContentElementProps> {
  static override get remoteAttributes() {
    return ["style"];
  }

  static override get remoteProperties() {
    return {
      "aria-label": {},
      className: {},
      completedSteps: {},
      currentStep: {},
      selectableSteps: {},
      steps: {},
    };
  }

  static override get remoteEvents() {
    return {
      stepSelect: {},
    };
  }

  static override get remoteSlots() {
    return [];
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "flr-wizard-step-list-content": InstanceType<
      typeof RemoteWizardStepListContentElement
    >;
  }
}

customElements.define(
  "flr-wizard-step-list-content",
  RemoteWizardStepListContentElement,
);
