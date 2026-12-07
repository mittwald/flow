/* prettier-ignore */
/* This file is auto-generated with the remote-components-generator */
"use client";
import createFlowRemoteComponent from "@/components/createFlowRemoteComponent";
import { RemoteAlertBadgeElement } from "@mittwald/flow-remote-elements";
export { type RemoteAlertBadgeElement } from "@mittwald/flow-remote-elements";

export const AlertBadge = createFlowRemoteComponent(
  "flr-alert-badge",
  "AlertBadge",
  RemoteAlertBadgeElement,
  {
    slotProps: {
      wrapper: "flr-slot-root-wrapper",
    },
    eventProps: {
      onPress: { event: "press" } as never,
    },
  },
);
