/* prettier-ignore */
/* This file is auto-generated with the remote-components-generator */
import { FlowRemoteElement } from "@/lib/FlowRemoteElement";
import type { OmitIgnoredProps } from "@/lib/OmitIgnoredProps";
import type { YAxisProps } from "@mittwald/flow-react-components";
export type RemoteYAxisElementProps = OmitIgnoredProps<
  YAxisProps,
  "tickFormatter"
>;

export class RemoteYAxisElement extends FlowRemoteElement<RemoteYAxisElementProps> {
  static override get remoteAttributes() {
    return ["style"];
  }

  static override get remoteProperties() {
    return {
      allowDecimals: {},
      className: {},
      dataKey: {},
      domain: {},
      hide: {},
      interval: {},
      minTickGap: {},
      orientation: {},
      scale: {},
      type: {},
      unit: {},
      width: {},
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
    "flr-y-axis": InstanceType<typeof RemoteYAxisElement>;
  }
}

customElements.define("flr-y-axis", RemoteYAxisElement);
