/* prettier-ignore */
/* This file is auto-generated with the remote-components-generator */
import { FlowRemoteElement } from "@/lib/FlowRemoteElement";
import type { WizardStepContentProps as RemoteWizardStepContentElementProps } from "@mittwald/flow-react-components";
export type { WizardStepContentProps as RemoteWizardStepContentElementProps } from "@mittwald/flow-react-components";

export class RemoteWizardStepContentElement extends FlowRemoteElement<RemoteWizardStepContentElementProps> {
  static override get remoteAttributes() {
    return ["style"];
  }

  static override get remoteProperties() {
    return {
      "aria-labelledby": {},
      className: {},
      focusRequest: {},
    };
  }

  static override get remoteEvents() {
    return {};
  }

  static override get remoteSlots() {
    return [];
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "flr-wizard-step-content": InstanceType<
      typeof RemoteWizardStepContentElement
    >;
  }
}

customElements.define(
  "flr-wizard-step-content",
  RemoteWizardStepContentElement,
);
