/* prettier-ignore */
/* This file is auto-generated with the remote-components-generator */
import { FlowRemoteElement } from "@/lib/FlowRemoteElement";
import type { ContentColorScopeProps as RemoteContentColorScopeElementProps } from "@mittwald/flow-react-components";
export type { ContentColorScopeProps as RemoteContentColorScopeElementProps } from "@mittwald/flow-react-components";

export class RemoteContentColorScopeElement extends FlowRemoteElement<RemoteContentColorScopeElementProps> {
  static override get remoteAttributes() {
    return ["style"];
  }

  static override get remoteProperties() {
    return {
      color: {},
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
    "flr-content-color-scope": InstanceType<
      typeof RemoteContentColorScopeElement
    >;
  }
}

customElements.define(
  "flr-content-color-scope",
  RemoteContentColorScopeElement,
);
