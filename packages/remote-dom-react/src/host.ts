export {
  RemoteReceiver,
  type RemoteReceiverElement,
  type RemoteReceiverText,
  type RemoteReceiverComment,
  type RemoteReceiverRoot,
  type RemoteReceiverNode,
  type RemoteReceiverParent,
} from "@mittwald/remote-dom-core/receivers";

export { renderRemoteNode } from "./host/node";
export {
  createRemoteComponentRenderer,
  type RemoteComponentRendererOptions,
  type RemoteComponentRendererAdditionalProps,
} from "./host/component";
export { RemoteFragmentRenderer } from "./host/RemoteFragmentRenderer";
export {
  RemoteTextRenderer,
  type RemoteTextRendererProps,
} from "./host/RemoteTextRenderer";
export {
  RemoteRootRenderer,
  type RemoteRootRendererProps,
} from "./host/RemoteRootRenderer";

export {
  useRemoteReceived,
  usePropsForRemoteElement,
  type RemoteElementPropsOptions,
} from "./host/hooks";

export type {
  RemoteNodeRenderOptions,
  RemoteComponentRendererMap,
  RemoteComponentRendererProps,
} from "./host/types";
export {
  REMOTE_ELEMENT_PROP,
  REMOTE_ELEMENT_ATTACHED_PROP,
} from "./host/constants";

export type {
  RemoteComponentProps,
  RemoteComponentTypeFromElementConstructor,
  RemoteComponentPropsFromElementConstructor,
} from "./types";
